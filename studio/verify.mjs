// Run with node studio/verify.mjs (Node.js 22.7+)
import assert from 'node:assert/strict'
import {actorBase,pickBase,route} from '../src/actors.js'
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
assert.equal(materialTile(512).length,512*512*4)
for(let i=0;i<4;i++){
  const {mesh,smoke,homes,lid,actors}=city(i)
  const materials=new Set()
  const glass=new Set(),trim=new Set()
  for(let j=6;j<mesh.length;j+=7){
    if(mesh[j]<actorBase)materials.add(mesh[j]%100)
    else assert((mesh[j]-actorBase)*16<actors.data.length)
    if(mesh[j]===42 || mesh[j]===2){
      const points=mesh[j]===42?glass:trim
      points.add([mesh[j-6],mesh[j-5],mesh[j-4]].join(','))
    }
  }
  assert.equal(glass.size,7,'Great hall glass follows the pointed arch')
  for(const point of glass)assert(trim.has(point),'Gap between the glass and the inner moulding')
  for(const id of [7,8])assert.equal(materials.has(id),i!==3,'Water outside winter only')
  for(const id of [36,37,38])assert.equal(materials.has(id),i===3,'Ice in winter only')
  const view={depth:[0,-.5,.866]}
  const pose=t=>actors.update(t,daylight(1120),[1,1,.4,0],view)
  assert.equal(actors.people.length,11)
  const root=(actors.people[0].root-actorBase)*16
  const start=pose(3)[root+11]
  actors.greet(pickBase,3)
  assert.equal(pose(4)[root+11],start)
  assert.equal(pose(4)[root+12],pickBase)
  assert.notEqual(pose(19)[root+11],start)
  for(let t=0;t<=32;t+=.45){
    assert(pose(t+21).every(Number.isFinite))
    for(const id of [6,7]){
      const r=route(id,t,i)
      assert.equal(r.skate,i===3)
      if(r.skate)assert(Math.abs(Math.abs(r.x)-19)<2 && r.z>=5 && r.z<=11)
    }
  }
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
console.log('Passed: daylight, textures, arch, seasons, ice, skeletons, greetings, plumes, hinge, residents and flight meshes.')
