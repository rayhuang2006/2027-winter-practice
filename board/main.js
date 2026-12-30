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
const names=['bosenda','Jz_Bacon','袁凱立','段祺瑞打斷奇瑞','luke','i.am.t']
const labels=[...names.slice(0,3),'學長示範','全部']
const api='https://winter-practice-sync-2027.rayhuang2006.chatgpt.site/api/board?week='
let w=0,tab=0,person='',filter='全部',active='',ready=false,busy=false,version=0
let state={checks:[],notes:[]}
const fields=new Map(),drafts=new Map()
const warn=t=>$('#status').textContent=t
const member=()=>names.includes(person)
const author=()=>person==='其他'?$('#guest').value.trim():person
function options(select){
 for(const n of ['選擇名字',...names,'其他'])select.add(new Option(n,n==='選擇名字'?'':n))
 select.value=person
 select.onchange=()=>choose(select.value,select.id==="person")
}
function choose(n,auto=true){
 person=n
 const i=names.indexOf(n)
 if(auto)filter=i<0?'全部':groups[Math.min(3,i)]
 $('#person').value=n;$('#guest').hidden=n!=='其他'
 savePref('winter2027.person',n)
 if(n==='其他')$('#guest').focus()
 warn('');tasks();render()
}
function selector(){
 const s=el('select','','who')
 s.setAttribute('aria-label','留言署名');options(s);return s
}
function comments(box,key){
 const posts=state.notes.filter(m=>m.task===key)
 box.replaceChildren()
 if(!posts.length)box.append(el('p',ready?(key?'還沒有人討論這題。':'這週還沒人留言，來搶頭香。'):'等待同步…','empty'))
 for(const m of posts){
 const a=el('div','','msg')
 a.append(el('time',new Date(m.at).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})),el('strong',m.name),el('p',m.text));box.append(a)
 }
}
function attach(form,input,key){
 const id=w+'/'+key
 input.value=drafts.get(id)||''
 input.oninput=()=>drafts.set(id,input.value)
 form.onsubmit=async e=>{
 e.preventDefault()
 const text=input.value.trim(),who=author()
 if(!who||!text){warn('請先選名字並填寫留言。');if(person==='其他')$('#guest').focus();return}
 if(person==='其他'&&names.includes(who))return warn('請直接在選單選這個名字。')
 if(await update({who,text,task:key,uid:crypto.randomUUID()})&&drafts.get(id)?.trim()===text){
 drafts.delete(id)
 if(w+'/'+key===id){input.value='';if(!key)$('#body').value='';else if(active===key)fields.get(key).input.value=''}
 }
 }
}
function thread(key){
 const panel=el('div','','thread'),box=el('div','','comments'),form=el('form',''),input=el('textarea',''),line=el('div','','line')
 input.placeholder='討論 '+key+'，可以貼測資或程式碼…';input.maxLength=300;input.required=true
 input.setAttribute('aria-label',key+' 留言')
 line.append(selector(),el('button','留言 ↑'));form.append(input,line);panel.append(form,box)
 attach(form,input,key);comments(box,key)
 return {panel,box,input}
}
function tasks(){
 const box=$('#tasks');box.replaceChildren();fields.clear()
 $('#author').replaceChildren(el('span','署名 '),selector())
 $('#groups').replaceChildren(...groups.map((x,i)=>btn(labels[i],()=>{filter=x;active='';tasks();render()},filter===x?'on':'')))
 const items=weeks[w].tasks.filter(([type])=>filter==='全部'||type===filter||(type==='共同題'&&filter!=='D'))
 let last=''
 if(!items.length)box.append(el('p','這週的題單還在準備中。'))
 for(const [type,key,name,url] of items){
 if(type!==last)box.append(el('h3',(type==='共同題'?type:type==='D'?'學長示範':labels[groups.indexOf(type)]+' 的題目')+'　·　'+items.filter(t=>t[0]===type).length,'label'))
 last=type
 const row=el('div','','task'),check=el('input',''),link=el('a',name),wrap=el('div',''),solved=el('span','','solved')
 check.type='checkbox';check.setAttribute('aria-label',key+' 標記完成')
 check.onchange=()=>update({who:person,task:key,done:check.checked})
 link.href=url;link.target='_blank';link.rel='noopener noreferrer'
 const open=btn('',()=>{active=active===key?'':key;tasks();render()},'open')
 open.setAttribute('aria-expanded',String(active===key))
 wrap.append(link,solved);row.append(check,el('span',key,'num'),wrap,open);box.append(row)
 const detail=active===key?thread(key):{}
 if(detail.panel)box.append(detail.panel)
 fields.set(key,{check,solved,open,...detail})
 }
 $('#note').textContent='勾選與留言全班可見。切換題單不會更換身分。'
}
const has=(who,key)=>state.checks.some(m=>m.who===who&&m.task===key)
function ranking(){
 return names.slice(0,3).map((who,i)=>{
 const list=weeks[w].tasks.filter(([t])=>t==='共同題'||t===groups[i])
 return {who,total:list.length,done:list.filter(([,k])=>has(who,k)).length}
 }).sort((a,b)=>b.done-a.done)
}
function render(){
 let done=0
 for(const [k,f] of fields){
 f.check.disabled=!ready||busy||!member();f.check.checked=has(person,k)
 if(f.check.checked)done++
 f.solved.textContent=names.filter(n=>has(n,k)).join('、')
 f.open.textContent=active===k?'收起':'留言 '+state.notes.filter(m=>m.task===k).length
 if(f.box)comments(f.box,k)
 }
 $('#count').textContent=!person?'先選你的名字':!member()?'訪客留言':ready&&fields.size?'我完成 '+done+' / '+fields.size:''
 const scores=$('#scores');scores.replaceChildren()
 let place=0,prev=-1
 for(const [i,r] of ranking().entries()){
 if(prev!==r.done)place=i+1
 prev=r.done
 const row=el('div','','score')
 row.append(el('b',ready&&r.total?'#'+place:'—'),el('span',r.who),el('em',ready&&r.total?r.done+' / '+r.total:'—'));scores.append(row)
 }
 comments($('#messages'),'')
 document.querySelectorAll('#board form button').forEach(b=>b.disabled=busy||!ready)
}
function statusText(t){$('#mode').textContent=t;$('#connection').textContent=t}
async function update(data){
 if(busy||data&&!ready)return false
 const revision=++version
 if(data){busy=true;statusText('送出中…');render()}
 try{
 const res=await fetch(api+(w+1),{method:data?'POST':'GET',body:data?JSON.stringify(data):undefined,cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)})
 if(!res.ok)throw Error()
 const result=await res.json()
 if(!Array.isArray(result.checks)||!Array.isArray(result.notes))throw Error()
 if(revision!==version)return !!data
 const changed=!ready||JSON.stringify(result)!==JSON.stringify(state)
 state=result;ready=true;statusText('已同步')
 if(data)warn('')
 if(changed&&!data)render()
 return true
 }catch{
 if(revision===version){ready=false;statusText('斷線，重連中');if(data)warn('未確認儲存成功，重連後請先查看紀錄。');render()}
 return false
 }finally{if(data&&revision===version){busy=false;render()}}
}
function resetWeek(){
 state={checks:[],notes:[]};ready=false;busy=false
 statusText('連線中');attach($('#form'),$('#body'),'');update()
}
function go(i,t){
 if(tab===2&&typeof window!=='undefined'&&window.leavePoll&&!window.leavePoll())return
 if(busy&&i!==w){$("#week").value=w;return warn("等這筆儲存完再換週。")}
 const changed=i!==w; w=i;tab=t;$('#week').value=i;$('#prev').disabled=i===0;$('#next').disabled=i===5
 $('#title').textContent=t===2?'下次哪天見？':weeks[i].title
 $('#over').textContent='中央數學  /  '+(t===2?'WINTER  ·  2027':'WEEK '+num(i)+'   ·   '+date(i))
 $('#read').textContent=t===1?'回題單 ↗':'讀講義 ↗';$('.jump').hidden=t===2
 document.querySelectorAll('nav [data-tab]').forEach((b,j)=>b.className=j===t?'on':'')
 $('#board').hidden=t!==0;$('article').hidden=t!==1;$('#schedule').hidden=t!==2
 $('article').innerHTML=weeks[i].article||'<p>這週的講義還在準備中。</p>'
 if(changed){active="";resetWeek()}
 $('#checkin').hidden=t!==1||i!==0
 $('#project').disabled=!weeks[i].deck.length
 if(typeof window!=='undefined'&&window.onClassTab)window.onClassTab(i,t)
 tasks();render()
}
document.querySelectorAll('nav [data-tab]').forEach((b,j)=>b.onclick=()=>go(w,j))
$('#week').onchange=e=>go(+e.target.value,tab);$('#prev').onclick=()=>go(w-1,tab);$('#next').onclick=()=>go(w+1,tab);$('#read').onclick=()=>go(w,tab===1?0:1)
options($('#person'))
let saved=''
try{saved=localStorage.getItem('winter2027.person')||''}catch{}
$('#visibility').textContent='留言公開可見'
choose(names.includes(saved)?saved:'')
go(0,0);resetWeek()
setInterval(()=>{if(!document.hidden&&!busy&&tab===0)update()},10000)
