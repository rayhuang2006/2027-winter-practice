import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {DatabaseSync} from 'node:sqlite'
const html=readFileSync(new URL('dist/index.html',import.meta.url),'utf8').replace('<meta charset','<meta name="shared"><meta charset')
const weeks=JSON.parse(html.split('const weeks=')[1].split(';\nconst $=')[0])
const allowed=new Set(weeks.flatMap(({tasks},i)=>tasks.flatMap(([group,key])=>(group==='共同題'?['A','B','C']:[group]).map(g=>[i,g,key].join('-')))))
const db=new DatabaseSync(process.env.DB||'board.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS ticks (id TEXT PRIMARY KEY);CREATE TABLE IF NOT EXISTS notes(w INTEGER,name TEXT,text TEXT,at INTEGER)')
const valid=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n
export const server=createServer(async (req,res)=>{
 const send=(s,msg,type='application/json')=>{res.writeHead(s,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(msg)}
 if(req.url==='/'&&req.method==='GET')return send(200,html,'text/html')
 if(req.url!=='/api/board')return send(404,'{}')
 try{
 if(req.method==='POST'){
 if(req.headers['content-type']!=='application/json'||req.headers['sec-fetch-site']==='cross-site')return send(403,'{}')
 let raw='';req.setEncoding('utf8')
 for await(const part of req){raw+=part;if(raw.length>4096)return send(413,'{}')}
 const {id,done,w,name,text}=JSON.parse(raw)
 if(allowed.has(id)&&typeof done==='boolean')db.prepare(done?'INSERT OR IGNORE INTO ticks VALUES (?)':'DELETE FROM ticks WHERE id=?').run(id)
 else if(Number.isInteger(w)&&w>=0&&w<6&&valid(name,16)&&valid(text,300))db.prepare('INSERT INTO notes VALUES(?,?,?,?)').run(w,name.trim(),text.trim(),Date.now())
 else return send(400,'{}')
 }else if(req.method!=='GET')return send(405,'{}')
 send(200,JSON.stringify({checks:Object.fromEntries(db.prepare('SELECT id FROM ticks').all().map(r=>[r.id,true])),notes:db.prepare('SELECT * FROM (SELECT *,row_number() OVER(PARTITION BY w ORDER BY rowid DESC) AS n FROM notes) WHERE n<=100 ORDER BY at DESC').all()}))
 }catch{send(400,'{}')}
})
if(!process.env.BOARD_TEST)server.listen(Number(process.env.PORT||8787),process.env.HOST||'127.0.0.1',()=>console.log('Board ready'))
