import {DatabaseSync} from 'node:sqlite'
import {atomic} from '../app/store.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import fc from 'fast-check'
import {Worker} from 'node:worker_threads'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {open,migrate,run,one,all,uid} from '../app/store.mjs'
import {write,own,assigned,recuse} from '../app/service.mjs'
import {fixtures,enroll,form,assignFixture,revokeFixture} from './fixtures.mjs'
const denied=(call,status)=>assert.throws(call,e=>e.status===status)
const count=(db,table)=>one(db,'SELECT count(*) n FROM '+table).n
function setup(t,path){
  const db=open(path)
  t.after(()=>db.close())
  const a=fixtures(db)
  enroll(db,a.learner)
  return {db,...a,input:form(db,a.learner)}
}
function ready(t){
  const x=setup(t)
  const {db,learner,reader,input}=x
  write(db,learner,'submit',input)
  const {id,version}=own(db,learner).application
  assignFixture(db,reader,id)
  return {...x,id,version}
}
test('migrations repeat safely and detect altered history',t=>{
  const {db}=setup(t)
  migrate(db)
  assert.equal(count(db,'migrations'),3)
  assert.deepEqual(all(db,'PRAGMA foreign_key_check'),[])
  assert.equal(one(db,'PRAGMA integrity_check').integrity_check,'ok')
  db.exec("UPDATE migrations SET sha='changed'")
  assert.throws(()=>migrate(db),/fingerprint/)
})
test('draft resumes, missing fields and stale revisions fail',t=>{
  const {db,learner,input}=setup(t)
  write(db,learner,'draft',{...input,scope:''})
  assert.equal(own(db,learner).application.scope,'')
  denied(()=>write(db,learner,'submit',{...input,op:uid()}),409)
  const next=form(db,learner)
  denied(()=>write(db,learner,'submit',{...next,scope:''}),422)
  write(db,learner,'submit',next)
  assert.equal(own(db,learner).application.version,2)
  denied(()=>write(db,learner,'draft',form(db,learner)),409)
})
test('exact retry returns receipt, changed payload and new duplicate fail',t=>{
  const {db,learner,input}=ready(t)
  assert.equal(write(db,learner,'submit',input),'submitted')
  denied(()=>write(db,learner,'submit',{...input,term:'full'}),409)
  denied(()=>write(db,learner,'submit',form(db,learner)),409)
  for(const table of ['submissions','receipts'])assert.equal(count(db,table),1)
  for(const name of ['submitted','retry'])assert.equal(one(db,'SELECT count(*) n FROM audit WHERE event=?',name).n,1)
})
test('owner, request shape, preset values and receipt isolation',t=>{
  const {db,peer,input,id}=ready(t)
  enroll(db,peer)
  assert.equal(own(db,peer).application,null)
  denied(()=>write(db,peer,'submit',{...input,ref:id}),409)
  denied(()=>write(db,peer,'submit',{...input,person:id}),400)
  denied(()=>write(db,peer,'submit',{...input,scope:'custom'}),422)
  write(db,peer,'submit',input)
  assert.equal(count(db,'submissions'),2)
})
test('role spoofing, founder privileges and missing notice denied',t=>{
  const {db,founder,reader,input}=setup(t)
  denied(()=>assigned(db,{...founder,role:'reviewer'}),403)
  assert.throws(()=>run(db,"UPDATE users SET role='reviewer' WHERE id=?",founder.id))
  denied(()=>write(db,reader,'submit',input),403)
  run(db,'DELETE FROM notices WHERE person=?',reader.id)
  denied(()=>assigned(db,reader),409)
})
test('queue and detail require assignment at exact revision',t=>{
  const {db,reader,alternate,id}=ready(t)
  const [row]=assigned(db,reader,id)
  assert.equal(row.id,id)
  assert.ok(!('person' in row || 'alias' in row))
  assert.deepEqual(assigned(db,alternate),[])
  denied(()=>assigned(db,alternate,id),404)
  denied(()=>assigned(db,reader,''),404)
  db.exec('UPDATE assignments SET revision=revision+1')
  assert.deepEqual(assigned(db,reader),[])
  denied(()=>assigned(db,reader,id),404)
})
test('recorded conflict denies even an existing assignment',t=>{
  const {db,reader,id}=ready(t)
  run(db,'INSERT INTO conflicts VALUES (?,?)',id,reader.id)
  assert.deepEqual(assigned(db,reader),[])
  denied(()=>assigned(db,reader,id),404)
})
test('recusal binds revision and prevents reassignment',t=>{
  const {db,reader,id,version}=ready(t)
  denied(()=>recuse(db,reader,id,version+1),404)
  recuse(db,reader,id,version)
  assert.equal(count(db,'assignments'),0)
  denied(()=>assignFixture(db,reader,id),403)
  denied(()=>assigned(db,reader,id),404)
  assert.equal(count(db,'conflicts'),1)
})
test('revocation invalidates prior actor handle',t=>{
  const {db,reader,id}=ready(t)
  revokeFixture(db,reader)
  assert.equal(count(db,'assignments'),0)
  denied(()=>assigned(db,reader),403)
  denied(()=>assigned(db,reader,id),403)
  denied(()=>assignFixture(db,reader,id),403)
})
test('withdrawal is confirmed, final and retryable',t=>{
  const {db,learner,reader,id}=ready(t)
  const {op,pv,cv,ref}=form(db,learner)
  const data={op,pv,cv,ref,confirm:'yes'}
  denied(()=>write(db,learner,'withdraw',{...data,confirm:'no'}),422)
  for(let i=0;i<2;i++)assert.equal(write(db,learner,'withdraw',data),'withdrawn')
  assert.equal(count(db,'assignments'),0)
  assert.equal(count(db,'submissions'),1)
  denied(()=>assigned(db,reader,id),404)
  denied(()=>write(db,learner,'submit',form(db,learner)),409)
})
test('audit failure rolls back case, snapshot and receipt',t=>{
  const {db,learner,input}=setup(t)
  db.exec("CREATE TRIGGER outage BEFORE INSERT ON audit BEGIN SELECT RAISE(ABORT,'outage'); END")
  assert.throws(()=>write(db,learner,'submit',input),/outage/)
  for(const table of ['cases','submissions','receipts'])assert.equal(count(db,table),0)
})
test('protected reads fail closed and recusal rolls back on audit outage',t=>{
  const {db,reader,id,version}=ready(t)
  db.exec("CREATE TRIGGER outage BEFORE INSERT ON audit BEGIN SELECT RAISE(ABORT,'outage'); END")
  assert.throws(()=>assigned(db,reader),/outage/)
  assert.throws(()=>recuse(db,reader,id,version),/outage/)
  assert.equal(count(db,'assignments'),1)
  assert.equal(count(db,'conflicts'),0)
})
test('immutable evidence, minimized audit and denial event',t=>{
  const {db,alternate,id}=ready(t)
  denied(()=>assigned(db,alternate,id),404)
  assert.equal(one(db,"SELECT count(*) n FROM audit WHERE outcome='denied'").n,1)
  assert.doesNotMatch(JSON.stringify(all(db,'SELECT * FROM audit')),/island|learner|gap/)
  for(const table of ['submissions','audit']){
    assert.throws(()=>db.exec('DELETE FROM '+table))
    assert.throws(()=>db.exec('UPDATE '+table+' SET rowid=rowid'))
  }
})
test('two SQLite connections submit one revision concurrently',{timeout:15000},async t=>{
  const dir=mkdtempSync(join(tmpdir(),'synthetic-case-'))
  const path=join(dir,'test.sqlite')
  const db=open(path)
  const workers=[]
  try {
    const {learner:actor}=fixtures(db)
    enroll(db,actor)
    const lock=new SharedArrayBuffer(4)
    const sync=new Int32Array(lock)
    await Promise.all([0,1].map(async()=>{
      const w=new Worker(new URL('./racer.mjs',import.meta.url),
        {workerData:{path,actor,input:form(db,actor),lock}})
      workers.push(w)
      assert.deepEqual(await once(w,'message'),['ready'])
    }))
    const results=workers.map(w=>once(w,'message'))
    Atomics.store(sync,0,1)
    Atomics.notify(sync,0)
    assert.deepEqual((await Promise.all(results)).flat().sort(),[200,409])
    assert.equal(count(db,'submissions'),1)
    assert.equal(count(db,'receipts'),1)
    assert.equal(one(db,'PRAGMA integrity_check').integrity_check,'ok')
  } finally {
    await Promise.all(workers.map(w=>w.terminate()))
    db.close()
    rmSync(dir,{recursive:true,force:true})
  }
})

function outage(db){
  db.exec("CREATE TRIGGER unavailable BEFORE INSERT ON audit BEGIN SELECT RAISE(ABORT,'offline'); END")
}
function withdrawal(db,actor){
  const {op,pv,cv,ref}=form(db,actor)
  return {op,pv,cv,ref,confirm:'yes'}
}
test('identity shape rejected before transaction, no getter or unsafe binding',t=>{
  const {db,reader}=setup(t)
  let calls=0
  const accessor={get id(){calls++;return reader.id}}
  const {proxy,revoke}=Proxy.revocable(reader,{})
  revoke()
  const bad=[null,undefined,{},true,[],Object.create(reader),accessor,proxy,
    ...[undefined,[],{bad:'x'},Symbol(),false,1n,1,null,'','Z'+reader.id.slice(1),reader.id+' '].map(id=>({id}))]
  for(const actor of bad)denied(()=>own(db,actor),actor==null?401:403)
  assert.equal(calls,0)
  assert.equal(one(db,"SELECT count(*) n FROM audit WHERE outcome='denied' AND actor IS NULL").n,bad.length)
  assert.equal(db.isTransaction,false)
})
test('all privileged paths reject malformed IDs with anonymous denials',t=>{
  const {db,id,input}=ready(t)
  const a={id:{bad:1}}
  for(const call of [()=>assigned(db,a),()=>recuse(db,a,id,1),()=>write(db,a,'submit',input),
    ()=>assignFixture(db,a,id),()=>revokeFixture(db,a)])denied(call,403)
  assert.equal(one(db,"SELECT count(*) n FROM audit WHERE actor IS NULL AND outcome='denied'").n,5)
  assert.equal(count(db,'assignments'),1)
})
test('unknown valid UUID is denied without foreign key failure',t=>{
  const {db}=setup(t)
  denied(()=>own(db,{id:uid()}),403)
  assert.equal(one(db,"SELECT actor FROM audit WHERE outcome='denied'").actor,null)
})
test('notice is required for assignment, detail, queue and recusal but never blocks revocation',t=>{
  const {db,id,version,reader,alternate}=ready(t)
  db.exec("UPDATE notices SET revision='expired'")
  denied(()=>assignFixture(db,alternate,id),409)
  run(db,'DELETE FROM notices WHERE person=?',reader.id)
  denied(()=>assigned(db,reader,id),409)
  denied(()=>assigned(db,reader),409)
  denied(()=>recuse(db,reader,id,version),409)
  assert.equal(count(db,'assignments'),1)
  revokeFixture(db,reader)
  assert.equal(count(db,'assignments'),0)
  denied(()=>recuse(db,reader,id,version),403)
})
test('removed learner notice and deactivation gate an exact replay',t=>{
  const {db,learner,input}=ready(t)
  run(db,'DELETE FROM notices WHERE person=?',learner.id)
  denied(()=>write(db,learner,'submit',input),409)
  denied(()=>own(db,learner),409)
  run(db,'UPDATE users SET active=0 WHERE id=?',learner.id)
  denied(()=>write(db,learner,'submit',input),403)
  denied(()=>own(db,learner),403)
  assert.equal(one(db,"SELECT count(*) n FROM audit WHERE event='retry'").n,0)
})
test('withdrawal outage preserves the submission and assignment for safe retry',t=>{
  const {db,learner,reader,id}=ready(t)
  const input=withdrawal(db,learner)
  outage(db)
  assert.throws(()=>write(db,learner,'withdraw',input),/offline/)
  assert.equal(count(db,'receipts'),1)
  assert.equal(count(db,'assignments'),1)
  db.exec('DROP TRIGGER unavailable')
  assert.equal(assigned(db,reader,id).length,1)
  assert.equal(write(db,learner,'withdraw',input),'withdrawn')
})
test('revocation outage rolls back both deactivation and grant deletion',t=>{
  const {db,reader,id}=ready(t)
  outage(db)
  assert.throws(()=>revokeFixture(db,reader),/offline/)
  assert.equal(one(db,'SELECT active FROM users WHERE id=?',reader.id).active,1)
  assert.equal(count(db,'assignments'),1)
  assert.throws(()=>assigned(db,reader,id),/offline/)
  db.exec('DROP TRIGGER unavailable')
  revokeFixture(db,reader)
  denied(()=>assigned(db,reader,id),403)
})
test('old receipt after withdrawal cannot reopen or reassign',t=>{
  const {db,learner,input,reader}=ready(t)
  const end=withdrawal(db,learner)
  denied(()=>write(db,learner,'withdraw',{...end,op:input.op}),409)
  write(db,learner,'withdraw',end)
  assert.equal(write(db,learner,'submit',input),'submitted')
  assert.equal(own(db,learner).application.state,'withdrawn')
  assert.deepEqual(assigned(db,reader),[])
  assert.equal(count(db,'receipts'),2)
})
test('malformed requests and wrong profile revision cannot mutate a draft',t=>{
  const {db,learner,input}=setup(t)
  for(const payload of [null,[],{...input,op:'-'.repeat(36)},{...input,reason:{}},{...input,scope:1}])
    denied(()=>write(db,learner,'draft',payload),400)
  denied(()=>write(db,learner,'profile',{pv:'1',country:'IQ',campus:'island',subject:'other',degree:'ug'}),422)
  write(db,learner,'profile',{pv:'1',country:'IQ',campus:'river',subject:'other',degree:'ug'})
  denied(()=>write(db,learner,'submit',input),409)
  assert.equal(count(db,'cases'),0)
})
test('migration history rejects later schema and version gaps',t=>{
  const {db}=setup(t)
  db.exec("INSERT INTO migrations VALUES (4,'future')")
  assert.throws(()=>migrate(db),/Unsupported schema/)
  db.exec('DELETE FROM migrations WHERE version=2')
  assert.throws(()=>migrate(db),/fingerprint/)
  assert.equal(db.isTransaction,false)
})
test('partial migration collision rolls back prior DDL and version ledger',t=>{
  const {db}=setup(t)
  db.exec('DELETE FROM migrations WHERE version>=2')
  db.exec('DROP TRIGGER no_edit')
  assert.throws(()=>migrate(db),/no_delete already exists/)
  assert.equal(count(db,'migrations'),1)
  assert.equal(one(db,"SELECT name FROM sqlite_master WHERE name='no_edit'"),undefined)
  assert.equal(db.isTransaction,false)
})
test('audit outage prevents retry responses and denial logging fails closed',t=>{
  const {db,learner,input}=ready(t)
  outage(db)
  assert.throws(()=>write(db,learner,'submit',input),/offline/)
  assert.throws(()=>own(db,{}),/offline/)
  assert.equal(count(db,'receipts'),1)
  assert.equal(db.isTransaction,false)
})

test('empty ownership view and submitted profile lock',t=>{
  const {db,learner,peer}=ready(t)
  assert.deepEqual(own(db,peer),{profile:null,application:null})
  denied(()=>write(db,learner,'profile',{pv:'1',country:'IQ',campus:'river',subject:'other',degree:'ug'}),409)
})
test('asynchronous transaction result rolls back pending writes',t=>{
  const {db}=setup(t)
  assert.throws(()=>atomic(db,()=>{
    db.exec('DELETE FROM notices')
    return Promise.resolve()
  }),/Synchronous transactions only/)
  assert.equal(count(db,'notices'),5)
})
test('reopening unsupported schema fails and leaves database intact',()=>{
  const dir=mkdtempSync(join(tmpdir(),'example-schema-'))
  const path=join(dir,'fixture.sqlite')
  try{
    const db=open(path)
    try{db.exec("INSERT INTO migrations VALUES (4,'future')")}finally{db.close()}
    assert.throws(()=>open(path),/Unsupported schema/)
    const checkDb=new DatabaseSync(path,{readOnly:true})
    try{
      assert.equal(count(checkDb,'migrations'),4)
      assert.equal(one(checkDb,'PRAGMA integrity_check').integrity_check,'ok')
    }finally{checkDb.close()}
  }finally{rmSync(dir,{recursive:true,force:true})}
})


test('payload accessors, proxies and hidden fields are rejected without execution',t=>{
  const {db,learner,input}=setup(t)
  let calls=0
  const getter={...input,get scope(){calls++;return input.scope}}
  const proxy=new Proxy(input,{getPrototypeOf(){calls++;return Object.prototype}})
  const revoked=Proxy.revocable(input,{})
  revoked.revoke()
  const hidden=Object.defineProperty({...input},'extra',{value:'hidden'})
  const symbol={...input,[Symbol('extra')]:'hidden'}
  for(const payload of [getter,proxy,revoked.proxy,hidden,symbol])
    denied(()=>write(db,learner,'draft',payload),400)
  assert.equal(calls,0)
  assert.equal(count(db,'cases'),0)
  assert.equal(count(db,'receipts'),0)
  assert.equal(db.isTransaction,false)
  assert.equal(write(db,learner,'draft',input),'saved')
})


test('seeded malformed payload mutations preserve case and receipt invariants',t=>{
  const {db,learner,input}=setup(t)
  let seed=0x4d454448
  const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
  const keys=Object.keys(input)
  for(let i=0;i<256;i++){
    const key=keys[next()%keys.length]
    const payload={...input}
    switch(i%6){
      case 0: delete payload[key]; break
      case 1: payload[key]=next(); break
      case 2: payload[key]='x'.repeat(65+next()%128); break
      case 3: payload[Symbol('extra')]=true; break
      case 4: Object.defineProperty(payload,key,{enumerable:false}); break
      case 5: payload[key]=null; break
    }
    denied(()=>write(db,learner,'draft',payload),400)
    assert.equal(count(db,'cases'),0)
    assert.equal(count(db,'receipts'),0)
    assert.equal(db.isTransaction,false)
  }
  assert.equal(write(db,learner,'draft',input),'saved')
  assert.equal(count(db,'cases'),1)
  assert.equal(count(db,'receipts'),1)
})

test('property fuzzing rejects malformed draft values without persistent writes',t=>{
  const {db,learner,input}=setup(t)
  const bad=fc.oneof(fc.integer(),fc.boolean(),fc.constant(null),fc.constant(undefined),
    fc.array(fc.string(),{maxLength:8}),fc.record({unexpected:fc.string()}),
    fc.string({minLength:65,maxLength:160}))
  fc.assert(fc.property(fc.constantFrom(...Object.keys(input)),bad,(key,value)=>{
    denied(()=>write(db,learner,'draft',{...input,[key]:value}),400)
    assert.equal(count(db,'cases'),0)
    assert.equal(count(db,'receipts'),0)
    assert.equal(count(db,'submissions'),0)
    assert.equal(db.isTransaction,false)
  }),{seed:0x4d454448,numRuns:512})
  assert.equal(write(db,learner,'draft',input),'saved')
})

test('property fuzzing rejects extra fields and missing required fields',t=>{
  const {db,learner,input}=setup(t)
  fc.assert(fc.property(fc.constantFrom(...Object.keys(input)),fc.string({maxLength:64}),(key,value)=>{
    const missing={...input}
    delete missing[key]
    denied(()=>write(db,learner,'submit',missing),400)
    denied(()=>write(db,learner,'submit',{...input,['extra_'+value]:value}),400)
    assert.equal(count(db,'cases'),0)
    assert.equal(count(db,'receipts'),0)
    assert.equal(count(db,'submissions'),0)
    assert.equal(db.isTransaction,false)
  }),{seed:0x4d454449,numRuns:256})
  assert.equal(write(db,learner,'submit',input),'submitted')
})
