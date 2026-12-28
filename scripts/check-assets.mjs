import {readdir,stat} from 'node:fs/promises'
import {join} from 'node:path'
const root='dist'
const files=await readdir(root,{recursive:true})
let total=0
for(const f of files.sort()){
 const s=await stat(join(root,f))
 if(!s.isFile())continue
 console.log(s.size,f)
 total+=s.size
}
if(!files.includes('index.html')||!total)throw Error("Missing browser build")
console.log('Local browser assets (bytes)',total)
