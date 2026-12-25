import assert from 'node:assert/strict'
import {city} from '../src/model.js'
import {score,setPiece} from '../src/keyboard.js'
import {actorBase} from '../src/actors.js'
import {castleScale,pickId} from '../src/castleMap.js'
import {readFileSync} from 'node:fs'
import {listen} from '../src/audience.js'

const {mesh,actors}=city(2,'hall')
const people=actors.speakers.filter(p=>p.zone==='balcony').slice(0,11)
const motion=JSON.parse(readFileSync(new URL('../assets/grand-escape/motion.json',import.meta.url)))
setPiece({...score([],false,false),motion,duration:170,cue:{change:0,first:true}})
function sample(recital,time=3){
  const m=actors.update(time,{hour:18,recital},[0,0,0,0])
  assert(m.every(Number.isFinite))
  return people.map(({head})=>{
    const i=(head-actorBase)*16
    return [m[i+3]/castleScale,m[i+7]/castleScale,m[i+11]/castleScale-3.25]
  })
}
const settled=sample(0)
assert.equal(settled.length,11)
assert(settled.every(([x,y,z])=>Math.abs(x)<5&&y>3&&y<5.4&&z>2&&z<6))
assert(sample(-19).every(([,y])=>y>9))
const descent=sample(-12),ascent=sample(-5)

// Read the carpet and the red stage treads from the tops of the actual
// boxes. Test in the joint's frame to include the rotation of each flight.
const data=actors.data
const treads=[]
for(let i=0;i+25*7<mesh.length;i+=21){
  const j=(mesh[i+6]-actorBase)*16
  if(j<0||mesh[i+1]!==mesh[i+8]||mesh[i+6]!==mesh[i+25*7+6])continue
  const x=mesh[i],z=mesh[i+2],w=mesh[i+7]-x,d=mesh[i+6*7+2]-z
  const h=mesh[i+24*7+1]-mesh[i+1]
  const down=data[j+12]===pickId('stairs')
  if(down?Math.abs(w-2.62)>.001||Math.abs(h-.038)>.001:
    Math.abs(d-2.04)>.001||Math.abs(h-.06)>.001)continue
  treads.push({j,x,z,w,d,top:mesh[i+24*7+1],down})
}
assert.equal(treads.filter(s=>s.down).length,60)
assert.equal(treads.filter(s=>!s.down).length,38)
function underFoot(boot){
  for(const s of treads){
    const {j,x,z,w,d}=s
    const dx=data[boot+3]-data[j+3],dz=data[boot+11]-data[j+11]
    const u=(dx*data[j]+dz*data[j+8])/castleScale**2
    const v=(dx*data[j+2]+dz*data[j+10])/castleScale**2
    if(u>=x&&u<=x+w&&v>=z&&v<=z+d)return s
  }
}

const players=people.map(({id,head})=>{
  const base=(head-actorBase-2)*16
  // The two boots are the last joints tagged with this speaker's pick ID.
  let last=base
  while(data[last+16+12]===id)last+=16
  return {id,base,boots:[last-3*16,last],down:new Set(),up:new Set()}
})
for(let frame=-1200;frame<=0;frame++){
  const t=frame/60
  sample(t,t+20)
  for(const p of players){
    const {base:j,id}=p
    const x=data[j+3],z=data[j+11],y=data[j+7]/castleScale
    const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz)
    if(d>.0001){
      const alignment=-(dx*data[j+2]+dz*data[j+10])/(d*Math.hypot(data[j+2],data[j+10]))
      assert(alignment>.98,'Walking backwards or sideways #'+id+' at '+t)
      assert(d<.1*castleScale,'Jump in path #'+id+' at '+t)
    }
    p.x=x;p.z=z
    let planted=false
    for(const boot of p.boots){
      const sole=(data[boot+7]-.205*data[boot+5])/castleScale
      const tread=underFoot(boot)
      if(!tread){
        if(sole<.04)planted=true
        continue
      }
      const gap=sole-(data[tread.j+7]/castleScale+tread.top)
      assert(gap>-.002,'Boot below tread #'+id+' at '+t)
      if(Math.abs(gap)<.002){
        planted=true
        ;(tread.down?p.down:p.up).add(tread)
      }
    }
    if(y>.04&&y<8.6)assert(planted,'Both feet off the stairs #'+id+' at '+t)
  }
}
for(const p of players){
  assert.equal(p.down.size,30)
  assert.equal(p.up.size,10)
}
assert.deepEqual(sample(-5,55),ascent)
assert.deepEqual(sample(-12,120),descent)
assert.deepEqual(sample(0),settled)
console.log('11 players face their path, plant on all 30 + 10 steps and seek deterministically')
const listeners=actors.speakers.filter(p=>p.zone==='hall')
function heights(recital){
  const m=actors.update(3,{hour:18,recital},[0,0,0,0])
  return listeners.map(p=>m[(p.head-actorBase)*16+7]/castleScale)
}
const before=heights(118)
assert.equal(before.length,16)
assert(heights(121).every((h,i)=>h>before[i]+.23))
assert.deepEqual(heights(118),before)
function gap(recital){
  const hands=[[0,0,0],[0,0,0]]
  listen({recital},6,-5,0,{rise:0,lean:0,nod:0},hands)
  return Math.hypot(...hands[0].map((v,i)=>v-hands[1][i]))
}
assert.equal(motion.claps.length,76)
for(const beat of motion.claps){
  assert(gap(beat)<.2)
  assert(gap(beat+.17)>.7)
}
console.log('16 listeners rise, 76 recorded contacts and releases verified')
