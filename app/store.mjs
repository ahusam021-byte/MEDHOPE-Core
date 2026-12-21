import { DatabaseSync } from 'node:sqlite'
import { createHash, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'


export const sha = value => createHash('sha256').update(value).digest('hex')
export const now = () => new Date().toISOString()
export const uid = () => randomUUID()
export class Stop extends Error {
  constructor(code, status=403, fields=[]) { super(code); Object.assign(this,{status,fields}) }
}
export function check(condition,code='denied',status=403,fields=[]) {
  if (!condition) throw new Stop(code,status,fields)
}
export const one = (db,sql,...args) => db.prepare(sql).get(...args)
export const all = (db,sql,...args) => db.prepare(sql).all(...args)
export const run = (db,sql,...args) => db.prepare(sql).run(...args)
export function event(db,actor,action,entity=null,outcome='ok',target=null) {
  run(db,'INSERT INTO audit(at,actor,event,entity,outcome,target) VALUES (?,?,?,?,?,?)',now(),actor,action,entity,outcome,target)
}
export function atomic(db, fn) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result=fn()
    if(result?.then) throw Error('Synchronous transactions only')
    db.exec('COMMIT')
    return result
  } catch(err) {
    if(db.isTransaction) db.exec('ROLLBACK')
    throw err
  }
}
export function migrate(db) {
  atomic(db,()=>{
    db.exec('CREATE TABLE IF NOT EXISTS migrations (version INTEGER PRIMARY KEY, sha TEXT NOT NULL) STRICT')
    const steps=['001-core.sql','002-protection.sql','003-target.sql']
    const history=all(db,'SELECT * FROM migrations ORDER BY version')
    if(history.length>steps.length) throw Error('Unsupported schema')
    steps.forEach((file,i)=>{
      const sql=readFileSync(new URL('../migrations/'+file,import.meta.url),'utf8')
      if(history[i]){
        if(history[i].version!==i+1 || history[i].sha!==sha(sql)) throw Error('Migration fingerprint mismatch')
      } else {
        db.exec(sql)
        run(db,'INSERT INTO migrations VALUES (?,?)',i+1,sha(sql))
      }
    })
  })
}
export function open(path=':memory:') {
  const db=new DatabaseSync(path,{enableForeignKeyConstraints:true,allowExtension:false})
  try{
    db.exec('PRAGMA busy_timeout=3500; PRAGMA trusted_schema=OFF; PRAGMA recursive_triggers=ON; PRAGMA synchronous=FULL; PRAGMA secure_delete=ON')
    migrate(db)
    return db
  }catch(err){db.close();throw err}
}
