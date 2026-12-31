const origin='https://rayhuang2006.github.io'
const names=['bosenda','Jz_Bacon','袁凱立','段祺瑞打斷奇瑞','luke','i.am.t']
const headers={'Access-Control-Allow-Origin':origin,'Cache-Control':'no-store','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff'}
const reply=(x,status=200)=>new Response(JSON.stringify(x),{status,headers})
let init
async function open(db){
 await db.batch([
 db.prepare('CREATE TABLE IF NOT EXISTS marks (week INTEGER, who TEXT, task TEXT, PRIMARY KEY(week,who,task))'),
 db.prepare('CREATE TABLE IF NOT EXISTS chat (seq INTEGER PRIMARY KEY, week INTEGER, task TEXT, name TEXT, text TEXT, at INTEGER, uid TEXT UNIQUE)'),
 db.prepare('CREATE INDEX IF NOT EXISTS by_week ON chat(week,seq)')
 ])
}
// Only the Week 1 roster can sign off. One slot per name, replaceable on the original browser.
const prefix='w1-1c/'
async function proofs(req,env,u){
 const bucket=env.BUCKET
 const slot=u.searchParams.get('slot')
 if(req.method==='GET'&&slot===null){
 const {objects}=await bucket.list({prefix,include:['customMetadata'],limit:10})
 return reply(objects.map(o=>({slot:Number(o.key.slice(prefix.length)),at:o.uploaded.getTime(),note:decodeURIComponent(o.customMetadata?.note||'')})).sort((a,b)=>b.at-a.at))
 }
 if(!/^[0-5]$/.test(slot))return reply({},400)
 const key=prefix+slot
 if(req.method==='GET'){
 const item=await bucket.get(key)
 return item?new Response(item.body,{headers:{...headers,'Content-Type':'image/jpeg','Content-Security-Policy':"default-src 'none'; sandbox"}}):reply({},404)
 }
 if(req.method!=='POST'||req.headers.get('Origin')!==origin)return reply({},403)
 const size=Number(req.headers.get('Content-Length'))
 if(!size||size>500000)return reply({},413)
 const {token,image,note,remove}=await req.json()
 if(typeof token!=='string'||!/^[-a-f0-9]{36}$/.test(token))return reply({},400)
 const existing=await bucket.head(key)
 if(existing&&existing.customMetadata.token!==token)return reply({},409)
 if(remove){if(existing)await bucket.delete(key);return reply({ok:true})}
 if(typeof image!=='string'||image.length>480000||typeof note!=='string'||note.length>60)return reply({},400)
 const jpg=Uint8Array.from(atob(image),c=>c.charCodeAt(0))
 if(jpg.length<100||jpg[0]!==255||jpg[1]!==216||jpg.at(-2)!==255||jpg.at(-1)!==217)return reply({},400)
 let frame=false
 for(let i=2;i+9<jpg.length&&jpg[i]===255;){
 const marker=jpg[i+1],len=jpg[i+2]*256+jpg[i+3]
 if(len<2||i+2+len>jpg.length)break
 if(marker===192||marker===194){
 const h=jpg[i+5]*256+jpg[i+6],w=jpg[i+7]*256+jpg[i+8]
 frame=h>0&&w>0&&h<=1800&&w<=1800
 break
 }
 if(marker===218||marker===225)break
 i+=len+2
 }
 if(!frame)return reply({},400)
 const saved=await bucket.put(key,jpg,{onlyIf:existing?{etagMatches:existing.etag}:{etagDoesNotMatch:'*'},customMetadata:{token,note:encodeURIComponent(note)}})
 return reply({ok:!!saved},saved?200:409)
}
// Ranked choices use 0–4 for Wednesday and 5–9 for Thursday.
// An empty list means neither day works. A missing row means no response.
async function poll(req,db){
 await db.prepare('CREATE TABLE IF NOT EXISTS ranked_votes (week INTEGER, slot INTEGER, choices TEXT NOT NULL, PRIMARY KEY(week,slot))').run()
 if(req.method==='POST'){
  if(req.headers.get('Origin')!==origin)return reply({},403)
  if(+req.headers.get('Content-Length')>2048)return reply({},413)
  const {week,slot,choices}=await req.json()
  if(!Number.isInteger(week)||week<2||week>6||!Number.isInteger(slot)||slot<0||slot>=names.length)return reply({},400)
  if(choices===null){
   await db.prepare('DELETE FROM ranked_votes WHERE week=? AND slot=?').bind(week,slot).run()
  }else{
   if(!Array.isArray(choices)||choices.length>10||new Set(choices).size!==choices.length||
      choices.some(n=>!Number.isInteger(n)||n<0||n>9))return reply({},400)
   await db.prepare('INSERT OR REPLACE INTO ranked_votes VALUES(?,?,?)').bind(week,slot,JSON.stringify(choices)).run()
  }
 }else if(req.method!=='GET')return reply({},405)
 const {results}=await db.prepare('SELECT week,slot,choices FROM ranked_votes ORDER BY week,slot').all()
 return reply({votes:results.map(row=>({...row,choices:JSON.parse(row.choices)}))})
}

export default {async fetch(req,env){
 const u=new URL(req.url)
 if(u.pathname==='/api/poll')return reply({error:'reload'},410)
 if(u.pathname==='/api/ranked'){try{return await poll(req,env.DB)}catch{return reply({},400)}}
 if(u.pathname==='/api/proofs'){try{return await proofs(req,env,u)}catch{return reply({},400)}}
 if(u.pathname!='/api/board')return Response.redirect(origin+'/2027-winter-practice/',302)
 if(req.method==='OPTIONS')return new Response(null,{headers:{...headers,'Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'GET,POST,OPTIONS'}})
 const db=env.DB, w=Number(u.searchParams.get('week'))
 if(!Number.isInteger(w)||w<1||w>6)return reply({},400)
 if(!['GET','POST'].includes(req.method))return reply({},405)
 if(req.method==='POST'&&req.headers.get('Origin')!==origin)return reply({},403)
 try {
 await (init??=open(db).catch(e=>{init=null;throw e}))
 if(req.method==='POST'){
 if(Number(req.headers.get('Content-Length'))>4096)return reply({},413)
 let data
 try{data=await req.json()}catch{return reply({},400)}
 const {task,who,done,text,uid}=data||{}
 if(typeof task!=='string'||!/^([\w.-]{1,20})?$/.test(task)||typeof who!=='string'||!who.trim()||who.length>20||/[\x00-\x1f]/.test(who))return reply({},400)
 if(typeof done==='boolean'&&task&&names.includes(who)){
 await db.prepare(done?'INSERT OR IGNORE INTO marks VALUES (?,?,?)':'DELETE FROM marks WHERE week=? AND who=? AND task=?').bind(w,who,task).run()
 }else if(typeof text==='string'&&text.trim()&&text.length<=300&&typeof uid==='string'&&/^[a-f0-9-]{36}$/.test(uid)){
 await db.prepare('INSERT OR IGNORE INTO chat(week,task,name,text,at,uid) VALUES(?,?,?,?,?,?)').bind(w,task,who.trim(),text.trim(),Date.now(),uid).run()
 }else return reply({},400)
 }
 const [checks,notes]=await db.batch([
 db.prepare('SELECT who,task FROM marks WHERE week=?').bind(w),
 db.prepare('SELECT seq,task,name,text,at FROM (SELECT *,row_number() OVER (PARTITION BY task ORDER BY seq DESC) AS pos FROM chat WHERE week=?) WHERE pos<=60 ORDER BY seq DESC LIMIT 1500').bind(w)])
 return reply({checks:checks.results,notes:notes.results})
 }catch{return reply({error:'storage'},503)}
}}
