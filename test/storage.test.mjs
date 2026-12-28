import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {campaign,packet,receive,quick,fresh,finale,validate} from '../src/model.mjs'
import {replay} from '../src/engine.mjs'
test('migrate real v1 fixture, replay and round trip',async()=>{
 const save=campaign(readFileSync('test/v1.json','utf8'))
 assert.deepEqual(save.runs[0],quick.slice(0,3))
 const {board}=(await replay(0,save.runs[0])).at(-1)
 assert.equal(board.points,300)
 assert.deepEqual(board.cargo,[[0,0,0],[0,2,0]])
 assert.deepEqual(campaign(JSON.stringify(save)),save)
})
test('strict one-turn imports only',()=>{
 const a=quick.slice(0,1),b=quick.slice(0,2)
 assert.deepEqual(receive(packet(0,b),0,a),b)
 for(const raw of [
  '[]',packet(0,b),packet(1,a),packet(0,[]),packet(0,[[1,1,0,3,2]]),
  packet(0,[[1,0,0,3,1.5]]),JSON.stringify({...JSON.parse(packet(0,a)),cargo:[9,9]}),'x'.repeat(8193)
 ])assert.throws(()=>receive(raw,0,[]))
 assert.throws(()=>receive(packet(0,b),0,finale.slice(0,1)),/history/)
 assert.throws(()=>validate([...finale,...a]))
 for(const raw of ['',null,'{}',JSON.stringify({...fresh(),version:3}),JSON.stringify({...fresh(),points:800})])assert.throws(()=>campaign(raw))
 assert.notEqual(fresh().runs[0],fresh().runs[0])
})
