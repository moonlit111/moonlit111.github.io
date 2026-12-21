import assert from 'node:assert/strict'
import {city} from '../src/model.js'
import {actorBase} from '../src/actors.js'
import {castleRooms,castlePath,castleRoute,destinations,inHall,pickId} from '../src/castleMap.js'
import {castleView} from '../src/castleNav.js'
import {entrance,entranceDuration,performancePhase} from '../src/grand.js'
import {score,setPiece} from '../src/keyboard.js'
import {maxLights} from '../src/illumination.js'

const hall=city(2,'hall')
const poses=(time,recital)=>hall.actors.update(time,{hour:18,recital},[0,0,0,0]).slice()
const idle=poses(1)
assert.equal(hall.mesh.length%21,0)
assert(hall.mesh.every(Number.isFinite))
assert(hall.lights.length<=maxLights)
assert(hall.lights.every(l=>l.position.every(Number.isFinite)))
assert.deepEqual(destinations.filter(id=>!inHall(id)),['office'])
const ids=new Set()
for(let i=6;i<hall.mesh.length;i+=21){
  const m=hall.mesh[i]
  const code=m>=actorBase?idle[(m-actorBase)*16+12]:Math.floor(m/100)
  assert(Number.isInteger(code)&&code>=0&&code<100)
  ids.add(code)
}
for(const id of destinations){
  assert.equal(castleRoute(castlePath(id).slice(1)).id,id)
  const {focus,zoom}=castleView(id,1240,816,1)
  assert(focus.every(Number.isFinite)&&zoom>0)
  if(!inHall(id))continue
  assert(ids.has(pickId(id)),id+' missing from the common mesh')
  for(const [,target] of castleRooms[id].actions){
    if(inHall(target))assert(ids.has(pickId(target)))
  }
}
// Direct links to the wings must start with exactly the same architecture
// and animation joints, even before any navigation from the landing page.
for(const id of ['library','observatory','alchemy']){
  const scene=city(2,id)
  assert.deepEqual(scene.mesh,hall.mesh)
  assert.deepEqual(scene.actors.update(1,{hour:18},[0,0,0,0]),idle)
}
const office=city(2,'office')
assert(office.mesh.length<hall.mesh.length*.25)
assert(office.actors.update(0,{hour:10},[0,0,0,0]).every(Number.isFinite))

// Isolate key levers and pedal from the moving inhabitants of the hall.
const instrument=[]
for(let i=0;i<idle.length;i+=16)if(idle[i+12]===6)instrument.push(i)
assert.equal(instrument.length,89)
const moved=t=>{
  const data=poses(12,t)
  assert(data.every(Number.isFinite))
  return instrument.filter(i=>data[i+6]!==idle[i+6])
}
setPiece(score([{key:60,start:0,up:.3,end:.9,velocity:.8}]))
for(const t of [undefined,-entranceDuration,-4.9,-1,-.06])assert.deepEqual(moved(t),[])
assert.deepEqual(moved(.16),[instrument[60-21],instrument.at(-1)])
assert.deepEqual(moved(.64),[instrument.at(-1)])
assert.deepEqual(moved(1.6),[])
const arrive=t=>entrance(t-entranceDuration)
assert(arrive(3).z>arrive(1).z && arrive(3).y>arrive(1).y)
assert.equal(arrive(4.9).bow,1)
assert.equal(arrive(4.9).sit,0)
assert.equal(arrive(6).bow,0)
assert.equal(entrance(0).sit,1)
assert.equal(entrance(0).ready,1)
assert.equal(performancePhase(0,3),'正在演奏')
console.log('Passed: single hall, nine shared views, office, lighting, picking, stage entrance, bow, key levers and pedal.')
