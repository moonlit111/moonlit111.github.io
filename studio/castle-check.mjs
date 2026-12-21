import assert from 'node:assert/strict'
import {city} from '../src/model.js'
import {actorBase} from '../src/actors.js'
import {speakerBase} from '../src/residents.js'
import {castleRooms,castlePath,castleRoute,destinations,floors,inHall,inTower,pickId,roofHeight,cutaway} from '../src/castleMap.js'
import {castleView} from '../src/castleNav.js'
import {entrance,entranceDuration,performancePhase} from '../src/grand.js'
import {score,setPiece} from '../src/keyboard.js'
import {checkClearance} from './clearance.mjs'
import {maxLights} from '../src/illumination.js'

const hall=city(2,'hall')
const poses=(time,recital)=>hall.actors.update(time,{hour:18,recital},[0,0,0,0]).slice()
const idle=poses(1)
const tower=city(2,'tower')
function checkMesh(scene,includes){
  const {mesh,actors,lights}=scene
  assert.equal(mesh.length%21,0)
  assert(mesh.every(Number.isFinite))
  assert(lights.length<=maxLights && lights.every(l=>l.position.every(Number.isFinite)))
  const data=actors.update(1,{hour:18},[0,0,0,0])
  assert(data.every(Number.isFinite))
  const ids=new Set()
  for(let i=6;i<mesh.length;i+=21){
    const m=mesh[i]
    const code=m>=actorBase?data[(m-actorBase)*16+12]:Math.floor(m/100)
    assert(Number.isInteger(code)&&code>=0&&code<256)
    if(code>=speakerBase)assert.equal(actors.speakers[code-speakerBase]?.id,code)
    ids.add(code)
  }
  for(const person of actors.speakers){
    assert(ids.has(person.id))
    assert.equal(data[(person.head-actorBase)*16+12],person.id)
  }
  for(const id of destinations.filter(includes)){
    assert(ids.has(pickId(id)),id+' missing from the mesh')
    assert(pickId(id,castleRooms[id].actions.length)<cutaway)
  }
  return ids
}
const lower=checkMesh(hall,inHall),upper=checkMesh(tower,inTower)
assert(lower.has(pickId('hall',6)))
assert(upper.has(pickId('observatory',5)))
assert.equal(castleRooms.observatory.actions[4][1],'ride')
assert(!lower.has(pickId('observatory'))&&!upper.has(pickId('hall',6)))
assert(castleRooms.observatory.view[3]>roofHeight)
for(const id of Object.keys(castleRooms)){
  assert(floors[id])
  assert.equal(castleRoute(castlePath(id).slice(1)).id,id)
  const {focus,zoom}=castleView(id,1240,816,1)
  assert(focus.every(Number.isFinite)&&zoom>0)
}
// A direct link loads the same mesh and pose layout as a camera move.
for(const [id,shared] of [['library',hall],['observatory',tower],['alchemy',tower]]){
  const scene=city(2,id)
  assert.deepEqual(scene.mesh,shared.mesh)
  assert.deepEqual(scene.actors.update(1,{hour:18},[0,0,0,0]),shared.actors.data)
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
checkClearance(hall,true)
checkClearance(hall)
checkClearance(tower)
console.log('Passed: hall, upper gallery, rooftop, office, lighting, character and prop picking, stage entrance, bow, key levers and pedal.')
