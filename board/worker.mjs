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
export default {async fetch(req,env){
 const u=new URL(req.url)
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
