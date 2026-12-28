import {build} from 'esbuild'
import {mkdir,cp,rm,writeFile} from 'node:fs/promises'
await rm('dist',{recursive:true,force:true})
await mkdir('dist')
await build({entryPoints:['src/worker.mjs'],outfile:'dist/worker.js',inject:['src/shims.mjs'],platform:'browser',format:'esm',bundle:true,minify:true,define:{global:'globalThis','process.env.NODE_ENV':'"production"'}})
await cp('web','dist',{recursive:true})
await cp('src/model.mjs','dist/model.mjs')
for(const [name,style] of [['space-grotesk','normal'],['exo-2','italic'],['exo-2','normal']]){
 const dir='node_modules/@fontsource-variable/'+name+'/'
 await cp(dir+'files/'+name+'-latin-wght-'+style+'.woff2','dist/'+name+'-'+style+'.woff2')
 await cp(dir+'LICENSE','dist/'+name+'.txt')
}
await cp('node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2','dist/mono.woff2')
await cp('node_modules/@fontsource/ibm-plex-mono/LICENSE','dist/mono.txt')
