import {STORE, names, goods, sites, missions, range, turn, finale, fresh, campaign, packet, receive, limit} from './model.mjs'
import {world, ship} from './worlds.mjs'

const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const paths = {
  folder: 'M2 6V4h7l3 3h10v13H2ZM2 10h20',
  help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.1',
  play: 'M6 3v18l15-9Z', replay: 'M3 7v6h6M3 13a9 9 0 1 1 3 6m5-11v8l6-4Z',
  undo: 'M9 5 3 11l6 6M3 11h10q9 0 9 8',
  reset:'M3 3v6h6M3 9a9 9 0 1 1 1 9',
  crosshair:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M1 12h6m10 0h6M12 1v6m0 10v6',
  Ice:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4M18 19l-1-4 4-1M3 14l4 1-1 4M18 5l-1 4 4 1',
  Fuel:'m12 2-7 10a7.5 7.5 0 1 0 14 0ZM8 15q0 3 3 3',
  Food:'M5 19Q-1 5 21 3 20 24 5 19ZM3 21l11-11',
  receipt:'M5 2h14v20l-4-2-3 2-3-2-4 2ZM9 7h6m-6 4h6m-6 4h4',
  down:'m6 9 6 6 6-6', close:'M5 5l14 14M5 19 19 5',
  route:'M3 10 21 3l-7 18-3-8Z', arrow:'M3 12h18m-7-7 7 7-7 7'
}
const icon = key => `<svg class="icon ${key}" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[key]}"/></svg>`
for (const node of document.querySelectorAll('[data-icon]')) node.outerHTML = icon(node.dataset.icon)
const button = (action, text, extra='') => `<button data-do="${action}" ${extra}>${text}</button>`
const pad = n => String(n).padStart(2,'0')
const sum = arr => arr.reduce((a,b)=>a+b,0)
const positions = [[50,49],[18,31],[82,31],[32,76]]
const portNames = ['Halo','Glacia','Cinder','Verdant']
$('#ports').innerHTML = positions.map(([x,y],i)=>button('port'+i,
  world(i)+`<span>${i?icon(goods[i-1]):''}${sites[i]}</span>`,
  `style="left:${x}%;top:${y}%" aria-label="${sites[i]}${i?', '+goods[i-1]:', dock'}"`
)).join('')
$('#ships').innerHTML = names.map((name,i)=>`<div id="ship${i}" class="pilot${i}">${ship}<span>${name}</span></div>`).join('')
let seed=29
const rand=()=> (seed=seed*16807%2147483647)/2147483647
$('#stars').innerHTML = Array.from({length:230},()=>`<circle cx="${rand()*720}" cy="${rand()*420}" r="${rand()**4*1.45+.32}" fill="#dcedff" opacity="${rand()*.8+.2}"/>`).join('')

let save=fresh(), frames=[], records=[], review, mode, dest, amount, slot, give, take
let busy=false, previous=null, protectedSave=false
const level=()=>review?.level ?? save.active
const moves=()=>review?.log ?? save.runs[level()]
const timeline=()=>review?.frames ?? frames
const board=()=>timeline()[review?.at ?? frames.length-1].board
const ended=b=>b.won||b.turns===12
const free=(b,p)=>3-sum(b.cargo[p])
const useful=(b,p)=>sum(b.cargo[p].map((n,i)=>Math.min(n,b.demand[i]-b.delivered[i])))
const berthName=['Open',...names,'Used','Closed']
function persist(){
  try{
    if(protectedSave || localStorage.getItem(STORE)!==previous) {
      protectedSave=true
      $('#saving').textContent='Local copy protected · Export to keep changes'
      return
    }
    const data=JSON.stringify(save)
    localStorage.setItem(STORE,data)
    previous=data
    $('#saving').textContent='Campaign saved on this device'
  } catch { $('#saving').textContent='Temporary game · Export to keep changes' }
}
async function run(job){
  const worker=new Worker('./worker.js',{type:'module'})
  let timer
  try{
    return await new Promise((resolve,reject)=>{
      timer=setTimeout(()=>reject(Error('Local execution timed out. Try again.')),45000)
      worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data)
      worker.onerror=()=>reject(Error('Could not start Tevm. Check the build and reload.'))
      worker.postMessage(job)
    })
  } finally {clearTimeout(timer); worker.terminate()}
}
function error(message){
  $('#error').textContent=message
  if (message) $('#error').scrollIntoView({block:'nearest'})
}
async function task(fn){
  if(busy)return
  busy=true
  error('')
  $('#app').inert=true
  $('#app').setAttribute('aria-busy','true')
  $('#notice').textContent='Settling in local Tevm…'
  try {await fn()}
  catch(err){
    error(err.message)
    if(!frames.length) $('#error').append(' ',Object.assign(document.createElement('button'),{textContent:'Retry',onclick:boot}))
  } finally {
    $('#notice').textContent=''
    $('#app').inert=false
    $('#app').setAttribute('aria-busy','false')
    busy=false
    if(frames.length)$('#status').focus({preventScroll:true})
  }
}
function setDest(i){
  const b=board(), p=b.turns%2
  dest=i
  mode='Route'
  amount=i?Math.min(free(b,p),Math.max(b.site[p]===i?1:0,b.demand[i-1]-b.delivered[i-1]-b.cargo[p][i-1])):0
}
function render(){
  const b=board(), p=b.turns%2, done=ended(b)
  $('#game').hidden=false
  $('#summary').innerHTML=`
    <button data-do="levels" aria-label="Choose mission: ${missions[level()][0]}">
      <span><small>Mission ${pad(level()+1)}</small>${missions[level()][0]}</span>${icon('down')}
    </button>
    <div class="demand">${goods.map((g,i)=>`
      <div class="${g}">${icon(g)}<span>${g} <strong>${b.delivered[i]}<em>/${b.demand[i]}</em></strong>
      <span class="meter">${Array.from({length:b.demand[i]},(_,j)=>`<b class="${j<b.delivered[i]?'full':''}"></b>`).join('')}</span></span></div>`).join('')}
    </div>
    <div class="points"><small>Score</small>${b.points} <em>pts</em></div>`
  $('#transport').innerHTML=review?`
    <div class="bar"><strong>${review.name} · ${review.at}/${moves().length}</strong>
      <div class="tools">${button('prev','←','aria-label="Previous turn" '+(!review.at?'disabled':''))}
      ${button('next','→','aria-label="Next turn" '+(review.at===moves().length?'disabled':''))}
      ${button('resume','Play from here',done?'disabled':'')}${button('exit','Exit replay')}</div>
    </div><input type="range" min="0" max="${moves().length}" value="${review.at}" aria-label="Replay turn">
    <p>${review.at?describe(moves()[review.at-1]):'Initial positions'}${review.at<moves().length?' · Next: '+describe(moves()[review.at]):''}</p>`:''
  const cycle=Math.floor(b.turns/2)
  slot=b.berth.findIndex((x,i)=>i>cycle&&!x)
  $('#windows').innerHTML=`<div class="bar"><h2>Docking windows</h2><span>One berth per pair</span></div>
    <div class="slots">${b.berth.map((s,i)=>button('slot'+i,`<span>${range(i)}</span>${berthName[s]}`,
      `class="${!done&&cycle===i?'current':''} ${cycle>i||s>=3?'dim':''}" ${done||review||cycle>=i||s?'disabled':''}`)).join('')}</div>`
  for(const i of [0,1]){
    const [x,y]=positions[b.site[i]]
    const el=$('#ship'+i)
    el.style.left=(x+(i?-1:1)*(b.site[i]===0?15:13))+'%'
    el.style.top=(y+(i?-1:1)*(b.site[i]===0?2:b.site[i]===3?4:-9))+'%'
    el.classList.toggle('active',p===i&&!done)
  }
  const open=!b.berth[cycle]||b.berth[cycle]===p+1
  setDest(b.site[p] && useful(b,p)&&open&&(!free(b,p)||b.delivered.some(Boolean)) ? 0 :
    b.turns===0?3:b.site[p]&&free(b,p)&&b.demand[b.site[p]-1]>b.delivered[b.site[p]-1]+b.cargo[p][b.site[p]-1]?b.site[p]:
    1+b.demand.findIndex((n,i)=>n>b.delivered[i]&&i!==b.site[p]-1))
  give=b.cargo[p].findIndex(Boolean)+1
  take=0
  $('#desk').className='pilot'+p
  $('#desk').innerHTML=`<div id="status" tabindex="-1" role="status">
    <small>${done?'Mission complete':review?'Replay':'Dispatch desk'}</small>
    <h2>${done?(b.won?'Launch cleared!':'Window missed'):names[p]+'’s turn'}</h2>
    <div>${pad(Math.min(12,b.turns+(done?0:1)))}<em>/12</em></div>
    </div>
    <div class="fleet">${names.map((name,i)=>`<div class="pilot${i} ${i===p&&!done?'on':''}">
      ${ship}<span><b>${name}</b><br>${sites[b.site[i]]}</span>
      <div class="cargo" aria-label="Cargo">${b.cargo[i].map((n,j)=>Array.from({length:n},()=>`<span class="${goods[j]}" title="${goods[j]}">${icon(goods[j])}<span class="sr">${goods[j]}</span></span>`).join('')).join('')}${'<span class="empty"></span>'.repeat(free(b,i))}</div>
    </div>`).join('')}</div>
    <div id="plan"></div>`
  plan()
  const log=moves().slice(0,b.turns)
  $('#log').innerHTML=[...log.map((cmd,i)=>button('receipt'+(i+1),`
    <span>${pad(i+1)}</span><span>${describe(cmd)}</span>
    <span>+${timeline()[i+1].board.points-timeline()[i].board.points}</span>${icon('receipt')}<span class="sr">Receipt</span>`)).reverse(),
    button('receipt0',`<span>00</span><span>Mission started · ${missions[level()][0]}</span><span>0</span>${icon('receipt')}<span class="sr">Receipt</span>`)].join('')
  for(const action of ['sample','undo','replay','reset']) {
    $('[data-do='+action+']').disabled=!!review||(!log.length&&action!=='sample')
  }
}
function describe([,p,action,arg,n]){
  const item=goods[arg-1]
  return names[p]+' · '+[
    arg?'Fly to '+sites[arg]+(n?' + '+n+' '+item:''):'Dock at Halo',
    'Load '+n+' '+item,'Reserve turns '+range(arg),
    'Give '+item+(n?' for '+goods[n-1]:''),'Wait'
  ][action]
}
const options=(values,selected,label)=>values.map(i=>`<option value="${i}" ${selected===i?'selected':''}>${label(i)}</option>`).join('')
function plan(){
  const b=board(),p=b.turns%2,here=b.site[p],cycle=Math.floor(b.turns/2)
  const canPlan=!review&&!ended(b), routing=canPlan&&mode==='Route'
  for(const [i,el] of [...$('#ports').children].entries()){
    el.disabled=!canPlan
    el.setAttribute('aria-pressed',routing&&dest===i)
  }
  for(const [i,el] of [...$('.slots').children].entries()) el.setAttribute('aria-pressed',canPlan&&mode==='Reserve'&&slot===i)
  const [x,y]=positions[here], [tx,ty]=positions[dest]
  $('#course').setAttribute('d',routing&&dest!==here?`M${x*7.2} ${y*4.2}Q${(x+tx)*3.6} ${(y+ty)*2.1-60} ${tx*7.2} ${ty*4.2}`:'')
  $('#route-label').textContent=routing?(here===dest?'At '+sites[here]:sites[here]+' → '+sites[dest]):review?'Replay':ended(b)?'Final positions':mode
  const el=$('#plan')
  if(!canPlan){
    el.innerHTML=`<h3>${ended(b)?(b.won?'Halo is ready to launch':'Out of time'):missions[level()][0]}</h3>
      <p>${missions[level()][1]}</p><p>${sum(b.delivered)} of ${sum(b.demand)} delivered · ${b.bonuses} booking bonuses</p>
      ${review?button('exit','Exit replay','class="primary"'):button(b.won?'levels':'undo',b.won?'Choose mission':'Undo last turn','class="primary"')+button('reset','Restart mission')}`
    return
  }
  let form='',hint='',label='',blocked=''
  if(mode==='Route'){
    form=`<label>Destination<select id="destination">${options([0,1,2,3],dest,i=>portNames[i]+(i?' · '+goods[i-1]:' · Deliver')+(i===here?' (here)':''))}</select></label>`
    if(dest){
      const cap=free(b,p)
      const choices=Array.from({length:cap+1},(_,i)=>i).filter(n=>n||dest!==here)
      form+=`<div class="load">Load ${goods[dest-1].toLowerCase()}<div>${[0,1,2,3].map(i=>button('qty'+i,i,`aria-label="Load ${i}" aria-pressed="${amount===i}" ${choices.includes(i)?'':'disabled'}`)).join('')}</div></div>`
      if(!choices.length)blocked='Hold full. Choose a different port.'
      hint=dest===here?'Load at your current port.':'Fly and collect cargo in one turn.'
      label=(dest===here?'Load':'Fly to '+sites[dest])+(amount?(dest===here?' ':' + ')+amount+' '+goods[dest-1].toLowerCase():'')
    } else {
      const n=useful(b,p)
      if(!here)blocked='Already at Halo. Choose a supply port.'
      else if(!n)blocked='Collect requested cargo first.'
      else if(b.berth[cycle]&&b.berth[cycle]!==p+1)blocked='Berth unavailable for turns '+range(cycle)+'.'
      hint='Unload all cargo. '+n+' needed crate'+(n===1?'':'s')+' will count. Excess is discarded.'
      label='Dock at Halo'
    }
  } else if(mode==='Reserve'){
    if(slot<0)blocked='No future berths are open.'
    else form=`<label>Dock on turns<select id="slot">${options(b.berth.flatMap((s,i)=>!s&&i>cycle?[i]:[]),slot,range)}</select></label>`
    hint='Spend a turn to claim a future berth. Dock then for 40 extra points.'
    label='Reserve berth'
  } else if(mode==='Swap'){
    if(here!==b.site[1-p])blocked='Meet '+names[1-p]+' at '+sites[b.site[1-p]]+' to exchange cargo.'
    else if(!give)blocked='Collect cargo before swapping.'
    else {
      const available=i=>b.cargo[i].flatMap((n,j)=>n?[j+1]:[])
      const receiveOptions=[...(free(b,1-p)?[0]:[]),...available(1-p).filter(i=>i!==give)]
      if(!receiveOptions.includes(take))take=receiveOptions[0]
      if(!receiveOptions.length)blocked='Other hold full. Offer a different cargo.'
      form=`<label>Give<select id="give">${options(available(p),give,i=>goods[i-1])}</select></label>
        <label>Receive<select id="take">${options(receiveOptions,take,i=>goods[i-1]||'Nothing')}</select></label>`
    }
    hint='Hand off one crate to '+names[1-p]+'.'
    label='Transfer cargo'
  } else {
    hint='Stay at '+sites[here]+'. Pass this turn to '+names[1-p]+'.'
    label='Wait one turn'
  }
  el.innerHTML=`<div class="modes">${['Route','Reserve','Swap','Wait'].map(m=>button(m,m,`aria-pressed="${mode===m}"`)).join('')}</div>
    <div class="form">${form}</div><p role="status">${blocked||hint}</p>
    ${button('send',label+icon('arrow'),'class="primary" '+(blocked?'disabled':''))}`
}

async function restore(raw){
  const next=campaign(raw)
  const result=await run({restore:raw})
  records=result.records.map(r=>r.record)
  frames=result.records[next.active].frames
  save=next
  review=null
  render()
  persist()
}
function boot(){
  task(async()=>{
    let raw
    try {
      raw=previous=localStorage.getItem(STORE)
      if(raw!==null) return await restore(raw)
    } catch(err){
      protectedSave=true
      error('Saved campaign unavailable. '+err.message+' Playing a temporary game. Export it before leaving.')
    }
    frames=(await run({level:0,log:[]})).frames
    render()
    persist()
  })
}
function play(log,i=level()){
  task(async()=>{
    const result=await run({level:i,log})
    frames=result.frames
    review=null
    save.active=i
    save.runs[i]=log
    const b=board()
    if(b.won&&b.points>(records[i]?.points||0)){
      save.best[i]=log
      records[i]=b
    }
    persist()
    render()
  })
}
function replay(name,i,log){
  task(async()=>{
    const result=await run({level:i,log})
    review={level:i,name,log,frames:result.frames,at:0}
    render()
    $('#transport').scrollIntoView({block:'nearest'})
  })
}
function modal(title,html){
  $('#modal').innerHTML=`<div class="bar"><h2 id="modal-title">${title}</h2>${button('close',icon('close'),'aria-label="Close"')}</div>${html}`
  dialog.showModal()
}
let proceed
function confirmAction(title,description,callback){
  proceed=callback
  modal(title,`<p>${description}</p><div class="tools">${button('close','Cancel')}${button('confirm','Confirm','class="primary"')}</div>`)
}
function download(data,name){
  const link=document.createElement('a')
  const url=URL.createObjectURL(new Blob([data],{type:'application/json'}))
  link.href=url
  link.download='orbit-'+name+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function guide(){
  modal('How to play',`
    <h3>Stock Halo in 12 turns</h3>
    <p>Take turns as Nova and Echo. Send the crates shown at the top to Halo Station. Each hold fits three crates. Each order costs one turn.</p>
    <ol><li><b>Route.</b> On First Light, select Verdant on the map. Fly there and pick up two food. Pass the controls to Echo.</li>
    <li><b>Load.</b> Choose Cinder and collect one more fuel without leaving. Nova now has a full hold.</li>
    <li><b>Dock.</b> Send Nova to Halo for 300 points. All cargo leaves the ship, including surplus. Only one ship can dock per pair of turns.</li></ol>
    <p><b>Reserve</b> a later window and dock then for 40 bonus points. <b>Swap</b> a crate when both ships meet. <b>Wait</b> to skip a turn. Finish early for 15 points per unused turn.</p>
    <p>Undo a mistake in the flight log. Open any log entry for its receipt. In replay, choose Play from here to take the next seat.</p>
    ${button('close','Back to dispatch','class="primary"')}${!review?button('sample','Watch a 12-turn example'):''}`)
}
function campaignMenu(){
  modal('Campaign',`
    <h3>Turn exchange</h3>
    <p>Start on the same mission or share a campaign backup first. Export after each move. Your partner imports exactly the next turn and replies with theirs.</p>
    <div class="tools">${button('packet','Export turn',save.runs[save.active].length?'':'disabled')}${button('import','Import turn')}</div>
    <h3>All missions</h3>
    <p>Back up all three games and personal records. Importing a campaign replaces them after confirmation. Files must be 8 KiB or smaller.</p>
    <div class="tools">${button('backup','Export campaign')}${button('load','Import campaign')}</div>
    ${protectedSave?'<p>This game is temporary. Export it first. Replace local copy to enable saving.</p>'+button('replace','Replace local copy'):''}
    <input type="file" id="file" accept=".json,application/json" hidden>`)
}
async function readFile(file,type){
  if(!file)return
  dialog.close()
  try{
    if(file.size>limit)throw Error('File exceeds 8 KiB.')
    const raw=await file.text()
    if(type==='import')play(receive(raw,save.active,save.runs[save.active]),save.active)
    else {
      campaign(raw)
      confirmAction('Import campaign?','Replace all three runs and records with the selected backup?',()=>task(()=>restore(raw)))
    }
  }catch(err){error(err.message)}
}
document.addEventListener('change',event=>{
  const el=event.target
  const i=Number(el.value)
  if(el.id==='file')return readFile(el.files[0],el.dataset.type)
  if(el.type==='range'){
    review.at=i
    render()
    $('#transport input').focus({preventScroll:true})
    return
  }
  if(el.id==='destination')setDest(i)
  if(el.id==='slot')slot=i
  if(el.id==='give')give=i
  if(el.id==='take')take=i
  plan()
  $('#'+el.id)?.focus({preventScroll:true})
})
document.addEventListener('click',event=>{
  const el=event.target.closest('[data-do]')
  if(!el||busy)return
  const action=el.dataset.do
  const i=Number(action.match(/\d+$/)?.[0])
  if(action==='guide')return guide()
  if(action==='campaign')return campaignMenu()
  if(action==='backup')return download(JSON.stringify(save),'campaign')
  if(action==='packet')return download(packet(save.active,save.runs[save.active]),'turn-'+save.runs[save.active].length)
  if(action==='import'||action==='load'){
    $('#file').dataset.type=action
    return $('#file').click()
  }
  if(dialog.open)dialog.close()
  if(action==='close')return
  if(action==='confirm')return proceed()
  if(action==='replace')return confirmAction('Replace local copy?','This permanently replaces the previous local campaign.',()=>{
    try{previous=localStorage.getItem(STORE);protectedSave=false;persist()}catch{error('Browser storage unavailable. Export a backup.')}
  })
  const b=board(), p=b.turns%2
  if(action==='levels')return modal('Choose mission',missions.map(([name,brief],j)=>`
    <div class="mission">${button('level'+j,`<b>${pad(j+1)} · ${name}</b><p>${brief}</p>${save.runs[j].length}/12 turns used · Best ${records[j]?.points??'—'}`)}
    ${records[j]?button('best'+j,'Replay best'):''}</div>`).join(''))
  if(action.startsWith('level'))return play(save.runs[i],i)
  if(action.startsWith('best'))return replay('Best run',i,save.best[i])
  if(action.startsWith('receipt')){
    const {receipt,board:at}=timeline()[i]
    modal('Receipt · '+pad(i),`<h3>${i?describe(moves()[i-1]):'Mission start'}</h3>
      <p>${at.points} points · ${at.delivered.join(' / ')} ice, fuel, food delivered</p><dl id="details"></dl>`)
    for(const [key,value] of Object.entries(receipt)){
      const dt=document.createElement('dt'),dd=document.createElement('dd')
      dt.textContent=key
      dd.textContent=value
      $('#details').append(dt,dd)
    }
    return
  }
  if(action==='sample')return replay('Example',0,finale)
  if(action==='replay')return replay('Your run',level(),moves())
  if(action==='resume')return confirmAction('Play from here?','Replace the current '+missions[level()][0]+' run with this replay up to turn '+review.at+'? Your best record stays.',()=>play(moves().slice(0,review.at)))
  if(action==='exit'||action==='prev'||action==='next'){
    if(action==='exit')review=null
    else review.at+=action==='prev'?-1:1
    render()
    const focus=$('[data-do='+action+']:not(:disabled)')||$('#transport input')||$('#status')
    return focus.focus({preventScroll:true})
  }
  if(action==='reset')return confirmAction('Restart mission?','Clear this run and keep your best score?',()=>play([]))
  if(action==='undo')return play(moves().slice(0,-1))
  if(action==='send'){
    const order={
      Route:[b.site[p]===dest?1:0,dest,amount],
      Reserve:[2,slot,0], Swap:[3,give,take], Wait:[4,0,0]
    }[mode]
    return play([...moves(),turn(b.turns,order)])
  }
  if(action.startsWith('slot')){mode='Reserve';slot=i}
  else if(action.startsWith('port'))setDest(i)
  else if(action.startsWith('qty'))amount=i
  else mode=action
  plan()
  $('[data-do='+action+']')?.focus({preventScroll:true})
})
boot()
