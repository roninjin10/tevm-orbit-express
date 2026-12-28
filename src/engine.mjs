import {createMemoryClient} from '@tevm/memory-client'
import {encodeFunctionData,decodeFunctionResult,decodeEventLog,decodeErrorResult} from 'viem'
import artifact from './orbit.json' with {type:'json'}
import {validate,equal} from './model.mjs'
const {code,abi}=artifact
export const address='0x0000000000000000000000000000000000000abc'
const from='0x0000000000000000000000000000000000000def'
const data=(functionName,args=[])=>encodeFunctionData({abi,functionName,args})

export async function createEngine(level){
 const client=createMemoryClient({cacheTime:0,loggingLevel:'silent'})
 await client.tevmSetAccount({address,deployedBytecode:code})
 await client.tevmSetAccount({address:from,balance:10n**20n})
 const read=async()=>{
  const result=await client.request({method:'eth_call',params:[{to:address,data:data('board')},'latest']})
  return decodeFunctionResult({abi,functionName:'board',data:result})
 }
 async function send(method,args){
  const input=data(method,args)
  const result=await client.tevmCall({from,to:address,data:input,gas:500000n,addToBlockchain:true,throwOnFail:false})
  if(result.errors?.length){
   let reason='Contract reverted'
   try { reason=decodeErrorResult({abi,data:result.rawData}).args[0] }
   catch { reason+=': '+result.errors[0].message.slice(0,100) }
   throw Error(reason)
  }
  const receipt=await client.request({method:'eth_getTransactionReceipt',params:[result.txHash]})
  if(!receipt||BigInt(receipt.status)!==1n)throw Error('Missing successful receipt '+JSON.stringify(result,(_,v)=>typeof v==='bigint'?String(v):v).slice(0,400))
  const board=await read()
  const {transactionHash,blockNumber,gasUsed,logs}=receipt
  if(method==='move'){
   const {args:event}=decodeEventLog({abi,...logs[0]})
   if(!equal([...args,board.points],Object.values(event))||board.turns!==args[0])throw Error('Settlement mismatch')
  }
  return {board,receipt:{to:address,from,input,transactionHash,blockNumber:BigInt(blockNumber).toString(),gasUsed:BigInt(gasUsed).toString(),status:'success',event:logs.length?'Settled':'start'}}
 }
 const initial=await send('start',[level])
 let tail=Promise.resolve()
 function play(cmd){
  const next=tail.then(()=>send('move',cmd))
  tail=next.catch(()=>{})
  return next
 }
 return {initial,play,read}
}

export async function replay(level,log){
 validate(log)
 const engine=await createEngine(level)
 const frames=[engine.initial]
 for(const cmd of log)frames.push(await engine.play(cmd))
 return frames
}
