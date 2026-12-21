import {parentPort,workerData} from 'node:worker_threads'
import {open} from '../app/store.mjs'
import {write} from '../app/service.mjs'
const {path,actor,input,lock}=workerData
const db=open(path)
const sync=new Int32Array(lock)
parentPort.postMessage('ready')
Atomics.wait(sync,0,0,8000)
try {
  write(db,actor,'submit',input)
  parentPort.postMessage(200)
} catch(err) {
  parentPort.postMessage(err.status??500)
} finally {db.close()}
