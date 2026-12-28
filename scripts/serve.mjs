import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
export function serve(port=0){
 const server=createServer(async(req,res)=>{
  const path=req.url.split('?')[0]
  const file=path==='/'?'index.html':path.slice(1)
  try{
   if(!/^[\w.-]+$/.test(file))throw Error()
   const data=await readFile('dist/'+file)
   const type={html:'text/html',js:'text/javascript',mjs:'text/javascript',css:'text/css',woff2:'font/woff2',svg:'image/svg+xml',png:'image/png'}[file.split('.').at(-1)]||'text/plain'
   res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'})
   res.end(data)
  }catch{res.writeHead(404);res.end()}
 })
 return new Promise(resolve=>server.listen(port,'127.0.0.1',()=>resolve({url:'http://127.0.0.1:'+server.address().port,close:()=>server.close()})))
}
if(process.argv[1]===import.meta.filename)console.log((await serve(Number(process.env.PORT||4173))).url)
