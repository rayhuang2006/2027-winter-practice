if(typeof window!=='undefined'&&document.getElementById){
 const url=api.split('/board')[0]+'/poll', root=$('#poll'), shortcut=$('#meet')
 const dates=['','01-06','01-13','01-20','01-27','02-03']
 const day=(i,d)=>'2027-'+dates[i].slice(0,3)+String(+dates[i].slice(3)+d).padStart(2,'0')
 const label=(i,d)=>day(i,d).slice(5).replace('-','/')+(d?' 四':' 三')
 const clock=n=>String(8+Math.floor(n/2)).padStart(2,'0')+':'+(n%2?'30':'00')
 const range=(i,n)=>label(i,+(n>=30))+'　'+clock(n%30)+'–'+clock(n%30+6)
 const zero='0'.repeat(60)
 let i=1, rows=[], loaded=false, sending=false, dirty=false, bits=[], anchor=-1, drag=false, preview=-1, serial=0
 const who=()=>names.indexOf(person)
 const vote=(j,k=i)=>rows.find(r=>r.week===k+1&&r.slot===j)?.value
 const fixed=k=>vote(6,k)!==undefined
 const upcoming=()=>dates.findIndex((_,k)=>k&&Date.now()<Date.parse(day(k,1)+'T23:00:00+08:00'))
 const current=()=>Math.max(1,upcoming())
 i=current()
 const status=t=>$('#pollMsg').textContent=t
 function calendar(k,n){
  const start=Date.parse(day(k,+(n>=30))+'T08:00:00+08:00')+n%30*1800000
  const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
  const file=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Winter Practice//TW','BEGIN:VEVENT','UID:winter2027-'+k+'@rayhuang2006.github.io','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(start),'DTEND:'+stamp(start+10800000),'SUMMARY:寒假練習簿 · '+weeks[k].title,'URL:https://rayhuang2006.github.io/2027-winter-practice/#poll-'+(k+1),'END:VEVENT','END:VCALENDAR',''].join('\r\n')
  const a=el('a','加入行事曆 ↗')
  a.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(file);a.download='week-'+(k+1)+'.ics';return a
 }
 function refreshDates(){
  const k=current()
  shortcut.textContent=fixed(k)?'下次上課　'+range(k,+vote(6,k))+' ↗':'第 '+(k+1)+' 週約課　'+label(k,0)+' / '+label(k,1)+' ↗'
  shortcut.hidden=tab===2||upcoming()<0
  document.querySelectorAll('#schedule .row small').forEach((node,j)=>{
   node.textContent=!j?'已結束':fixed(j)?range(j,+vote(6,j)):label(j,0)+' 或 '+label(j,1)+' · 約課中'
   weeks[j].date=!j?'已結束':fixed(j)?range(j,+vote(6,j)):'日期待訂'
  })
  if(tab!==2)$('#over').textContent='中央數學  /  WEEK '+num(w)+'   ·   '+date(w)
 }
 function reset(){bits=(vote(who())||zero).split('');anchor=preview=-1;dirty=drag=false}
 function valid(){return loaded&&!sending&&who()>=0&&!fixed(i)}
 function drawPoll(){
  root.replaceChildren()
  const bar=el('div','','weekbar')
  for(let k=1;k<=5;k++){
   const b=btn('W'+num(k),()=>switchTo(k),i===k?'pick':'')
   b.setAttribute('aria-pressed',i===k);b.disabled=sending;bar.append(b)
  }
  root.append(bar,el('h2',weeks[i].title+' · '+(fixed(i)?'上課時間':'哪天有空？')))
  if(!loaded){root.append(btn('重新連線',()=>sync()));return}
  const locked=fixed(i), summary=el('div','','suggest')
  if(locked){
   const n=+vote(6)
   summary.append(el('strong',range(i,n)),el('p','台灣時間 · 已敲定'),calendar(i,n))
  }else{
   const s=el('select','','who');s.setAttribute('aria-label','投票名字')
   s.add(new Option('選擇名字',''));names.forEach(n=>s.add(new Option(n,n)))
   s.value=member()?person:'';s.disabled=sending
   s.onchange=()=>{if(!canLeave()){s.value=person;return}choose(s.value);reset();drawPoll();status('')}
   const id=el('label','我是 ');id.append(s);root.append(id)
   const missing=names.filter((_,j)=>j<=3&&!vote(j))
   summary.append(el('strong','連續 3 小時 · 台灣時間'),el('p',missing.length?'還在等 '+missing.join('、'):'主講和三位學員都填好了！'))
  }
  const slots=[]
  for(let n=0;n<60;n++){
   if(n%30>24)continue
   const ok=names.map((_,j)=>vote(j)?.slice(n,n+6)==='111111')
   if(!ok[3])continue
   slots.push({n,students:ok.slice(0,3).filter(Boolean).length,extra:ok.slice(4).filter(Boolean).length})
  }
  slots.sort((a,b)=>b.students-a.students||b.extra-a.extra||a.n-b.n)
  const desc=t=>range(i,t.n)+'　'+t.students+'/3 學員'+(t.extra?' · 學長 +'+t.extra:'')
  if(!locked){
   if(slots[0]?.students){
    summary.append(el('b','目前最合適的時段'))
    slots.slice(0,3).filter(t=>t.students===slots[0].students&&t.extra===slots[0].extra).forEach(t=>summary.append(el('div',desc(t))))
   }else summary.append(el('div',slots.length?'還沒有學員能和主講一起上滿三小時。':'等主講填好連續三小時，就能比對大家的時間。'))
  }
  root.append(summary)
  const admin=el('details',''), key=el('input',''), list=el('select','')
  admin.append(el('summary','主講人 · '+(locked?'重新開放':'敲定時間')))
  key.type='password';key.placeholder='管理碼';key.autocomplete='off';key.setAttribute('aria-label','管理碼')
  if(!locked){list.setAttribute('aria-label','敲定時段');slots.forEach(t=>list.add(new Option(desc(t),String(t.n))));admin.append(list)}
  const action=btn(locked?'重新開放投票':'確認上課時間',()=>{
   if(dirty||anchor>=0)return status('先送出或還原這次的修改，再敲定時間。')
   if(!key.value)return status('請填管理碼。')
   if(confirm(locked?'重新開放投票？會保留原本的票。':'確定 '+range(i,+list.value)+' 上課？'))sync({slot:6,value:locked?null:+list.value,key:key.value})
  })
  action.disabled=sending||(!locked&&!slots.length)
  admin.append(key,action)
  if(!locked){
   root.append(el('p','點第一格和最後一格，整段就會選起來。電腦也能拖曳。從打勾的格子開始就能取消。','guide'),
    el('small','每格半小時，數字是已送出的可參加人數。選名免登入，任何人都能查看或修改各名字的時段。'))
   const grid=el('div','','times')
   grid.id='slots'
   const head=el('div','','timehead');head.append(el('span','開始'),el('b',label(i,0)),el('b',label(i,1)));grid.append(head)
   for(let t=0;t<30;t++){
    grid.append(el('span',clock(t)))
    for(let d=0;d<2;d++){
     const n=t+d*30,b=btn('',e=>{if(e.detail===0||!mouseClick)tap(n)})
     const count=names.filter((_,j)=>vote(j)?.[n]==='1').length
     b.dataset.n=n;b.textContent=count?count+' 人':'–';b.style.setProperty('--heat',String(count*.11))
     b.setAttribute('aria-label',label(i,d)+' '+clock(t)+' 到 '+clock(t+1)+'，'+count+' 人')
     b.disabled=!valid()
     b.onpointerdown=e=>{mouseClick=e.pointerType==='mouse';if(mouseClick&&e.button===0&&valid()){drag=true;preview=n;if(anchor<0){anchor=n;fresh=true}else fresh=false;paint()}}
     b.onpointerenter=()=>{if(drag&&Math.floor(n/30)===Math.floor(anchor/30)){preview=n;paint()}}
     grid.append(b)
    }
   }
   root.append(grid)
   const controls=el('div','','pollControls'),hint=el('small','');hint.id='hintTime'
   const save=btn('送出時段',()=>{if(!bits.includes('1'))return status('整週沒空的話，點「兩天都不行」就好。');sync({slot:who(),value:bits.join('')})},'send')
   save.id='sendVote'
   const clear=btn('還原',()=>{reset();paint();status('')})
   const none=btn('兩天都不行',()=>{if(confirm('送出這週兩天都沒空？'))sync({slot:who(),value:zero})})
   clear.disabled=none.disabled=!valid()
   controls.append(hint,clear,none,save);root.append(controls)
   if(vote(who()))root.append(btn('撤回這週的投票',()=>{if(confirm('撤回這週的投票？'))sync({slot:who(),value:null})},'withdraw'))
   paint()
  }
  root.append(admin)
 }
 let mouseClick=false,fresh=false
 function between(n,end){return anchor>=0&&end>=0&&n>=Math.min(anchor,end)&&n<=Math.max(anchor,end)}
 function tap(n){
  if(!valid())return
  status('')
  if(anchor<0||Math.floor(n/30)!==Math.floor(anchor/30))anchor=n
  else{
   const val=bits[anchor]==='1'?'0':'1'
   bits=bits.map((v,j)=>between(j,n)?val:v);dirty=bits.join('')!==(vote(who())||zero);anchor=-1
  }
  preview=-1;paint()
 }
 window.addEventListener('pointerup',()=>{
  if(!drag)return
  drag=false
  if(preview!==anchor||!fresh)tap(preview)
  else{preview=-1;paint()}
 })
 window.addEventListener('pointercancel',()=>{drag=false;preview=-1;paint()})
 function paint(){
  if(!$('#slots'))return
  root.querySelectorAll('#slots button').forEach(b=>{
   const n=+b.dataset.n
   b.className=(bits[n]==='1'?'marked ':'')+(anchor===n||between(n,preview)?'edge':'')
   b.setAttribute('aria-pressed',bits[n]==='1')
  })
  $('#sendVote').disabled=!valid()||anchor>=0||!dirty
  $('#hintTime').textContent=who()<0?'先選上面的名字':anchor>=0?clock(anchor%30)+' 開始，再點最後一格（含）':dirty?'還沒送出 · 已選 '+bits.filter(v=>v==='1').length/2+' 小時':vote(who())===zero?'已送出 · 兩天都不行':vote(who())?'這週已填，可以修改':'這週還沒填'
 }
 function canLeave(){return !sending&&(!(dirty||anchor>=0)||confirm('還有時段沒送出，要放棄這次修改嗎？'))}
 function switchTo(k){
  if(k===i||!canLeave())return
  i=k;reset();drawPoll();status('');history.replaceState(null,'','#poll-'+(i+1))
 }
 async function sync(data){
  if(sending)return
  const ticket=++serial
  if(data){sending=true;status('送出中…');root.inert=true}
  try{
   const res=await fetch(url,{method:data?'POST':'GET',body:data?JSON.stringify({...data,week:i+1}):undefined,cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)})
   if(ticket!==serial)return
   if(res.status===403)return status('管理碼不對，再試一次。')
   if(res.status===409){status('時段已變動，請重新確認。');return}
   if(!res.ok)throw Error()
   const next=(await res.json()).votes
   if(ticket!==serial||!Array.isArray(next))return
   const changed=!loaded||JSON.stringify(next)!==JSON.stringify(rows)
   rows=next;loaded=true;refreshDates()
   if(data){sending=false;status(data.slot===6?'課表已更新。':data.value===null?'已撤回。':'已送出！')}
   if(tab===2&&(data||changed)){
    if(!data&&(dirty||anchor>=0||root.querySelector('details[open]'))&&!fixed(i))return
    reset();drawPoll()
   }
  }catch{if(ticket===serial)status(data?'還沒確認送出成功，請稍後再試。':'約課暫時連不上，稍後會重試。')}
  finally{if(data){sending=false;root.inert=false}}
 }
 const old=window.onClassTab
 window.onClassTab=(k,t)=>{
  old?.(k,t);refreshDates()
  if(t===2){reset();drawPoll();history.replaceState(null,'','#poll-'+(i+1));sync()}
 }
 window.leavePoll=()=>{if(!canLeave())return false;reset();return true}
 shortcut.onclick=()=>{i=current();go(w,2)}
 const match=location.hash.match(/^#poll(?:-([2-6]))?$/)
 if(match){i=match[1]?+match[1]-1:current();go(w,2)}
 else{refreshDates();sync()}
 setInterval(()=>{if(!document.hidden)sync()},15000)
}
