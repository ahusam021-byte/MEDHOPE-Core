import {types} from 'node:util'
import {request,requireRole} from './policy.mjs'
import {all,one,run,event,check,uid,now,sha} from './store.mjs'
import {academic,aid,options,campuses,NOTICE} from './catalog.mjs'
const profile=(db,u)=>one(db,'SELECT * FROM profiles WHERE person=?',u.id)
const current=(db,u)=>one(db,'SELECT * FROM cases WHERE person=?',u.id)
const rev=rec=>String(rec?.version??0)
const missing=(keys,obj)=>keys.filter(k=>!Object.hasOwn(options[k],obj[k]))
const fields=(keys,obj)=>Object.fromEntries(keys.map(k=>[k,obj[k]]))
function need(list){check(!list.length,'required',422,list)}
// The transaction spans authorization, mutation, receipt and audit event.
function change(db,u,action,data){
  check(db.isTransaction)
  u=requireRole(db,u,'student')
  const p=profile(db,u), c=current(db,u)
  if(action==='profile'){
    check(!c||c.state==='draft','locked',409)
    check(data.pv===rev(p),'stale',409)
    need(missing(academic,data))
    check(campuses[data.country].includes(data.campus),'campus',422,['campus'])
    run(db,`INSERT INTO profiles VALUES (?,?,?,?,?,1) ON CONFLICT(person) DO UPDATE SET
      country=excluded.country,campus=excluded.campus,subject=excluded.subject,degree=excluded.degree,version=version+1`,
      u.id,...academic.map(k=>data[k]))
    event(db,u.id,'profile_saved',u.id)
    return 'saved'
  }
  check(p,'profile',409)
  check(['draft','submit','withdraw'].includes(action))
  check(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(data.op??''),'bad',400)
  const fingerprint=sha(JSON.stringify([action,...Object.keys(data).filter(k=>k!=='op').sort().map(k=>[k,data[k]])]))
  const prior=one(db,'SELECT * FROM receipts WHERE person=? AND operation=?',u.id,data.op)
  if(prior){
    check(prior.digest===fingerprint,'stale',409)
    event(db,u.id,'retry',c.id)
    return prior.result
  }
  check(data.pv===rev(p)&&data.cv===rev(c)&&data.ref===(c?.id??''),'stale',409)
  const id=c?.id??uid(),stamp=now()
  let result='submitted'
  if(action==='withdraw'){
    result='withdrawn'
    check(data.confirm==='yes','required',422,['confirm'])
    check(c?.state==='submitted','locked',409)
    check(run(db,"UPDATE cases SET state='withdrawn',changed=?,version=version+1 WHERE id=? AND person=? AND state='submitted' AND version=?",stamp,id,u.id,c.version).changes===1,'stale',409)
    run(db,'DELETE FROM assignments WHERE record=?',id)
    event(db,u.id,'withdrawn',id)
  } else {
    check(!c||c.state==='draft','locked',409)
    const submitted=action==='submit'
    if(submitted) need(missing(aid,data))
    for(const k of aid) check(data[k]===''||Object.hasOwn(options[k],data[k]),'bad',400)
    const state=submitted?'submitted':'draft'
    const args=[...aid.map(k=>data[k]),state,stamp]
    if(c) check(run(db,`UPDATE cases SET term=?,reason=?,scope=?,state=?,changed=?,version=version+1
      WHERE id=? AND person=? AND state='draft' AND version=?`,...args,id,u.id,c.version).changes===1,'stale',409)
    else run(db,'INSERT INTO cases(id,person,term,reason,scope,state,changed,version) VALUES (?,?,?,?,?,?,?,1)',id,u.id,...args)
    if(submitted){
      const snapshot={...fields(academic,p),...fields(aid,data),profileVersion:p.version,notice:NOTICE}
      run(db,'INSERT INTO submissions VALUES (?,?,?,?)',id,(c?.version??0)+1,JSON.stringify(snapshot),stamp)
    } else result='saved'
    event(db,u.id,submitted?'submitted':'draft_saved',id)
  }
  run(db,'INSERT INTO receipts VALUES (?,?,?,?)',u.id,data.op,fingerprint,result)
  return result
}
function review(db,u,ref=null){
  check(db.isTransaction)
  u=requireRole(db,u,'reviewer')
  const rows=all(db,`SELECT c.id,s.revision,s.snapshot,s.submitted FROM cases c
    JOIN submissions s ON s.record=c.id AND s.revision=c.version
    JOIN assignments a ON a.record=c.id AND a.revision=c.version
    WHERE a.reviewer=? AND c.state='submitted' AND c.person<>a.reviewer
    AND NOT EXISTS(SELECT 1 FROM conflicts x WHERE x.record=c.id AND x.reviewer=a.reviewer)
    AND (? IS NULL OR c.id=?) ORDER BY s.submitted DESC,c.id`,u.id,ref,ref)
  check(ref===null||rows.length===1,'missing',404)
  event(db,u.id,ref!==null?'record_read':'queue_read',ref)
  return rows.map(row=>({...JSON.parse(row.snapshot),id:row.id,revision:row.revision,submitted:row.submitted}))
}

const common=['op','pv','cv','ref']
const schemas=new Map([
  ['profile',['pv',...academic]], ['draft',[...common,...aid]],
  ['submit',[...common,...aid]], ['withdraw',[...common,'confirm']]
])
export function write(db,actor,action,input){
  return request(db,actor,principal=>{
    const keys=schemas.get(action)
    check(keys && input && typeof input==='object' && !types.isProxy(input) && Object.getPrototypeOf(input)===Object.prototype,'bad',400)
    const descriptors=Object.getOwnPropertyDescriptors(input)
    check(Reflect.ownKeys(descriptors).length===keys.length && keys.every(k=>{
      const d=descriptors[k]
      return d && d.enumerable && Object.hasOwn(d,'value') && typeof d.value==='string' && d.value.length<=64
    }),'bad',400)
    const data=Object.fromEntries(keys.map(k=>[k,descriptors[k].value]))
    return change(db,principal,action,data)
  })
}
export function own(db,actor){
  return request(db,actor,principal=>{
    const student=requireRole(db,principal,'student')
    const c=current(db,student)
    event(db,student.id,'student_read',c?.id??null)
    return {profile:profile(db,student)??null,application:c??null}
  })
}
export function assigned(db,actor,ref=null){
  return request(db,actor,principal=>{
    check(ref===null || (typeof ref==='string' && ref.length===36),'missing',404)
    return review(db,principal,ref)
  })
}
export function recuse(db,actor,ref,revision){
  return request(db,actor,principal=>{
    const reviewer=requireRole(db,principal,'reviewer')
    check(typeof ref==='string' && Number.isSafeInteger(revision),'bad',400)
    const match=one(db,`SELECT 1 FROM assignments a JOIN cases c ON c.id=a.record
      WHERE a.reviewer=? AND a.record=? AND a.revision=? AND c.version=a.revision
      AND c.state='submitted'`,reviewer.id,ref,revision)
    check(match,'missing',404)
    run(db,'INSERT OR IGNORE INTO conflicts VALUES (?,?)',ref,reviewer.id)
    run(db,'DELETE FROM assignments WHERE record=? AND reviewer=?',ref,reviewer.id)
    event(db,reviewer.id,'recused',ref)
  })
}
