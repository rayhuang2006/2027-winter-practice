const $=s=>document.querySelector(s), groups=['A','B','C','D','全部']
function draw(){
 const ink='#192e49',red='#df462c',snow='#fffefa',blue='#adced5',gold='#f4ac34'
 let svg=''
 function r(x,y,w,h,c=ink){svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'}
 function star(x,y,c){r(x-3,y,7,1,c);r(x,y-3,1,7,c);r(x-1,y-1,3,3,c)}
 for(let [x,y] of [[6,34],[21,13],[45,22],[91,8],[100,31],[148,16]])star(x,y,blue)
 for(let [x,y] of [[13,21],[39,9],[80,4],[95,21],[153,39],[139,5],[53,15]])r(x,y,2,2,red)
 r(2,57,150,2);r(14,60,31,2,blue);r(60,61,46,2,blue);r(126,60,18,2,blue)
 for(let x of [22,35,145]){
 let t=x===22?0:9
 r(x-2,46,4,11)
 for(let j=0;j<3;j++)for(let i=0;i<5;i++)r(x-2-i*2,22+t+j*7+i*2,4+i*4,2,i===4?ink:blue)
 }
 // Penguin with knitted hat, scarf, letter
 r(57,53,12,4);r(73,53,12,4);r(59,53,8,2,gold);r(75,53,8,2,gold)
 r(57,21,26,31);r(54,26,32,21);r(51,36,38,10);r(61,49,18,5)
 r(60,25,22,21,snow);r(63,23,16,28,snow);r(68,28,2,4);r(79,28,2,4);r(73,32,6,2,gold);r(65,33,4,2,'#f6a894')
 r(55,17,30,6);r(59,11,22,7);r(63,8,12,4);r(59,4,7,6,red);r(61,13,18,4,red);r(65,10,8,4,red);r(57,19,26,2,red)
 r(54,36,31,5,red);r(50,39,12,5,red);r(46,42,10,5,red);r(49,42,2,5,gold);r(60,36,3,5,gold)
 r(77,41,18,12);r(79,43,14,8,snow);for(let i=0;i<4;i++){r(79+2*i,43+i,2,1,red);r(91-2*i,43+i,2,1,red)}
 r(117,37,7,20);r(119,38,3,18,red);r(105,19,31,22);r(108,16,25,5);r(107,21,27,18,red);r(110,18,21,4,red);r(110,24,19,4);r(111,31,15,5,snow);r(116,32,5,3,red);r(130,10,2,16);r(132,10,8,6,red)
 $('#art').innerHTML=svg
}
draw()
const shared=location.protocol.startsWith('http')&&document.querySelector('meta[name=shared]')!==null
let state={checks:{},notes:[]}, w=0,g='A',tab=0,busy=false,ready=!shared
const warn=t=>$('#status').textContent=t
try{if(!shared)state=JSON.parse(localStorage.winterBoard||'null')||state;g=localStorage.winterGroup||'A';$('#nick').value=localStorage.winterName||''}catch{warn('瀏覽器未開放儲存，這次變更不能保留。')}
const num=i=>String(i+1).padStart(2,'0')
function el(tag,t,cls){let e=document.createElement(tag);e.textContent=t;if(cls)e.className=cls;return e}
function btn(t,f,cls){let b=el('button',t,cls);b.onclick=f;return b}
function savePref(key,value){try{localStorage.setItem(key,value)}catch{warn('無法記住偏好設定')}}
const date=i=>weeks[i].date||'日期待訂'
weeks.forEach((week,i)=>{
 $('#week').add(new Option('第 '+(i+1)+' 週',i))
 let row=el('div','','row')
 row.append(el('b','W'+num(i)),btn(week.title,()=>go(i,0)),el('small',date(i)+' · '+(week.tasks.length?'已開放':'備課中')))
 $('#schedule').append(row)
})
$('#mode').textContent=shared?'共用版':'本機版'
$('#visibility').textContent=shared?'訪客都看得到':'只存在這台裝置'
function notes(){
 let box=$('#messages');box.replaceChildren()
 let posts=state.notes.filter(m=>m.w===w)
 if(!posts.length)box.append(el('p',shared?'這週還沒人留言，來搶頭香。':'這週還沒有筆記。開啟共用版後，大家就能互相留言。','empty'))
 for(let m of posts){
 let a=el('div','','msg');a.append(el('time',new Date(m.at).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})),el('strong',m.name),el('p',m.text));box.append(a)
 }
}
function tasks(){
 let list=weeks[w].tasks,box=$('#tasks');box.replaceChildren()
 $('#groups').replaceChildren(...groups.map(x=>btn(x,()=>{g=x;savePref('winterGroup',x);tasks()},g===x?'on':'')))
 let total=0,done=0
 if(!list.length)box.append(el('p','這週的題單還在準備中。'))
 for(let group of g==='全部'?groups.slice(0,4):[g]){
 let items=list.filter(t=>t[0]===group||(group!=='D'&&t[0]==='共同題'))
 let last=''
 for(let [type,key,name,url,hint] of items){
 if(type!==last)box.append(el('h3',(g==='全部'?group+' ／ ':'')+(type==='共同題'?type:type==='D'?'學長示範':type+' 組練習')+'　·　'+items.filter(t=>t[0]===type).length,'label'))
 last=type
 let id=[w,group,key].join('-'),row=el('div','','task'),check=el('input',''),link=el('a',name),tip=el('div',hint,'tip')
 check.type='checkbox';check.checked=!!state.checks[id];check.disabled=!ready||busy;check.setAttribute('aria-label',group+' '+key+' 完成')
 total++;if(check.checked)done++
 check.onchange=()=>commit({id,done:check.checked})
 link.href=url;link.target='_blank';link.rel='noopener noreferrer'
 tip.hidden=true;let b=btn('提示',()=>{tip.hidden=!tip.hidden;b.textContent=tip.hidden?'提示':'收起'},'hint')
 row.append(check,el('span',key,'num'),link,b);box.append(row,tip)
 }}
 $('#count').textContent=total?done+' / '+total+' 完成':''
 $('#note').textContent=total?(shared?'免登入，勾選會同步給全班。請只改自己的題目。':'勾選只保存在目前的瀏覽器。')+(g==='D'?'':' 下週挑一題，帶一組測資來講。'):''
}
function go(i,t){
 w=i;tab=t;$('#week').value=i;$('#prev').disabled=i===0;$('#next').disabled=i===5
 $('#title').textContent=t===2?'六週課表':weeks[i].title
 $('#over').textContent='中央數學  /  '+(t===2?'WINTER  ·  2027':'WEEK '+num(i)+'   ·   '+date(i))
 $('#read').textContent=t===1?'回題單 ↗':'讀講義 ↗';$('.jump').hidden=t===2
 document.querySelectorAll('nav button').forEach((b,j)=>b.className=j===t?'on':'')
 $('#board').hidden=t!==0;$('article').hidden=t!==1;$('#schedule').hidden=t!==2
 $('article').innerHTML=weeks[i].article||'<p>這週的講義還在準備中。</p>'
 tasks();notes()
}
document.querySelectorAll('nav button').forEach((b,j)=>b.onclick=()=>go(w,j))
$('#week').onchange=e=>go(+e.target.value,tab);$('#prev').onclick=()=>go(w-1,tab);$('#next').onclick=()=>go(w+1,tab);$('#read').onclick=()=>go(w,tab===1?0:1)
async function sync(data){
 const res=await fetch('/api/board',data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'})
 if(!res.ok)throw Error()
 return res.json()
}
async function commit(data){
 if(busy||!ready)return false
 busy=true;$('#form button').disabled=true;tasks()
 try{
 let s=structuredClone(state)
 if(shared)s=await sync(data)
 else{
 if(data.id)s.checks[data.id]=data.done
 else s.notes.unshift({...data,at:Date.now()})
 localStorage.winterBoard=JSON.stringify(s)
 }
 state=s;warn('');notes();return true
 }catch{warn('未能儲存，請檢查連線或瀏覽器設定後重試。');return false}
 finally{busy=false;$('#form button').disabled=false;tasks()}
}
$('#form').onsubmit=async e=>{
 e.preventDefault()
 let name=$('#nick').value.trim(),text=$('#body').value.trim()
 if(!name||!text)return warn('請填暱稱和留言。')
 savePref('winterName',name)
 if(await commit({w,name,text})&&$('#body').value.trim()===text)$('#body').value=''
}
go(0,0)
if(shared){
 let version=0
 async function refresh(){
 if(busy||document.hidden)return
 const n=++version
 try{let s=await sync();if(n!==version||busy)return
 if(!ready||JSON.stringify(state)!==JSON.stringify(s)){state=s;ready=true;tasks();notes()}
 if($('#status').textContent.startsWith('正在重連'))warn('')
 }catch{warn('正在重連共用版…')}
 }
 const send=commit;commit=data=>{version++;return send(data)}
 refresh();setInterval(refresh,10000)
}
