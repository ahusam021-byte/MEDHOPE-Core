import {types} from 'node:util'
import {Stop,atomic,check,one,event} from './store.mjs'
import {NOTICE} from './catalog.mjs'

const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/
export const isUuidV4=value=>typeof value==='string' && value.length===36 && uuid.test(value)
function identity(actor){
  check(actor!=null,'login',401)
  check(typeof actor==='object' && !types.isProxy(actor) &&
    Object.getPrototypeOf(actor)===Object.prototype,'identity',403)
  // Do not invoke getters, bind objects or re-read the caller's ID on failure.
  const field=Object.getOwnPropertyDescriptor(actor,'id')
  check(field && Object.hasOwn(field,'value') && isUuidV4(field.value),'identity',403)
  return Object.freeze({id:field.value})
}

export function request(db,actor,task){
  let principal
  try {
    principal=identity(actor)
    return atomic(db,()=>task(principal))
  } catch(error) {
    if(error instanceof Stop){
      atomic(db,()=>{
        const known=principal && one(db,'SELECT id FROM users WHERE id=?',principal.id)
        event(db,known?.id??null,'access_denied',null,'denied')
      })
    }
    throw error
  }
}

export function requireRole(db,u,role){
  const fresh=one(db,'SELECT * FROM users WHERE id=? AND active=1',u.id)
  check(fresh?.role===role && (role!=='reviewer'||fresh.founder===0))
  check(one(db,'SELECT 1 FROM notices WHERE person=? AND revision=?',fresh.id,NOTICE),'notice',409)
  return fresh
}
