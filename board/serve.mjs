// Local layout preview only. The public API accepts writes from GitHub Pages.
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
createServer((req,res)=>{
 res.writeHead(200,{'Content-Type':'text/html;charset=UTF-8'})
 res.end(readFileSync(new URL('dist/index.html',import.meta.url)))
}).listen(8787,'127.0.0.1')
