if(typeof window!=='undefined'){
 const screenBox=$('#screen'), pager=$('#pager'),signer=$('#signer'), picker=$('#shot')
 const proofAPI=api.split('/api/')[0]+'/api/proofs'
 let slide=0,image='',uploading=false,previewId=0,lastList='',request=0
 names.forEach((n,i)=>signer.add(new Option(n,String(i))))
 signer.onchange=()=>{if(signer.value!=='')choose(names[+signer.value]);$('#notice').textContent=''}
 function paint(i){
 const deck=weeks[w].deck
 slide=Math.min(deck.length-1,Math.max(0,i));pager.value=slide
 const frame=el('section','','frame'+(!slide?' cover':'')+([12,23,25,30].includes(slide)?' dark':''))
 frame.innerHTML=deck[slide]
 if(!slide){const art=$('#art').cloneNode(true);art.removeAttribute('id');frame.append(art)}
 else{
 frame.append(el('span','WEEK 01   /   '+(slide<13?'環境建置':slide<24?'C++ 基礎語法':'1C 實作'),'kicker'),el('span',num(slide)+' / '+deck.length,'pageNo'))
 }
 frame.querySelectorAll('a').forEach(a=>{if(a.hash==='#checkin')a.onclick=e=>{e.preventDefault();leave(true)}
 else {a.target='_blank';a.rel='noopener'}})
 $('#slide').replaceChildren(frame)
 $('#back').disabled=!slide;$('#forward').disabled=slide===deck.length-1
 history.replaceState(null,'','#slides-'+(slide+1))
 }
 function project(i=0){
 if(w!==0)go(0,1)
 pager.replaceChildren()
 weeks[w].deck.forEach((html,i)=>pager.add(new Option(num(i)+'　'+html.split('</h1>')[0].replace(/<[^>]*>/g,''),i)))
 screenBox.hidden=false;document.body.classList.add('projecting');paint(i)
 }
 function leave(end=false){
 if(document.fullscreenElement)document.exitFullscreen()
 screenBox.hidden=true;document.body.classList.remove('projecting')
 go(0,1)
 if(end){history.replaceState(null,'','#checkin');$('#checkin').scrollIntoView()}
 else window.scrollTo(0,0)
 }
 $('#project').onclick=()=>project()
 $('#return').onclick=()=>leave()
 $('#back').onclick=()=>paint(slide-1);$('#forward').onclick=()=>paint(slide+1)
 pager.onchange=()=>paint(+pager.value)
 $('#full').hidden=!screenBox.requestFullscreen
 $('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():screenBox.requestFullscreen()
 document.addEventListener('fullscreenchange',()=>$('#full').textContent=document.fullscreenElement?'離開全螢幕':'全螢幕')
 window.addEventListener('keydown',e=>{
 if(screenBox.hidden||e.target===pager||e.altKey||e.ctrlKey||e.metaKey)return
 const dest={ArrowRight:slide+1,ArrowLeft:slide-1,PageDown:slide+1,PageUp:slide-1,Home:0,End:weeks[w].deck.length-1,' ':slide+1}
 if(e.key==='Escape'){leave();return}
 if(Object.hasOwn(dest,e.key)){e.preventDefault();paint(dest[e.key])}
 })
 function notice(t){$('#notice').textContent=t}
 function clearShot(){
 image='';previewId++;picker.value='';$('#preview').hidden=true;$('#preview').removeAttribute('src');$('#postShot').disabled=true
 }
 async function preview(file){
 if(!file||uploading)return
 clearShot();let id=previewId
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12000000)return notice('請用 12 MB 以內的 PNG、JPG 或 WebP 截圖。')
 try{
 const bitmap=await createImageBitmap(file)
 if(id!==previewId){bitmap.close();return}
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 for(let max of [1600,1200,900]){
 let k=Math.min(1,max/Math.max(bitmap.width,bitmap.height))
 canvas.width=Math.max(1,Math.round(bitmap.width*k));canvas.height=Math.max(1,Math.round(bitmap.height*k))
 ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
 image=canvas.toDataURL('image/jpeg',0.85).split(',')[1]
 if(image.length<=480000)break
 }
 bitmap.close()
 if(image.length>480000){clearShot();return notice('請只截提交紀錄那一行再試。')}
 $('#preview').src='data:image/jpeg;base64,'+image;$('#preview').hidden=false;$('#postShot').disabled=false
 notice('確認畫面只有題名與 Accepted，再公開簽退。')
 }catch{notice('無法讀取圖片，請改用 PNG。')}
 }
 picker.onchange=()=>preview(picker.files[0])
 document.addEventListener('paste',e=>{
 if(tab!==1||w!==0||!screenBox.hidden||!e.clipboardData.files.length)return
 e.preventDefault();preview(e.clipboardData.files[0]);$('#checkin').scrollIntoView()
 })
 function key(slot){return 'winter.1C.'+slot}
 async function loadProofs(){
 const id=++request
 try{
 const res=await fetch(proofAPI,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)})
 if(!res.ok)throw Error()
 const list=await res.json()
 if(id!==request||lastList===JSON.stringify(list))return
 lastList=JSON.stringify(list)
 const box=$('#proofList');box.replaceChildren()
 for(const item of list){
 const card=el('section',''),a=el('a',''),img=el('img','')
 img.src=proofAPI+'?slot='+item.slot+'&v='+item.at;img.alt=names[item.slot]+' 的 1C 截圖';img.loading='lazy'
 a.href=img.src;a.target='_blank';a.rel='noopener';a.append(img)
 card.append(el('strong',names[item.slot]),el('time','　'+new Date(item.at).toLocaleString('zh-TW')),el('p',item.note),a)
 try{if(localStorage.getItem(key(item.slot)))card.append(btn('撤下我的截圖',()=>{if(confirm('確定撤下這張公開截圖和留言？'))send(item.slot,true)}))}catch{}
 box.append(card)
 }
 if(!list.length)box.append(el('p','目前還沒有人簽退。','empty'))
 }catch{if(id===request)notice('簽退紀錄讀取失敗，稍後會重新讀取。')}
 }
 async function send(slot,remove=false){
 if(uploading)return
 uploading=true;$('#postShot').disabled=true;signer.disabled=true;picker.disabled=true
 try{
 let token=localStorage.getItem(key(slot))
 if(!token){token=crypto.randomUUID();localStorage.setItem(key(slot),token)}
 notice('儲存中…')
 const res=await fetch(proofAPI+'?slot='+slot,{method:'POST',credentials:'omit',signal:AbortSignal.timeout(25000),body:JSON.stringify({token,remove,image:remove?'':image,note:$('#caption').value})})
 if(res.status===409)return notice('這個名字已經有截圖。請用原本的瀏覽器更新，或確認選對名字。')
 if(!res.ok||!(await res.json()).ok)throw Error()
 if(!remove){clearShot();$('#caption').value=''}
 notice(remove?'已撤下。':'簽退成功！下週見。');lastList='';await loadProofs()
 }catch{notice('儲存失敗，請確認網路與瀏覽器儲存權限，保留原圖再試。')}
 finally{uploading=false;$('#postShot').disabled=!image;signer.disabled=false;picker.disabled=false}
 }
 $('#proofForm').onsubmit=e=>{e.preventDefault();if(image&&signer.value!=='')send(+signer.value)}
 window.onClassTab=(i,t)=>{
 history.replaceState(null,'',t===1&&!i?'#lesson':location.pathname+location.search)
 if(t===1&&!i){signer.value=member()?String(names.indexOf(person)):'';loadProofs()}
 }
 setInterval(()=>{if(!document.hidden&&tab===1&&!w&&screenBox.hidden)loadProofs()},15000)
 const hash=location.hash
 if(/^#slides(-\d+)?$/.test(hash))project((Number(hash.split('-')[1])||1)-1)
 if(hash==='#lesson'||hash==='#checkin'){
 go(0,1)
 if(hash==='#checkin')requestAnimationFrame(()=>$('#checkin').scrollIntoView())
 }
}
