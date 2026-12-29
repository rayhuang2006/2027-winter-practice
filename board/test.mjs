import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
process.env.DB=':memory:'
process.env.BOARD_TEST='1'
const {server}=await import('./serve.mjs')
async function send(data,expected=200){
 let req=Readable.from(data?[JSON.stringify(data)]:[])
 Object.assign(req,{method:data?'POST':'GET',url:'/api/board',headers:{'content-type':'application/json'}})
 let output
 await server.listeners('request')[0](req,{writeHead(s){assert.equal(s,expected)},end(v){output=JSON.parse(v)}})
 return output
}
await send({id:'0-A-1G',done:true})
assert.deepEqual((await send()).checks,{'0-A-1G':true})
await send({id:'0-A-1G',done:false})
assert.deepEqual((await send()).checks,{})
await send({id:'0-B-2Q',done:true},400)
await send({w:0,name:'a',text:'hello'})
assert.equal((await send()).notes[0].text,'hello')
const html=readFileSync('dist/index.html','utf8')
assert(!html.includes('解題速查'))
const code=html.split('<script>')[1].split('</script>')[0]
class El{
 children=[];value=''
 add(e){this.append(e)}
 append(...els){this.children.push(...els)}
 replaceChildren(...els){this.children=els}
 setAttribute(){}
}
const map={}, q=k=>map[k]??=new El()
const context=vm.createContext({document:{querySelector:q,querySelectorAll:()=>[new El(),new El(),new El()],createElement:()=>new El()},location:{protocol:'file:'},Option:El,localStorage:{setItem(k,v){this[k]=v}},structuredClone})
vm.runInContext(code,context)
assert.equal(q('#count').textContent,'0 / 9 完成')
await vm.runInContext("commit({id:'0-A-1G',done:true})",context)
assert.equal(q('#count').textContent,'1 / 9 完成')
q('#groups').children[1].onclick()
assert.equal(q('#count').textContent,'0 / 9 完成')
q('#nick').value='a';q('#body').value='hello'
await q('#form').onsubmit({preventDefault(){}})
assert.equal(q('#messages').children[0].children[2].textContent,'hello')
q('#next').onclick()
assert.equal(q('#count').textContent,'')
console.log('OK')
