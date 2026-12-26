import assert from 'node:assert/strict'
import {actorBase,pickBase,fittingSpot} from '../src/actors.js'
import {city,castMesh,castCapacity} from '../src/model.js'
import {dimensions} from '../src/rooms.js'
import {islands} from '../src/islands.js'
import {readOutfit} from '../src/visitor.js'
import {daylight} from '../src/clock.js'
import {camera} from '../src/render.js'
import {layers,uploadScene,uploadCast} from '../src/sceneCache.js'
import {chunks,visible,packVertices} from '../src/visibility.js'

const close=(a,b)=>Math.abs(a-b)<.00001
const sky=daylight(1120)
const view=camera(960,640,-.236,.54,7.13,480,330,[0,7.85,25])
const weather=[0,0,0,0]
const picks=new Set(islands.map(port=>port.id))
assert.equal(picks.size,islands.length)
assert(islands.every(port=>port.id>=pickBase+11 && port.id<100))

// Test the actual float32 positions, including the poles of cylinders,
// the island tips and the smallest hinge and costume details.
function triangles(m,label){
  assert.equal(m.length%21,0)
  for(let i=0;i<m.length;i+=21){
    const a=m[i+7]-m[i],b=m[i+8]-m[i+1],c=m[i+9]-m[i+2]
    const u=m[i+14]-m[i],v=m[i+15]-m[i+1],w=m[i+16]-m[i+2]
    const area=(b*w-c*v)**2+(c*u-a*w)**2+(a*v-b*u)**2
    if(!(area>1e-18 && Number.isFinite(area)))assert.fail(label+' has a collapsed triangle at '+i/21)
    const surface=m[i+6]
    if(!Number.isInteger(surface)||surface!==m[i+13]||surface!==m[i+20])
      assert.fail(label+' has mixed materials at '+i/21)
    for(let k=i;k<i+21;k+=7)if(!Number.isFinite(m[k+3]+m[k+4]+m[k+5]))
      assert.fail(label+' has an invalid colour at '+k)
  }
}

function checkPorts({mesh,actors}){
  const land=new Map(islands.map(port=>[port.id,0]))
  const moving=new Map(islands.map(port=>[port.id,new Set()]))
  for(let i=6;i<mesh.length;i+=21){
    const m=mesh[i]
    if(m>=actorBase){
      const node=(m-actorBase)*16
      const id=actors.data[node+12]
      if(picks.has(id))moving.get(id).add(node)
    }else{
      const id=Math.floor(m/100)
      if(picks.has(id))land.set(id,land.get(id)+1)
    }
  }
  for(const port of islands){
    assert(land.get(port.id)>1000,port.name+' missing terrain or building')
    assert(moving.get(port.id).size>0,port.name+' missing moving parts')
  }
  // Check both ends of each chain, including the burner in the basket
  // frame, over several revolutions of all four mechanisms.
  const rest=actors.update(0,sky,weather,view).slice()
  const [mill,tree,post,harbour]=islands
  const joints=port=>[...moving.get(port.id)].sort((a,b)=>a-b)
  const [rotor]=joints(mill),[swing]=joints(tree),[balloon,burner]=joints(post),[lens,boat]=joints(harbour)
  for(let t=.13;t<28;t+=.13){
    const data=actors.update(t,sky,weather,view)
    for(const j of [rotor,swing,lens]){
      for(const k of [3,7,11])assert.equal(data[j+k],rest[j+k],'Moving pivot drift')
    }
    assert(close(data[rotor+11],mill.z-3.588))
    assert(data[swing+7]-4.505*data[swing+5]>tree.y+.404)
    assert(data[balloon+7]>post.y+.316)
    assert(data[burner+7]>data[balloon+7]+3.48)
    assert(data[boat+11]+1<harbour.z-6.8)
    assert(Math.hypot(data[boat+3]-harbour.x,data[boat+7]-harbour.y)<1)
  }
  for(const nodes of moving.values())for(const j of nodes){
    assert(actors.data.subarray(j,j+12).some((v,i)=>!close(v,rest[j+i])),'Stationary island prop')
  }
  const posing={...sky,fitting:true}
  actors.update(11,posing,[1,1,.3,0],view)
  for(const person of actors.people.slice(0,2)){
    const root=(person.root-actorBase)*16
    assert(close(actors.data[root+11],fittingSpot))
    assert.equal(actors.data[(person.umbrella-actorBase)*16],0)
  }
}

function checkSteps({mesh,actors}){
  const soles=new Map()
  for(const i of [4,5,6,7])for(const {shin} of actors.people[i].limbs)soles.set(shin,[])
  for(let i=0;i<mesh.length;i+=7){
    const points=soles.get(mesh[i+6])
    if(points&&mesh[i+1]<-.15)points.push(mesh.subarray(i,i+3))
  }
  for(let t=0;t<30;t+=.086){
    const data=actors.update(t,sky,weather,view)
    for(const [node,points] of soles){
      const n=(node-actorBase)*16,owner=data[n+12]-pickBase
      assert(points.length)
      for(const [x,y,z] of points){
        const row=i=>data[n+i]*x+data[n+i+1]*y+data[n+i+2]*z+data[n+i+3]
        const h=row(4),depth=row(8)
        const tread=depth>=33.3?3.22:Math.max(.04,.16*(1+Math.floor((depth-25.805)/.38)))
        const floor=owner<6?tread:actors.walkers[owner].skate?.16:.57
        if(h<floor-.012)assert.fail('Student '+owner+' penetrates the floor at '+t+' by '+(floor-h)+' at '+[x,y,z])
      }
    }
  }
}

function checkPacking({mesh,lid}){
  const {vertices,mapping}=packVertices(mesh.slice(),lid)
  assert(vertices.length<mesh.length*.8,'Vertex reuse regressed')
  const first=mapping[lid.start/7],end=first+(lid.end-lid.start)/7
  const source=new Uint32Array(mesh.buffer,mesh.byteOffset,mesh.length)
  const packed=new Uint32Array(vertices.buffer,vertices.byteOffset,vertices.length)
  for(let i=0;i<mapping.length;i++){
    const j=mapping[i]
    if(i*7>=lid.start&&i*7<lid.end)assert.equal(j,first+i-lid.start/7)
    else if(j>=first&&j<end)assert.fail('A fixed triangle uses a movable roof vertex')
    for(let k=0;k<7;k++)if(source[i*7+k]!==packed[j*7+k])assert.fail('Packed vertex changed at '+i)
  }
  console.log('Outdoor vertices',mesh.length/7,'packed',vertices.length/7)
}

// On a hinged opening the depth of a vertex stays fixed. A neighbouring
// spire must clear its circular path at every angle, including the overshoot.
function checkHatch({mesh,lid}){
  const [x,y]=lid.pivot
  const polar=(m,i)=>[Math.hypot(m[i]-x,m[i+1]-y),Math.atan2(m[i+1]-y,m[i]-x),m[i+2]]
  const arcs=[]
  for(let i=0;i<lid.rest.length;i+=7)arcs.push(polar(lid.rest,i))
  for(let i=0;i<mesh.length;i+=7){
    if(mesh[i+6]>=actorBase||i>=lid.start&&i<lid.end)continue
    if(mesh[i+1]<y-.55||mesh[i]>x-.61||mesh[i]<x-14)continue
    const [r,a,z]=polar(mesh,i)
    for(const [radius,angle,depth] of arcs){
      if(Math.abs(depth-z)>.22 || Math.abs(radius-r)>.22)continue
      const turn=a-angle
      assert(turn<0||turn>1.91,'A neighbouring tower is in the path of the opening spire')
    }
  }
}

// Exercise the same element and vertex buffer layout used by WebGL,
// including a change from the smallest costume to the largest one.
function checkUpload({mesh,lid,actors}){
  const buffers=[],submitted=[]
  const gl={
    ARRAY_BUFFER:0,ELEMENT_ARRAY_BUFFER:1,
    bufferData(target,n){buffers[target]=new Uint8Array(n)},
    bufferSubData(target,offset,data){
      buffers[target].set(new Uint8Array(data.buffer,data.byteOffset,data.byteLength),offset)
    },
    drawElements(mode,n,type,offset){submitted.push([offset/4,n])}
  }
  const scene=uploadScene(gl,mesh,lid)
  const next=castMesh(3,{robe:3,hat:2})
  const {firstJoint,castOffset,rideOffset,roofOffset}=scene
  const vertices=new Float32Array(buffers[0].buffer),indices=new Uint32Array(buffers[1].buffer)
  assert(lid.rest.every((x,i)=>x===vertices[roofOffset/4+i]))
  const before=indices.slice(firstJoint+castCapacity)
  uploadCast(gl,scene,next.slice())
  assert(before.every((v,i)=>v===indices[firstJoint+castCapacity+i]),'Mirror or depth data overwritten')
  for(let i=0;i<next.length;i+=7){
    const j=indices[firstJoint+i/7]
    assert(j>=castOffset&&j<rideOffset)
    for(let k=0;k<7;k++)if(next[i+k]!==vertices[j*7+k])assert.fail('Bad wardrobe upload')
  }
  const pose=actors.update(1,sky,weather,view)
  const near=camera(960,640,.1,.49,54,480,320,[0,2,13])
  scene.opaque(near)
  scene.moving(near)
  scene.animated(near,pose)
  const drawn=submitted.reduce((n,[offset,count])=>{
    assert(offset+count<=firstJoint+next.length/7)
    return n+count
  },0)
  assert(drawn>0&&drawn<firstJoint*.6,'Off-camera triangles submitted in close-up')
}

// Compare the full cast with the fast update and make sure clothing
// choices never change the joint layout, the poses or any static vertices.
for(let season=0;season<4;season++){
  let largest=0
  for(let trim=0;trim<4;trim++){
    const outfit={trim,hat:2,robe:3}
    const scene=city(season,null,null,outfit)
    const {mesh,actors}=scene
    triangles(mesh,'Season '+season+', trim '+trim)
    const {indices,firstJoint}=layers(mesh)
    assert.equal(indices[firstJoint],firstJoint,'Outdoor actors must be emitted last')
    const cast=castMesh(season,outfit)
    assert.equal(mesh.length,firstJoint*7+cast.length)
    assert(cast.every((v,i)=>v===mesh[firstJoint*7+i]))
    largest=Math.max(largest,mesh.length/21)
    if(trim===1){
      checkPorts(scene)
      checkSteps(scene)
      if(season===2){checkPacking(scene);checkHatch(scene)}
      if(season===3)checkUpload(scene)
    }
    for(let hat=0;hat<4;hat++)for(let robe=0;robe<4;robe++){
      const next=castMesh(season,{hat,robe})
      triangles(next,'Outfit '+trim+' '+hat+' '+robe)
      assert(next.length<=castCapacity*7 && firstJoint*7+next.length<=mesh.buffer.byteLength/4)
      if(season===2){
        const full=city(season,null,null,{trim,hat,robe})
        assert.equal(full.mesh.length,firstJoint*7+next.length)
        assert.deepEqual(full.actors.update(1,sky,weather,view),actors.update(1,sky,weather,view))
        assert(Buffer.from(mesh.buffer,0,firstJoint*28).equals(Buffer.from(full.mesh.buffer,0,firstJoint*28)),
          'Clothing changed the scenery')
        assert(Buffer.from(next.buffer,0,next.byteLength).equals(Buffer.from(full.mesh.buffer,firstJoint*28,next.byteLength)),
          'Fast update and complete mesh differ')
      }
      const pose=actors.update(1,sky,weather,view)
      const joints=new Set()
      for(const batch of chunks(next)){
        assert(batch.joint>=0 && batch.joint<pose.length)
        joints.add(batch.joint)
        if(visible(batch,view,pose))assert(visible(batch,null,pose))
      }
      for(const person of actors.people)for(const node of [person.head,person.body])
        assert(joints.has((node-actorBase)*16))
    }
  }
  console.log('Season',season,'peak triangles',largest)
}
for(const id of [...Object.keys(dimensions),'hall','tower','office'])triangles(city(2,id).mesh,id)
for(const t of [2.24,3.15,5.7,7.93])triangles(city(0,null,{t,lift:Math.min(1,(t-2.22)/1.62)}).mesh,'Flight')

// Invalid, partial and denied browser storage must not break the first visit.
const storage=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
try{
  const saved=value=>Object.defineProperty(globalThis,'localStorage',{configurable:true,value})
  saved({getItem:()=>'{"trim":3,"hat":-2,"robe":1.5}'})
  assert.deepEqual(readOutfit(),{trim:3,hat:0,robe:0})
  saved({getItem:()=>'{broken'})
  assert.deepEqual(readOutfit(),{trim:1,hat:0,robe:0})
  saved({getItem(){throw Error('denied')}})
  assert.deepEqual(readOutfit(),{trim:1,hat:0,robe:0})
}finally{
  if(storage)Object.defineProperty(globalThis,'localStorage',storage)
  else delete globalThis.localStorage
}
console.log('Passed: islands, 64 outfit combinations, steps, skates, mesh areas, indexed uploads, culling and preferences.')
