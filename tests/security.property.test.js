import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as fc from 'fast-check'
import {open,one,all} from '../app/store.mjs'
import {write,own,assigned,recuse} from '../app/service.mjs'
import {options} from '../app/catalog.mjs'
import {fixtures,enroll,form,assignFixture} from './fixtures.mjs'

const denied=(call,status)=>assert.throws(call,e=>e.status===status)
const count=(db,table)=>one(db,'SELECT count(*) n FROM '+table).n
function setup(t){
  const db=open()
  t.after(()=>db.close())
  const actors=fixtures(db)
  enroll(db,actors.learner)
  return {db,...actors,input:form(db,actors.learner)}
}

test('property fuzzing rejects malformed draft values without persistent writes',async t=>{
  const {db,learner,input}=setup(t)
  const bad=fc.oneof(fc.integer(),fc.boolean(),fc.constant(null),fc.constant(undefined),
    fc.array(fc.string(),{maxLength:8}),fc.record({unexpected:fc.string()}),
    fc.string({minLength:65,maxLength:160}))
  await fc.assert(fc.property(fc.constantFrom(...Object.keys(input)),bad,(key,value)=>{
    denied(()=>write(db,learner,'draft',{...input,[key]:value}),400)
    assert.equal(count(db,'cases'),0)
    assert.equal(count(db,'receipts'),0)
    assert.equal(count(db,'submissions'),0)
    assert.equal(db.isTransaction,false)
  }),{seed:0x4d454448,numRuns:512})
  assert.equal(write(db,learner,'draft',input),'saved')
})

test('property fuzzing rejects extra fields and missing required fields',async t=>{
  const {db,learner,input}=setup(t)
  await fc.assert(fc.property(fc.constantFrom(...Object.keys(input)),fc.string({maxLength:64}),(key,value)=>{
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

test('property fuzzing rejects noncanonical operation and actor identifiers',async t=>{
  const {db,learner,input}=setup(t)
  await fc.assert(fc.property(fc.string({minLength:1,maxLength:28}),suffix=>{
    denied(()=>write(db,learner,'draft',{...input,op:input.op+suffix}),400)
    denied(()=>own(db,{id:learner.id+suffix}),403)
    assert.equal(count(db,'cases'),0)
    assert.equal(count(db,'receipts'),0)
    assert.equal(db.isTransaction,false)
  }),{seed:0x4d45444a,numRuns:256})
  assert.equal(one(db,"SELECT count(*) n FROM audit WHERE outcome='denied' AND actor IS NULL").n,256)
  assert.equal(write(db,learner,'draft',input),'saved')
})

test('property fuzzing preserves assignments on stale or unauthorized recusal',async t=>{
  const {db,learner,reader,alternate,input}=setup(t)
  write(db,learner,'submit',input)
  const {id,version}=own(db,learner).application
  assignFixture(db,reader,id)
  await fc.assert(fc.property(fc.integer({min:version+1,max:1000000}),revision=>{
    denied(()=>recuse(db,reader,id,revision),404)
    denied(()=>recuse(db,alternate,id,version),404)
    denied(()=>assigned(db,alternate,id),404)
    assert.equal(count(db,'assignments'),1)
    assert.equal(count(db,'conflicts'),0)
    assert.equal(count(db,'submissions'),1)
    assert.equal(db.isTransaction,false)
  }),{seed:0x4d45444b,numRuns:256})
  // Strict identifier checks precede database lookup.
  denied(()=>recuse(db,reader,'z'.repeat(36),version),400)
  denied(()=>recuse(db,reader,id,0),400)
  denied(()=>assigned(db,reader,'z'.repeat(36)),404)
  recuse(db,reader,id,version)
  assert.equal(count(db,'assignments'),0)
  assert.equal(count(db,'conflicts'),1)
})

test('property fuzzing preserves a single immutable receipt and snapshot on valid retries',async ()=>{
  await fc.assert(fc.property(
    fc.constantFrom(...Object.keys(options.term)),
    fc.constantFrom(...Object.keys(options.reason)),
    fc.constantFrom(...Object.keys(options.scope)),
    (term,reason,scope)=>{
      const db=open()
      try{
        const {learner,alternate}=fixtures(db)
        enroll(db,learner)
        const input={...form(db,learner),term,reason,scope}
        assert.equal(write(db,learner,'submit',input),'submitted')
        const snapshot=all(db,'SELECT * FROM submissions')
        const receipts=all(db,'SELECT * FROM receipts')
        assert.equal(write(db,learner,'submit',input),'submitted')
        assert.deepEqual(all(db,'SELECT * FROM submissions'),snapshot)
        assert.deepEqual(all(db,'SELECT * FROM receipts'),receipts)
        assert.equal(count(db,'cases'),1)
        assert.equal(count(db,'submissions'),1)
        assert.equal(count(db,'receipts'),1)
        assert.equal(own(db,learner).application.version,1)
        assert.deepEqual(assigned(db,alternate),[])
        assert.equal(db.isTransaction,false)
      }finally{db.close()}
    }),{seed:0x4d45444c,numRuns:128})
})
