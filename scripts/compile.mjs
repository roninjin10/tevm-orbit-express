import solc from 'solc'
import {readFileSync,writeFileSync} from 'node:fs'
const input={language:'Solidity',sources:{'Orbit.sol':{content:readFileSync('contracts/Orbit.sol','utf8')}},settings:{
  optimizer:{enabled:true,runs:200},evmVersion:'shanghai',metadata:{bytecodeHash:'none'},
  outputSelection:{'*':{'*':['abi','evm.deployedBytecode.object']}}
}}
const output=JSON.parse(solc.compile(JSON.stringify(input)))
if(output.errors?.length) throw Error(output.errors.map(x=>x.formattedMessage).join('\n'))
const {abi,evm}=output.contracts['Orbit.sol'].Orbit
const artifact=JSON.stringify({compiler:solc.version(),abi,code:'0x'+evm.deployedBytecode.object})+'\n'
if(process.argv.includes('--check')){
 if(readFileSync('src/orbit.json','utf8')!==artifact) throw Error('Stale bytecode. Run npm run compile')
}else writeFileSync('src/orbit.json',artifact)
console.log(solc.version(),evm.deployedBytecode.object.length/2,'runtime bytes')
