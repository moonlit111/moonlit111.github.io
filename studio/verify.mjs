// Run with node studio/verify.mjs (Node.js 22.7+)
import assert from 'node:assert/strict'
import {city} from '../src/model.js'
import {dimensions} from '../src/rooms.js'
import {projects} from '../src/pages.js'
import {daylight} from '../src/clock.js'
import {moveLid} from '../src/flight.js'
import {materialTile} from '../src/textures.js'

for(let minute=0;minute<1440;minute++){
  const {day,night,dusk,lamps}=daylight(minute)
  assert(Math.abs(day+night+dusk-1)<1e-6)
  for(const weight of [day,night,dusk,lamps])assert(weight>=0 && weight<=1)
}
assert.equal(daylight(0).night,1)
assert.equal(daylight(720).day,1)
assert.equal(daylight(720).lamps,0)
assert(daylight(0).shadow.every((v,i)=>Math.abs(v-daylight(1440).shadow[i])<1e-7))
assert.equal(materialTile().length,256*256*4)
for(let i=0;i<4;i++){
  const {mesh,smoke,homes,lid}=city(i)
  assert(mesh.every(Number.isFinite))
  assert.equal(homes.length,projects.length)
  assert(smoke.length>0 && smoke.length<=16)
  assert.deepEqual(moveLid(lid,0),mesh.slice(lid.start,lid.end))
  const open=moveLid(lid,1.795)
  assert(open.every(Number.isFinite))
  for(let j=0;j<open.length;j+=7){
    const radius=(data)=>Math.hypot(data[j]-lid.pivot[0],data[j+1]-lid.pivot[1])
    assert(Math.abs(radius(open)-radius(lid.rest))<.00001)
  }
}
assert.equal(new Set(projects.map(p=>dimensions[p.id].join(','))).size,projects.length)
for(const {id} of projects){
  const {mesh}=city(2,id)
  assert(mesh.every(Number.isFinite))
  assert(mesh.some((v,i)=>i%7===6 && v===32),'Missing resident in '+id)
}
for(const t of [2.5,3.8,5.5,7.2]){
  const {mesh}=city(0,null,{t,lift:1})
  assert(mesh.every(Number.isFinite))
  assert(mesh.length<=640000)
}
console.log('Passed: daylight, texture, seasons, plumes, hinge, residents and flight meshes.')
