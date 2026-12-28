// Commands only. No client-provided board, inventory or score ever crosses the import boundary.
export const STORE='orbit.campaign'
export const version=2
export const names=['Nova','Echo']
export const goods=['Ice','Fuel','Food']
export const sites=['Halo Station','Glacia','Cinder','Verdant']
export const missions=[
 ['First Light','Supply Halo with two of each cargo. All six windows are open.'],
 ['Solar Flare','Deliver 3 ice, 2 fuel and 3 food. Radiation shuts the docks on turns 3–4 and 11–12.'],
 ['Last Orbit','Three full holds. Halo opens only on turns 3–4, 7–8 and 11–12.']
]
export const range=i=> (2*i+1)+'–'+(2*i+2)
export const turn=(i,order)=>[i+1,i%2,...order]
export const sequence=orders=>orders.map((order,i)=>turn(i,order))
export const wait=[4,0,0],dock=[0,0,0]
export const finale=sequence([
 [0,2,1],[3,2,1],[2,2,0],[0,1,1],dock,[2,3,0],
 [0,3,0],dock,[1,3,1],[0,3,1],[3,3,0],dock
])
export const quick=sequence([[0,3,2],[1,2,1],dock,[2,2,0],[0,1,1],dock,dock])
export const fresh=()=>({version,active:0,runs:[[],[],[]],best:[[],[],[]]})
export const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
export const limit=8192
function check(condition,message='Unrecognized data. Use an unedited Orbit Express export.'){
 if(!condition)throw Error(message)
}
function shape(obj,keys){
 check(obj && typeof obj==='object' && equal(Object.keys(obj).sort(),keys.sort()),'Unexpected fields. Only commands can be imported, never inventory or scores.')
}
function parse(raw){
 check(typeof raw==='string' && raw.length<=limit && new TextEncoder().encode(raw).length<=limit,'File exceeds 8 KiB.')
 try{return JSON.parse(raw)}catch{throw Error('Invalid JSON. Choose an Orbit Express file.')}
}
function level(i){check(Number.isInteger(i)&&i>=0&&i<=2,'Unknown mission.')}
export function validate(log){
 check(Array.isArray(log)&&log.length<=12,'Expected at most 12 turns.')
 log.forEach((c,i)=>{
  check(Array.isArray(c)&&c.length===5&&c.every(n=>Number.isInteger(n)&&n>=0&&n<=12)&&c[2]<=4,'Invalid command.')
  check(c[0]===i+1&&c[1]===i%2,'Wrong turn or dispatcher. Import in order.')
 })
 return log
}
export function campaign(raw){
 const save=parse(raw)
 check(save?.version===1||save?.version===version,'Unsupported campaign version.')
 if(save.version===1){
  shape(save,['version','level','moves'])
  level(save.level)
  const upgraded=fresh()
  upgraded.active=save.level
  upgraded.runs[save.level]=validate(save.moves)
  return upgraded
 }
 shape(save,['version','active','runs','best'])
 level(save.active)
 for(const list of [save.runs,save.best]){
  check(Array.isArray(list)&&list.length===3)
  list.forEach(validate)
 }
 return save
}
export function packet(level,log){
 return JSON.stringify({version,type:'orbit-turn',level,log})
}
export function receive(raw,current,moves){
 const obj=parse(raw)
 shape(obj,['version','type','level','log'])
 check(obj.version===version&&obj.type==='orbit-turn','Expected a version 2 turn file.')
 check(obj.level===current,'Switch to the matching mission before importing.')
 const log=validate(obj.log)
 check(log.length===moves.length+1,'Expected turn '+(moves.length+1)+'. Import exactly one new turn.')
 check(equal(log.slice(0,-1),moves),'Different history. Restore a shared backup before continuing.')
 return log
}
