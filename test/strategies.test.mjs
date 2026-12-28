import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createEngine,replay} from '../src/engine.mjs'
import {sequence,turn,quick,wait,dock} from '../src/model.mjs'
const heavy=sequence([[1,1,1],[1,2,1],dock,[2,2,0],[0,3,2],dock,dock])
const flare=sequence([[1,1,2],[1,2,1],[2,2,0],[2,3,0],dock,wait,[0,3,3],dock,dock])
const orbit=sequence([[1,1,2],[1,2,2],dock,[2,3,0],[0,3,3],wait,[2,5,0],dock,wait,wait,dock])
for(const [title,level,log,delivery,points] of [
 ['mixed cargo relay',0,quick,[2,2,2],715],
 ['single commodity shuttles',0,heavy,[2,2,2],715],
 ['flare double reservation',1,flare,[3,2,3],925],
 ['last orbit perfect manifests',2,orbit,[3,3,3],995]
])test(title,async()=>{
 const {board}= (await replay(level,log)).at(-1)
 assert.deepEqual(board.delivered,delivery)
 assert.deepEqual(board.cargo,[[0,0,0],[0,0,0]])
 assert.equal(board.points,points)
 assert.equal(board.won,true)
})
test('concurrent claims serialize and a read never changes cargo',async()=>{
 const game=await createEngine(0), other=await createEngine(0)
 const results=await Promise.allSettled([game.play(turn(0,[2,2,0])),game.play(turn(1,[2,2,0]))])
 assert.equal(results[0].status,'fulfilled')
 assert.match(results[1].reason.message,/claimed/)
 assert.equal((await game.read()).turns,1)
 assert.deepEqual(other.initial.board,await other.read())
 assert.equal((await other.read()).berth[2],0)
})
test('failed calls leave all board fields intact',async()=>{
 const game=await createEngine(0)
 for(const [cmd,re] of [
 [turn(0,[1,1,3]),/capacity/],[turn(0,[3,1,2]),/same port/],
 [turn(1,wait),/Wrong turn/],[turn(0,[1,2,1]),/Wrong supply/],
 [turn(0,[0,0,3]),/whole hold/],[turn(0,[0,3,255]),/capacity/]
 ]){
  await assert.rejects(game.play(cmd),re)
  assert.deepEqual(await game.read(),game.initial.board)
 }
 await game.play(turn(0,dock))
 await assert.rejects(game.play(turn(1,dock)),/claimed/)
})
test('closed and expired arrivals, defeat and clean retry',async()=>{
 const game=await createEngine(1)
 for(let i=0;i<12;i++){
  if(i===10)await assert.rejects(game.play(turn(i,dock)),/closed/)
  await game.play(turn(i,wait))
 }
 assert.equal((await game.read()).won,false)
 await assert.rejects(game.play(turn(12,dock)),/ended/)
 assert.equal((await createEngine(1)).initial.board.turns,0)
})
