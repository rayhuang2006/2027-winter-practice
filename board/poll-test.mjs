import worker from './worker.mjs'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
const DB={prepare(q){const s=db.prepare(q);let a=[];return {bind(...args){a=args;return this},run(){return {meta:s.run(...a)}},all(){return {results:s.all(...a)}}}}}
const send=(slot,value,key,week=2)=>worker.fetch(new Request('https://example.com/api/poll',slot===undefined?{}:{method:'POST',headers:{Origin:'https://rayhuang2006.github.io'},body:JSON.stringify({slot,value,week,key})}),{DB})
const yes='1'.repeat(60)
assert.equal((await send(1,yes)).status,200)
assert.equal((await send(1,'')).status,400)
assert.equal((await send(6,1,'bad')).status,403)
assert.equal((await send(3,yes)).status,200)
if(process.env.TEST_KEY){
 const key=process.env.TEST_KEY
 assert.equal((await send(6,25,key)).status,400)
 assert.equal((await send(6,0,key,3)).status,409)
 assert.equal((await send(6,0,key)).status,200)
 assert.equal((await send(1,yes)).status,409)
 assert.equal((await send(6,null,key)).status,200)
}
assert.equal((await send(1,null)).status,200)
assert.equal((await (await send()).json()).votes.length,1)
console.log('poll passed')
