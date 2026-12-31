// Compare attendance first, then count each preference rank in order.
function rankSlots(ballots){
 const slots=Array.from({length:10},(_,id)=>({id,count:0,ranks:Array(10).fill(0)}))
 for(const ballot of ballots)ballot.forEach((id,r)=>{slots[id].count++;slots[id].ranks[r]++})
 return slots.sort((a,b)=>{
  if(a.count!==b.count)return b.count-a.count
  for(let r=0;r<10;r++)if(a.ranks[r]!==b.ranks[r])return b.ranks[r]-a.ranks[r]
  return a.id-b.id
 })
}
if(typeof window!=='undefined'&&document.getElementById){
 const url=api.split('/board')[0]+'/ranked', root=$('#poll'), meet=$('#meet')
 const hours=[9,13,14,15,19],pad=n=>String(n).padStart(2,'0')
 const time=n=>pad(hours[n%5])+':00–'+pad(hours[n%5]+3)+':00'
 const dateAt=(k,d)=>new Date(Date.UTC(2027,0,6+7*(k-1)+d))
 function day(k,d){
  const x=dateAt(k,d)
  return (x.getUTCMonth()+1)+'/'+x.getUTCDate()+'（'+(d?'四':'三')+'）'
 }
 const full=(k,n)=>day(k,+(n>=5))+' '+time(n)
 let rows=[],loaded=false,sending=false,epoch=0,edit=[],dirty=false,side=0
 const weekRows=k=>rows.filter(r=>r.week===k+1)
 const results=k=>rankSlots(weekRows(k).map(r=>r.choices))
 const best=k=>results(k).find(s=>s.count)
 const upcoming=()=>[1,2,3,4,5].find(k=>{
  const n=best(k)?.id??9
  return Date.now()<dateAt(k,+(n>=5)).getTime()+(hours[n%5]+3-8)*3600000
 })
 let i=upcoming()||1
 const who=()=>names.indexOf(person)
 const own=()=>weekRows(i).find(r=>r.slot===who())?.choices
 const msg=t=>$('#pollMsg').textContent=t
 function reset(){edit=[...(own()||[])];dirty=false}
 function changed(){dirty=JSON.stringify(edit)!==JSON.stringify(own()||[]);msg('')}
 const leave=()=>!sending&&(!dirty||confirm('這週還沒送出，要放棄剛才的修改嗎？'))
 function refresh(){
  const k=upcoming(),top=k&&best(k)
  meet.hidden=tab===2||!k
  if(k)meet.textContent=(top?'目前共識　'+full(k,top.id):'第 '+(k+1)+' 週約課　'+day(k,0)+' / '+day(k,1))+' ↗'
  document.querySelectorAll('#schedule .row small').forEach((node,j)=>{
   const lead=best(j)
   weeks[j].date=!j?'已結束':lead?'暫定 '+full(j,lead.id):'日期待訂'
   node.textContent=!j||lead?weeks[j].date:day(j,0)+' / '+day(j,1)
  })
  if(tab!==2)$('#over').textContent='中央數學  /  WEEK '+num(w)+'   ·   '+date(w)
 }
 function eventLink(k,n){
  const start=dateAt(k,+(n>=5)).getTime()+(hours[n%5]-8)*3600000
  const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
  const file=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Winter Practice//TW','BEGIN:VEVENT','UID:winter2027-'+k+'@rayhuang2006.github.io','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(start),'DTEND:'+stamp(start+10800000),'SUMMARY:寒假練習簿 · '+weeks[k].title+'（暫定）','URL:https://rayhuang2006.github.io/2027-winter-practice/#poll-'+(k+1),'END:VEVENT','END:VCALENDAR',''].join('\r\n')
  const a=el('a','下載暫定行程')
  a.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(file);a.download='week-'+(k+1)+'.ics';return a
 }
 function changeDate(k,d){
  if(k!==i){if(!leave())return;i=k;reset();msg('')}
  side=d;history.replaceState(null,'','#poll-'+(i+1));drawPoll()
 }
 function calendar(){
  const box=el('div','','month')
  for(const t of '日一二三四五六')box.append(el('b',t))
  for(let j=0;j<42;j++){
   const k=Math.floor(j/7),d=j%7-3,x=new Date(Date.UTC(2027,0,j-4))
   const label=(x.getUTCMonth()===0?'':x.getUTCMonth()+1+'/')+x.getUTCDate()
   if(k&&[0,1].includes(d)){
    const active=k===i&&d===side
    const b=btn(label,()=>changeDate(k,d),active?'chosen':i===k?'pair':'')
    b.setAttribute('aria-label',day(k,d));b.setAttribute('aria-pressed',active)
    box.append(b)
   }else box.append(el('span',label))
  }
  return box
 }
 function drawPoll(){
  const layout=el('div','','pollLayout'),left=el('div'),right=el('div')
  const head=el('div','','pollHead'),select=el('select','','who')
  select.setAttribute('aria-label','投票名字');select.add(new Option('選擇名字',''))
  names.forEach(n=>select.add(new Option(n,n)))
  select.value=member()?person:''
  select.onchange=()=>{if(!leave()){select.value=person;return}choose(select.value);reset();msg('');drawPoll()}
  head.append(el('strong','2027 年 1–2 月'),select)
  left.append(head,calendar())
  layout.append(left,right);root.replaceChildren(layout)
  const title=el('div','','pollHead')
  title.append(el('strong','W'+num(i)+'　'+weeks[i].title),el('small','台灣時間'))
  right.append(title)
  if(!loaded){right.append(btn('重新讀取投票',()=>sync()));return}
  const lead=best(i),responses=weekRows(i).length,info=el('div','','consensus')
  info.append(el('small','目前共識　·　'+responses+' 人已填'),el('strong',lead?full(i,lead.id):responses?'目前沒人能來':'等大家選時間'))
  if(lead)info.append(el('span',lead.count+' 人可以，'+lead.ranks[0]+' 人排第一　'),eventLink(i,lead.id))
  const rules=el('details','')
  rules.append(el('summary','共識怎麼算？'),el('small','每人一票。先比能來的人數，同票依序比各志願票數，全同就選較早的時間。有人改票時會重算，已下載的行程不會跟著變。'))
  info.append(rules);left.append(info)
  const tabs=el('div','','dayTabs')
  for(let d=0;d<2;d++){
   const b=btn(day(i,d),()=>changeDate(i,d),side===d?'chosen':'')
   b.setAttribute('aria-pressed',side===d);tabs.append(b)
  }
  right.append(tabs,el('small',who()<0?'先選名字，再勾方便的時段。':'兩天都可以勾，下面一起排志願。'))
  const choices=el('div','','choices'),order=el('div','','order'),actions=el('div','','pollActions')
  right.append(choices,el('strong','我的志願序'),order,actions,el('small','免登入，知道網址的人都能查看或修改各名字的票。'))
  const scores=results(i)
  function paint(){
   choices.replaceChildren();order.replaceChildren();actions.replaceChildren()
   for(let n=side*5;n<side*5+5;n++){
    const selected=edit.includes(n),score=scores.find(s=>s.id===n)
    const b=btn('',()=>{
     if(selected)edit.splice(edit.indexOf(n),1);else edit.push(n)
     changed();paint();choices.children[n%5].focus({preventScroll:true})
    },selected?'ticked':'')
    b.disabled=who()<0;b.setAttribute('aria-pressed',selected)
    b.append(el('span',selected?'✓':'','tick'),el('b',time(n)),el('small',score.count+' 人可到'))
    choices.append(b)
   }
   if(!edit.length)order.append(el('small',own()?.length===0&&!dirty?'已填兩天都不行':'勾選後，最想上的時段放最上面。'))
   edit.forEach((n,j)=>{
    const line=el('div','','priority')
    line.append(el('b',String(j+1)),el('span',full(i,n)))
    for(const step of [-1,1]){
     const dest=j+step,b=btn(step<0?'↑':'↓',()=>{
      edit.splice(j,1);edit.splice(dest,0,n);changed();paint()
     })
     b.setAttribute('aria-label',full(i,n)+(step<0?' 往上移':' 往下移'))
     b.disabled=dest<0||dest>=edit.length;line.append(b)
    }
    const del=btn('×',()=>{edit.splice(j,1);changed();paint()})
    del.setAttribute('aria-label','移除 '+full(i,n));line.append(del);order.append(line)
   })
   const save=btn(dirty?'送出志願':own()?'已送出 ✓':'送出志願',()=>sync({choices:edit}),'send')
   save.disabled=!dirty||!edit.length||who()<0
   const none=btn('兩天都不行',()=>{if(confirm('這週兩天都沒空，送出這個回覆？'))sync({choices:[]})})
   none.disabled=who()<0
   actions.append(none,save)
   if(dirty)actions.prepend(btn('還原',()=>{reset();paint()}))
   else if(own())actions.prepend(btn('撤票',()=>{if(confirm('撤回這週的投票？'))sync({choices:null})}))
  }
  paint()
 }
 async function sync(data){
  if(sending)return
  const ticket=++epoch
  if(data){sending=true;root.inert=true;msg('送出中…')}
  try{
   const res=await fetch(url,{method:data?'POST':'GET',body:data?JSON.stringify({...data,slot:who(),week:i+1}):undefined,cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)})
   if(!res.ok)throw Error()
   const next=(await res.json()).votes
   if(ticket!==epoch||!Array.isArray(next))return
   const redraw=!loaded||JSON.stringify(rows)!==JSON.stringify(next)
   loaded=true;rows=next;refresh()
   if(tab===2&&(redraw||data)){
    if(data||!dirty)reset()
    drawPoll()
   }
   if(data)msg(data.choices===null?'已撤票。':'已送出！共識會跟著大家的票更新。')
   else if($('#pollMsg').textContent.includes('連不上'))msg('')
  }catch{if(ticket===epoch)msg(data?'還沒確認送出成功，請稍後再試。':'約課暫時連不上，稍後會重試。')}
  finally{if(data){sending=false;root.inert=false}}
 }
 const old=window.onClassTab
 window.onClassTab=(k,t)=>{
  old?.(k,t);refresh()
  if(t===2){reset();msg('');drawPoll();history.replaceState(null,'','#poll-'+(i+1));sync()}
 }
 window.leavePoll=()=>{if(!leave())return false;reset();return true}
 meet.onclick=()=>{i=upcoming()||1;side=+(best(i)?.id>=5);go(w,2)}
 const match=location.hash.match(/^#poll(?:-([2-6]))?$/)
 if(match){i=match[1]?+match[1]-1:i;go(w,2)}
 else{refresh();sync()}
 setInterval(()=>{if(!document.hidden)sync()},15000)
}
