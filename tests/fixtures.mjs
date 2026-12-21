import {request,requireRole} from '../app/policy.mjs'
// Trusted setup for a disposable exercise. No real identities or role administration.
import {atomic,run,uid,now,event,check,one} from '../app/store.mjs'
import {NOTICE} from '../app/catalog.mjs'
import {own,write} from '../app/service.mjs'

export function fixtures(db){
  return atomic(db,()=>{
    const actors={}
    for(const alias of ['learner','peer','founder','reader','alternate']){
      const id=uid()
      const role=['reader','alternate'].includes(alias)?'reviewer':'student'
      run(db,'INSERT INTO users(id,alias,role,founder) VALUES (?,?,?,?)',
        id,alias,role,Number(alias==='founder'))
      run(db,'INSERT INTO notices VALUES (?,?,?,?)',id,NOTICE,'en',now())
      actors[alias]=Object.freeze({id})
      event(db,id,'fixture_created')
    }
    return Object.freeze(actors)
  })
}
export function enroll(db,actor){
  write(db,actor,'profile',{pv:'0',country:'XA',campus:'island',subject:'other',degree:'ug'})
}
export function form(db,actor){
  const {profile:p,application:c}=own(db,actor)
  return {op:uid(),pv:String(p.version),cv:String(c?.version??0),ref:c?.id??'',
    term:'first',reason:'gap',scope:'part'}
}
export function assignFixture(db,reader,ref){
  request(db,reader,actor=>{
    const reviewer=requireRole(db,actor,'reviewer')
    check(typeof ref==='string' && ref.length===36,'bad',400)
    const c=one(db,`SELECT version FROM cases WHERE id=? AND person<>?
      AND state='submitted' AND NOT EXISTS
      (SELECT 1 FROM conflicts WHERE record=? AND reviewer=?)`,ref,reviewer.id,ref,reviewer.id)
    check(c)
    run(db,'INSERT INTO assignments VALUES (?,?,?)',ref,reviewer.id,c.version)
    event(db,null,'fixture_assignment',ref,'ok',reviewer.id)
  })
}
export function revokeFixture(db,reader){
  request(db,reader,actor=>{
    check(run(db,"UPDATE users SET active=0 WHERE id=? AND role='reviewer' AND active=1",actor.id).changes===1)
    run(db,'DELETE FROM assignments WHERE reviewer=?',actor.id)
    event(db,null,'fixture_revocation',null,'ok',actor.id)
  })
}
