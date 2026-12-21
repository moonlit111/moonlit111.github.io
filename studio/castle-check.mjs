import assert from 'node:assert/strict'
import {city} from '../src/model.js'
import {actorBase} from '../src/actors.js'
import {speakerBase} from '../src/residents.js'
import {castleScale,castleRooms,castlePath,castleRoute,destinations,floors,inHall,inTower,pickId,roofHeight,cutaway} from '../src/castleMap.js'
import {castleView} from '../src/castleNav.js'
import {entrance,entranceDuration,partnerDuration,performancePhase,prelude,stageCenter} from '../src/grand.js'
import {keyboard,score,setPiece} from '../src/keyboard.js'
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

// The whole instrument stays clickable, including its exposed action.
const instrument=[]
for(let i=0;i<idle.length;i+=16)if(idle[i+12]===6)instrument.push(i)
const remaining=instrument.slice()
const row=count=>remaining.splice(0,count)
const keys=row(88),[pedal]=row(1),hammers=row(88),wires=row(88)
const dampers=row(68),cover=remaining
assert.equal(cover.length,2)
const moved=(t,insidePiano=false)=>{
  const data=hall.actors.update(12,{hour:18,recital:t,insidePiano})
  assert(data.every(Number.isFinite))
  return instrument.filter(i=>data.subarray(i,i+12).some((v,k)=>v!==idle[i+k]))
}
const sustained=score([{key:60,start:0,up:.3,end:.9,velocity:.8}])
setPiece(sustained)
for(const t of [undefined,-entranceDuration,-4.9,-1,-.06])assert.deepEqual(moved(t),[])
assert.deepEqual(moved(undefined,true),cover)
const middle=60-21
assert.deepEqual(moved(.16),[keys[middle],pedal,hammers[middle],wires[middle],...dampers])
assert.deepEqual(moved(.64),[pedal,wires[middle],...dampers])
assert.deepEqual(moved(1.6),[])
// A repeated note starts a new wave with the new velocity. The same
// score position must yield the same bend regardless of wall time.
setPiece(score([.25,.75].map((velocity,i)=>({key:60,start:i*.25,up:i*.25+.2,end:i*.25+.2,velocity}))))
const amplitude=(time,t)=>poses(time,t)[wires[middle]+5]
const soft=amplitude(1,.03),loud=amplitude(2,.28)
assert(soft>0 && Math.abs(loud/soft-3)<.001)
assert.equal(amplitude(6,.03),soft)

// Measure each felt crown on the mesh against its corresponding wire plane.
const crowns=new Map(hammers.map(j=>[j,[]]))
for(let k=0;k<hall.mesh.length;k+=7){
  const joint=(hall.mesh[k+6]-actorBase)*16
  crowns.get(joint)?.push(hall.mesh.subarray(k,k+3))
}
// One stroke per key. Only its own hammer, course and (below the top
// register) damper may move. Check rebound, release and a backward seek.
setPiece(score(keyboard.map(({key},i)=>({key,start:i,up:i+.3,end:i+.3,velocity:.8}))))
for(const [i,key] of keys.entries()){
  const active=[key,hammers[i],wires[i]]
  if(dampers[i])active.push(dampers[i])
  assert.deepEqual(moved(i+.03),active)
  const hit=poses(5,i+.01),held=poses(18,i+.17)
  const h=hammers[i]
  assert(hit[h+6]>held[h+6] && held[h+6]>0)
  const highest=Math.max(...crowns.get(h).map(([x,y,z])=>hit[h+4]*x+hit[h+5]*y+hit[h+6]*z+hit[h+7]))
  assert(Math.abs(highest-hit[wires[i]+7])<.00001,'hammer contact for '+keyboard[i].key)
  assert.equal(hit[key+6],held[key+6])
  assert.deepEqual(moved(i+.45),[])
  assert.deepEqual(moved(i+.03,true),[...active,...cover])
}
setPiece(sustained)
const arrive=t=>entrance(t-entranceDuration)
assert(arrive(3).z>arrive(1).z && arrive(3).y>arrive(1).y)
assert.equal(arrive(4.9).bow,1)
assert.equal(arrive(4.9).sit,0)
assert.equal(arrive(6).bow,0)
assert.equal(entrance(0).sit,1)
assert.equal(entrance(0).ready,1)
assert.equal(performancePhase(0,3),'正在演奏')
assert.equal(prelude(true).duration,entranceDuration+partnerDuration)
assert.equal(prelude(true,false).duration,partnerDuration)
assert.equal(prelude(false,true).leave,true)
assert.equal(prelude(true,true).duration,0)
const cast=hall.actors.speakers
const head=p=>(p.head-actorBase)*16
const visible=(data,p)=>Math.hypot(...data.subarray(head(p),head(p)+3))>.01
const balcony=cast.filter(p=>p.zone==='balcony')
const tables=cast.filter(p=>p.zone==='hall')
const visitors=cast.filter(p=>!['hall','balcony','stage'].includes(p.zone))
const players=cast.filter(p=>p.zone==='stage')
assert.equal(players.length,2)
assert.equal(tables.length,16)
assert.equal(balcony.length,visitors.length+tower.actors.speakers.length)
const roll=(people)=>people.map(p=>(p.origin??p.zone)+'/'+p.role).sort()
assert.deepEqual(roll(balcony),roll([...visitors,...tower.actors.speakers]))
assert(balcony.every(p=>!visible(idle,p)))
assert(players.every(p=>!visible(idle,p)))
const first=poses(1,.1)
assert(visible(first,players[0])&&!visible(first,players[1]))
assert(visitors.every(p=>!visible(first,p)))
const away=tower.actors.update(1,{hour:18,recital:.1})
assert(tower.actors.speakers.every(p=>!visible(away,p)))
for(const p of [...tables,...balcony]){
  assert(visible(first,p))
  const j=head(p)
  const dx=stageCenter[0]-first[j+3]/castleScale
  const dz=stageCenter[1]-first[j+11]/castleScale+3.25
  const alignment=-(dx*first[j+2]+dz*first[j+10])/(Math.hypot(dx,dz)*Math.hypot(first[j+2],first[j+10]))
  assert(alignment>.95,p.zone+' '+p.id+' looking away '+alignment)
}
const ended=poses(2,2)
assert(visitors.every(p=>visible(ended,p)))
assert(balcony.every(p=>!visible(ended,p)))
const chord=[27,48,66,88]
setPiece(score(chord.map(key=>({key,start:0,up:.45,end:.9,velocity:.8}))))
assert.equal(performancePhase(.1,2),'四手联弹')
const wave=poses(1,-partnerDuration+.45)
assert(visible(wave,players[0])&&!visible(wave,players[1]))
const seated=poses(2,.1)
assert(players.every(p=>visible(seated,p)))
assert(seated[head(players[0])+11]<first[head(players[0])+11]-.6)
// Measure fingertip-to-key contact in the lever's local frame, including
// the height of the platform and the different black and white pivots.
for(const [i,key] of chord.entries()){
  const lever=instrument[key-21]
  const tip=head(players[i>>1])+(i%2?5:9)*16
  const delta=[0,4,8].map(k=>seated[tip+k+3]-seated[tip+k+1]-seated[lever+k+3])
  const local=axis=>delta.reduce((sum,d,j)=>sum+d*seated[lever+j*4+axis],0)/castleScale**2
  const sharp=keyboard[key-21].black
  assert(Math.abs(local(0))<.021&&local(2)<0&&local(2)>(sharp?-.4:-.72))
  const gap=local(1)-(sharp?.128:.129)
  assert(gap>=0&&gap<.006,'key '+key+' gap '+gap)
}
for(const scene of ['solo','duet','exit','audience'])checkClearance(hall,scene)
checkClearance(tower,'audience')
checkClearance(hall)
checkClearance(tower)
console.log('Passed: hall, upper gallery, rooftop, office, lighting, character and prop picking, solo, duet, exit, audience, 88 keys and hammers, strings, dampers and pedal.')
