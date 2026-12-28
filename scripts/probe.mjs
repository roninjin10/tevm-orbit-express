import {chromium} from 'playwright-core'
import {serve} from './serve.mjs'
import {finale} from '../src/model.mjs'
const app=await serve()
const b=await chromium.launch({args:['--no-sandbox']})
try{
const p=await b.newPage()
p.on('console',m=>console.log(m.text().slice(0,500)))
p.on('pageerror',e=>console.error(e.message.slice(0,400)))
await p.goto(app.url)
console.log(await p.evaluate(log=>new Promise(resolve=>{
 const w=new Worker('./worker.js',{type:'module'})
 w.onmessage=e=>resolve(e.data.error||e.data.frames.at(-1))
 w.onerror=e=>resolve(e.message)
 w.postMessage({level:0,log})
 setTimeout(()=>resolve('timeout'),8000)
}),finale))
}finally{await b.close();app.close()}
