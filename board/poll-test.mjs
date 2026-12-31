import worker from './worker.mjs'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
const db=new DatabaseSync(':memory:')
const DB={prepare(q){const s=db.prepare(q);let a=[];return {bind(...args){a=args;return this},run(){return {meta:s.run(...a)}},all(){return {results:s.all(...a)}}}}}
const send=(slot,choices,week=2)=>worker.fetch(new Request('https://example.com/api/ranked',slot===undefined?{}:{method:'POST',headers:{Origin:'https://rayhuang2006.github.io'},body:JSON.stringify({slot,choices,week})}),{DB})
for(const bad of [[0,0],[10],[-1],['1'],[0.5],'bad'])assert.equal((await send(1,bad)).status,400)
assert.equal((await send(6,[2])).status,400)
assert.equal((await send(0,[2],1)).status,400)
for(let i=0;i<6;i++)assert.equal((await send(i,[9,0])).status,200)
await send(0,[3,1])
await send(2,[],6)
await send(3,null)
const votes=(await (await send()).json()).votes
assert.equal(votes.length,6)
assert.deepEqual(votes[0].choices,[3,1])
assert.deepEqual(votes.at(-1).choices,[])
console.log('Ranked poll API passed')
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const rank=vm.runInNewContext(readFileSync('poll.js','utf8')+'\nrankSlots')
assert.equal(rank([[7,1],[3,1],[1]])[0].id,1)
assert.equal(rank([[4,1],[4,1],[1,4]])[0].id,4)
assert.equal(rank([[2,7],[7,2]])[0].id,2)
assert.equal(rank([[9],[9],[],[0]])[0].id,9)
assert.equal(rank([[],[]])[0].count,0)
console.log('Preference tie-breaks passed')
