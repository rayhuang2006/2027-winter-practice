import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {DatabaseSync} from 'node:sqlite'
import worker from './worker.mjs'
const sql=new DatabaseSync(':memory:')
const DB={prepare(q){return {args:[],bind(...a){this.args=a;return this},run(){return sql.prepare(q).run(...this.args)},all(){return {results:sql.prepare(q).all(...this.args)}}}},batch(s){return s.map(x=>x.all())}}
const fetch=(url,options={})=>worker.fetch(new Request(url,{...options,headers:{Origin:'https://rayhuang2006.github.io'}}),{DB})
const html=readFileSync('dist/index.html','utf8')
assert(!html.includes('解題速查'))
const code=html.split('<script>')[1].split('</script>')[0]
class El{
 children=[];value=''
 add(e){this.append(e)}
 append(...els){this.children.push(...els)}
 replaceChildren(...els){this.children=els}
 setAttribute(){}
 focus(){}
}
function browser(){
 const map={},q=k=>map[k]??=new El()
 const ctx=vm.createContext({document:{querySelector:q,querySelectorAll:()=>[],createElement:()=>new El()},Option:El,localStorage:{setItem(k,v){this[k]=v}},fetch,crypto,AbortSignal,setInterval(){}})
 vm.runInContext(code,ctx)
 return expr=>vm.runInContext(expr,ctx)
}
let a=browser(),b=browser()
await a('update()')
assert.equal(a('ready'),true)
for(let i=0;i<3;i++){a('choose(names['+i+'])');assert.equal(a('fields.size'),9)}
a('choose(names[0])')
assert.equal(await a("update({who:person,task:'1G',done:true})"),true)
await b("update()")
assert.equal(b("ranking()[0].done"),1)
assert.equal(b("has('Jz_Bacon','1G')"),false)
for(const task of ['','1G']){
 assert(await a('update({task:"'+task+'",who:"訪客",text:"<b>abc</b>",uid:crypto.randomUUID()})'))
}
await b('update()')
assert.equal(b('state.notes.length'),2)
assert.equal(b("$('#messages').children.length"),1)
b("active='1G'; tasks()")
assert.equal(b("fields.get('1G').box.children.length"),1)
await a("update({who:person,task:'1G',done:false})")
await b("update()")
assert.equal(b('ranking()[0].done'),0)
b('go(1,0)')
await b('update()')
assert.equal(b('state.notes.length'),0)
console.log('PASS')
