import {open} from './app/store.mjs'
import {write,own,assigned,recuse} from './app/service.mjs'
import {fixtures,enroll,form,assignFixture,revokeFixture} from './tests/fixtures.mjs'
const db=open()
try {
  const {learner,reader,alternate}=fixtures(db)
  enroll(db,learner)
  write(db,learner,'draft',{...form(db,learner),scope:''})
  console.log('Synthetic draft revision',own(db,learner).application.version)
  const input=form(db,learner)
  write(db,learner,'submit',input)
  write(db,learner,'submit',input)
  const {id,version}=own(db,learner).application
  assignFixture(db,reader,id)
  console.log('Assigned after retry',assigned(db,reader).length)
  recuse(db,reader,id,version)
  console.log('After recusal',assigned(db,reader).length)
  assignFixture(db,alternate,id)
  revokeFixture(db,alternate)
  const {op,pv,cv,ref}=form(db,learner)
  console.log('Final state',write(db,learner,'withdraw',{op,pv,cv,ref,confirm:'yes'}))
} finally {db.close()}
