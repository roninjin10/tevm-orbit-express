import {replay} from './engine.mjs'
import {campaign} from './model.mjs'
self.onmessage=async({data})=>{
 try {
  if(data.restore){
   const {runs,best}=campaign(data.restore)
   const records=[]
   for(let i=0;i<3;i++){
    const frames=await replay(i,runs[i])
    const record=best[i].length?(await replay(i,best[i])).at(-1).board:null
    if(record&&!record.won)throw Error('Incomplete record')
    records.push({frames,record})
   }
   postMessage({records})
  }else postMessage({frames:await replay(data.level,data.log)})
 }catch(e){postMessage({error:e.message})}
}
