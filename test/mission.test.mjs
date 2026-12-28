import test from 'node:test'
import assert from 'node:assert/strict'
import {createEngine,replay} from '../src/engine.mjs'
import {finale,wait,turn} from '../src/model.mjs'
test('handoff, contested claim, undo and last-seat launch',async()=>{
 const game=await createEngine(0)
 const frames=[game.initial]
 for(const [i,cmd] of finale.entries()){
  if(i===3){
   await assert.rejects(game.play(turn(i,[2,2,0])),/claimed/)
   assert.deepEqual(await game.read(),frames.at(-1).board)
  }
  const frame=await game.play(cmd)
  assert.equal(frame.receipt.status,'success')
  assert.match(frame.receipt.transactionHash,/^0x[0-9a-f]{64}$/i)
  assert.equal(frame.board.points,[0,0,0,0,240,240,240,480,480,480,480,680][i])
  frames.push(frame)
 }
 assert.deepEqual(frames[2].board.cargo,[[0,2,0],[1,0,0]])
 assert.deepEqual(frames.at(-1).board.delivered,[2,2,2])
 assert.equal(frames.at(-1).board.won,true)
 const loss=await replay(0,[...finale.slice(0,11),turn(11,wait)])
 assert.equal(loss.at(-1).board.won,false)
 const again=await replay(0,finale)
 assert.deepEqual(again.map(f=>f.board),frames.map(f=>f.board))
})
