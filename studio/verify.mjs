// Run with node studio/verify.mjs (Node.js 22.7+)
import assert from 'node:assert/strict'
import {actorBase,pickBase,route} from '../src/actors.js'
import {city} from '../src/model.js'
import {castleEntrance} from '../src/castleMap.js'
import {streetView} from '../src/street.js'
import {dimensions} from '../src/rooms.js'
import {projects} from '../src/pages.js'
import {daylight} from '../src/clock.js'
import {moveLid} from '../src/flight.js'
import {materialTile} from '../src/textures.js'
import {match,tournament} from '../src/gomoku.js'
import {patterns,mosaic,placement} from '../src/beads.js'
import {shopLots,projectLots,waterside,turrets,stalls} from '../src/lots.js'
import {maxLights} from '../src/illumination.js'
import {camera,reflectionScale,zoomFocus} from '../src/render.js'
import {pinGames} from '../src/pinball.js'
import {layers,mirrorRegions,sceneryIndices} from '../src/sceneCache.js'

function checkLayers(mesh,actors){
  const {indices,fixed,firstJoint}=layers(mesh)
  assert(fixed>0 && fixed<firstJoint && firstJoint<indices.length)
  assert.equal(new Set(indices).size,mesh.length/7)
  for(let i=0;i<indices.length;i+=3){
    const vertex=indices[i],m=mesh[vertex*7+6]
    assert.equal(vertex%3,0)
    assert.equal(indices[i+1],vertex+1)
    assert.equal(indices[i+2],vertex+2)
    assert.equal(i>=firstJoint,m>=actorBase)
    if(m>=actorBase)assert((m-actorBase)*16<actors.data.length)
  }
  if(actors.people){
    const scenery=indices.subarray(0,fixed)
    const {indices:extra,ends,count,solid}=sceneryIndices(mesh,scenery)
    assert.equal(ends.at(-1),count)
    assert.equal(count+solid,extra.length)
    assert(solid>0 && solid<fixed)
    const vertices=new Set(scenery)
    for(let i=0;i<extra.length;i+=3){
      const v=extra[i]
      assert(vertices.has(v) && extra[i+1]===v+1 && extra[i+2]===v+2)
      if(i<count)assert.notEqual(mesh[v*7+6]%100,36,'Ice cannot reflect itself')
    }
  }
}

// Check the footprint of both canals and the fountain at oblique angles,
// including wave offsets, filtering and rounding into an odd-sized viewport.
function checkMirror(mesh,winter){
  const regions=mirrorRegions(mesh)
  for(const angle of [-2.1,-.236,.61,1.56,3.12])for(const tilt of [.055,.54,1.48]){
    const view=camera(1081,607,angle,tilt,10,540,303,[0,1,16])
    for(const wet of [false,true]){
      const rects=regions(view,wet)
      const samples=[[0,.797,13],[-19,winter?.16:.12,7],[19,winter?.16:.12,36]]
      if(wet)samples.push([0,.04,25],[29,.06,21])
      for(const [u,v,z] of samples){
        const [x,y]=view.project(u,-v,z)
        for(const delta of [-1.6,1.6]){
          const a=x*541/1081+delta,b=(607-y)*304/607+delta
          if(a<0 || a>=541 || b<0 || b>=304)continue
          assert(rects.some(([l,t,w,h])=>a>=l && a<l+w && b>=t && b<t+h),'Clipped reflection')
        }
      }
    }
  }
  assert.deepEqual(regions(camera(810,540,0,.38,160,405,270,[0,30,44]),true),[])
}

// Separating axes for the roofs and the lower, deeper shop awnings.
// Mirroring the bank preserves all these clearances.
function footprint([x,z,a],left,right,front,back){
  const c=Math.cos(a),s=Math.sin(a)
  return {x:x+(left+right)*.5*c-(front+back)*.5*s,
    z:z+(left+right)*.5*s+(front+back)*.5*c,a,w:(right-left)*.5,d:(back-front)*.5}
}
const lots=[...projectLots,...waterside]
assert.equal(projectLots.length,projects.length)
assert(projects.length<castleEntrance && castleEntrance<pickBase)
const project=(r,k)=>Math.abs(Math.cos(r.a-k))*r.w+Math.abs(Math.sin(r.a-k))*r.d
function gap(a,b){
  return Math.max(...[a.a,b.a,a.a+Math.PI/2,b.a+Math.PI/2].map(k=>
    Math.abs((a.x-b.x)*Math.cos(k)+(a.z-b.z)*Math.sin(k))-project(a,k)-project(b,k)))
}
for(const canopy of [true,false]){
  const plots=lots.map(lot=>{
    const r=lot[3]/2+(canopy?.15:.71)
    return footprint(lot,-r,r,canopy?-1.608:-1.012,canopy?6.56:6.97)
  })
  for(const [x,z,a] of stalls)plots.push(footprint([x,z,a],-1.88,1.88,-1.29,1.29))
  for(const [i,p] of plots.entries()){
    for(const [j,q] of plots.slice(0,i).entries()){
      const minimum=i<projectLots.length ? .62 : .045
      assert(gap(p,q)>minimum,`Lots ${i} and ${j} have only ${gap(p,q)} clearance`)
    }
    for(const [x,z,r] of turrets){
      const u=x-p.x,v=z-p.z,c=Math.cos(p.a),s=Math.sin(p.a)
      const d=Math.hypot(Math.max(0,Math.abs(u*c+v*s)-p.w),Math.max(0,Math.abs(v*c-u*s)-p.d))
      assert(d>r*1.2+.04,`Tower at ${x},${z} clips lot ${i}`)
    }
  }
}

for(const z of [15.815,23.923]){
  const alley=footprint([0,z,0],5.71,15.25,-.36,.36)
  for(const lot of shopLots){
    const r=lot[3]/2+.15
    assert(gap(alley,footprint(lot,-r,r,-1.608,6.56))>0,'Shop blocks the alley at '+z)
  }
}
for(const elevation of [.159,.619,1.36])for(const h of [.04,.12,.797]){
  const view=camera(1080,607,-.785,elevation,42,343,374,[12,3,11])
  const [x,y]=view.project(19,h,13)
  const [mx,my]=view.project(19,-h,13)
  assert.equal(mx,x)
  assert(Math.abs(my-y-2*h*reflectionScale(view)*view.h)<1e-6,'Mirror contact detached from plane')
}

// A wheel gesture may cross both zoom limits between consecutive renders.
// Check off-centre rooms, near-corner points and subsequent orbiting.
for(const [cx,cy] of [[540,319],[356,316],[540,242]]){
  const base=camera(1080,607,-.61,.59,8,cx,cy,[1,8,23])
  for(const point of [[-36,15,41],[22,-2,16],base.target]){
    const [x,y]=base.project(...point)
    let focus=base.target,before=base.unit
    for(const unit of [1.76,20,192,192,8]){
      focus=zoomFocus(base,focus,x/base.w,y/base.h,before,unit)
      const next=camera(1080,607,-.61,.59,unit,cx,cy,focus)
      const [u,v]=next.project(...point)
      assert(Math.hypot(u-x,v-y)<1e-8,'Cursor drifted during wheel zoom')
      const rotated=camera(1080,607,-1.1,1.3,unit,cx,cy,focus)
      assert.deepEqual(rotated.project(...focus),[cx,cy])
      before=unit
    }
    assert(focus.every((v,i)=>Math.abs(v-base.target[i])<1e-8))
  }
}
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
  const {mesh,smoke,homes,lid,actors,lights}=city(i)
  assert(lights.length>32 && lights.length+actors.people.length*2+3<=maxLights)
  for(const l of lights)assert(l.position.every(Number.isFinite) && l.radius>0)
  for(const [id,{start,end}] of homes.entries()){
    const [x,z,yaw,w]=projectLots[id]
    const c=Math.cos(yaw),s=Math.sin(yaw)
    for(let k=start;k<end;k+=7){
      const dx=mesh[k]-x,dz=mesh[k+2]-z
      const u=dx*c+dz*s,v=dz*c-dx*s
      assert.equal(Math.floor(mesh[k+6]/100),id+1)
      assert(Math.abs(u)<=w*.5+.71 && v>=-1.608 && v<=6.97,`Shop ${id} detail outside lot at ${u},${v}`)
    }
    // Include actual scenery, not just other roofs. Check the rear windows,
    // foundations and projecting awning against foliage, lamps and steps.
    for(let k=0;k<mesh.length;k+=7){
      const y=mesh[k+1]
      if(mesh[k+6]>=100 || y<.12 || y>5.7)continue
      const dx=mesh[k]-x,dz=mesh[k+2]-z
      if(Math.abs(dx)>9||Math.abs(dz)>9)continue
      const u=Math.abs(dx*c+dz*s),v=dz*c-dx*s
      const front=y>2.42 && y<3.51?-1.54:y>3.18?-.55:-.35
      assert(u>w*.5+.28 || v<front || v>6.5,`Scenery enters shop ${id} at ${u},${y},${v}`)
    }
  }
  for(const [w,h] of [[390,844],[375,667],[900,750],[1440,900],[844,390]]){
    const {yaw,tilt,zoom,focus}=streetView(w,h,1)
    const view=camera(w,h,yaw,tilt,zoom,w/2,h/2,focus)
    for(const {anchor} of homes){
      const [x,y]=view.project(...anchor)
      assert(x>0 && x<w && y>0 && y<h,'Shop sign outside the initial street view')
    }
  }
  checkLayers(mesh,actors)
  checkMirror(mesh,i===3)
  const materials=new Set()
  const glass=new Set(),trim=new Set()
  for(let j=6;j<mesh.length;j+=7){
    // The lamp caps extend in to x = ±1.24. Keep the centre 2.4 m open.
    if(mesh[j]<100 && Math.abs(mesh[j-6])<1.2 && mesh[j-4]<-2.1 && mesh[j-4]>-5.85){
      assert(mesh[j-5]<.1,'Scenery blocks the footbridge')
    }
    if(mesh[j]<actorBase)materials.add(mesh[j]%100)
    else assert((mesh[j]-actorBase)*16<actors.data.length)
    if(mesh[j]===castleEntrance*100+42 || mesh[j]===2){
      const points=mesh[j]===2?trim:glass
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
  for(const {lantern,glass,spark} of actors.people){
    const material=node=>actors.data[(node-actorBase)*16+13]
    assert.equal(material(lantern),0)
    assert.equal(material(glass),2)
    assert.equal(material(spark),2)
  }
  const root=(actors.people[0].root-actorBase)*16
  const start=pose(3)[root+11]
  actors.greet(pickBase,3)
  assert.equal(pose(4)[root+11],start)
  assert.equal(pose(4)[root+12],pickBase)
  assert.notEqual(pose(19)[root+11],start)
  for(let t=0;t<=32;t+=.45){
    assert(pose(t+21).every(Number.isFinite))
    for(const id of [4,5]){
      const {y,z}=route(id,t,i)
      const steps=Array.from({length:20},(_,j)=>26+j*.38).filter(center=>z>=center-.19)
      assert(Math.abs(y-.055-steps.length*.16)<1e-5,'Foot off the stairs')
    }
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
for(const {id,doors:links} of projects){
  const {mesh,actors,contacts,lights}=city(2,id)
  if(id==='escape'){
    const doors=new Set(),dials=new Set()
    for(let k=6;k<mesh.length;k+=7){
      const m=mesh[k]
      if(m>=100 && m<actorBase)doors.add(Math.floor(m/100))
    }
    for(let k=12;k<actors.data.length;k+=16){
      const target=actors.data[k]
      if(target>0 && target<pickBase)dials.add(target)
    }
    assert.deepEqual(doors,new Set(links.map(link=>link.id)))
    assert.deepEqual(dials,doors)
  }
  if(id==='piano'){
    // The keys move, but the performance must not switch lights on or off.
    const sample=recital=>{
      const pose=actors.update(2,{recital}).slice()
      return {pose,power:lights.map(l=>l.strength)}
    }
    const a=sample(.23),b=sample(1.42)
    assert.deepEqual(a.power,b.power)
    assert.notDeepEqual(a.pose,b.pose)
    for(let k=0;k<a.pose.length;k+=16){
      if(a.pose[k+13]===2)assert.deepEqual(a.pose.subarray(k,k+16),b.pose.subarray(k,k+16),
        'Piano notes should not animate emissive geometry')
    }
  }
  assert.equal(contacts.length,256*256)
  assert(contacts.some(x=>x>160) && contacts.some(x=>x===0),'Missing furniture shadows in '+id)
  assert(mesh.every(Number.isFinite))
  checkLayers(mesh,actors)
  const pose=actors.update(1.37).slice()
  let changed=0
  for(let t=0;t<45;t+=.129)assert(actors.update(t).every(Number.isFinite),id)
  for(let i=0;i<pose.length;i+=16){
    if(Math.abs(pose[i+7]-actors.data[i+7])>.001)changed++
  }
  assert(changed>=4,'Missing articulated motion in '+id)
  assert.deepEqual(actors.update(1.37),pose,'Non-deterministic pose in '+id)
}
let offset=0
const winners=new Set()
const openings=new Set()
for(let round=0;round<8;round++){
  const {item:{moves,turns,duration,win,seed}}=tournament(offset)
  openings.add(seed)
  assert(moves.length<=30)
  assert(new Set(turns.map(t=>t.take-t.start)).size===turns.length)
  assert.deepEqual(moves[0],[0,0])
  assert.equal(new Set(moves.map(p=>p.join(','))).size,moves.length)
  let blocks=0
  for(const [i,[x,z]] of moves.entries()){
    assert(Math.abs(x)<=7 && Math.abs(z)<=7)
    const own=moves.slice(0,i+1).filter((_,j)=>i%2===j%2)
    const won=own.some(([a,b])=>[[1,0],[0,1],[1,1],[1,-1]].some(([u,v])=>
      [1,2,3,4].every(n=>own.some(([c,d])=>c===a+u*n && d===b+v*n))))
    assert.equal(won,i===moves.length-1)
    if(!won){
      // A threatened five must be blocked before starting a new attack.
      const other=moves.slice(0,i).filter((_,j)=>i%2!==j%2)
      const threats=[]
      for(const [a,b] of other)for(const [u,v] of [[1,0],[0,1],[1,1],[1,-1]]){
        for(let start=-4;start<=0;start++){
          const cells=Array.from({length:5},(_,k)=>[a+u*(k+start),b+v*(k+start)])
          const empty=cells.filter(([p,q])=>!other.some(([c,d])=>c===p && d===q))
          if(empty.length!==1)continue
          const [[p,q]]=empty
          if(Math.abs(p)<=7 && Math.abs(q)<=7 && !moves.slice(0,i).some(([c,d])=>c===p && d===q))
            threats.push([p,q])
        }
      }
      if(threats.length){
        blocks++
        assert(threats.some(([p,q])=>x===p && z===q))
      }
    }
    if(won){
      winners.add(i%2)
      assert.equal(win.length,5)
      for(const [a,b] of win)assert(own.some(([c,d])=>c===a && d===b))
    }
    const {start,take,flight,hover,action}=turns[i]
    assert(take>start)
    if(action==='block' || action==='win')assert(take-start<.76)
    assert.equal(match(offset+(start+take)/2).u,0)
    for(const u of [.11,.43,.664,.956]){
      const move=match(offset+take+u*flight+(u>.477?hover:0))
      assert.equal(move.round,round)
      assert.equal(move.i,i)
      assert.equal(move.e,i%2?1:-1)
      if(u>.61)assert.deepEqual(move.lift.map(v=>Math.round(v*1000)),[x*210,976,z*210])
      if(u===.43)assert(move.lift[1]>1.32)
    }
  }
  assert(blocks>0)
  offset+=duration
}
assert.equal(winners.size,2)
assert.equal(openings.size,8)
assert.equal(match(offset).round,8)

const seenPatterns=new Set()
offset=0
for(let i=0;i<patterns.length;i++){
  const {item:{pattern,teams,duration},next}=mosaic(offset)
  seenPatterns.add(pattern.name)
  assert.notEqual(mosaic(next).item.pattern,pattern)
  const pegs=new Set(),slots=new Map()
  const art=new Map(pattern.dots.map(({x,z,key})=>[[x*.232,1.397,2.74+z*.232].join(','),key]))
  for(const team of teams){
    for(const {target,source,key} of team.steps){
      assert(!pegs.has(target.join(',')),'Two beads on the same peg')
      pegs.add(target.join(','))
      assert.equal(art.get(target.join(',')),key)
      const slot=source.join(',')
      if(slots.has(slot))assert.equal(slots.get(slot),key)
      slots.set(slot,key)
    }
    let previous,seen=0
    for(let t=0;t<duration;t+=.006){
      const {index,u,tip,grip}=placement(t,team)
      if(previous)assert(Math.hypot(...tip.map((v,k)=>v-previous[k]))<.17,'Tweezer jumped')
      previous=tip
      if(u>.255 && u<.687)assert.equal(grip,1)
      if(u>.688 && u<.763){
        assert.deepEqual(tip,team.steps[index].target)
        if(index===seen)seen++
      }
    }
    assert.equal(seen,team.steps.length)
  }
  for(let t=0;t<duration;t+=.017){
    const [a,b]=teams.map(team=>placement(t,team).tip)
    assert(Math.hypot(...a.map((v,k)=>v-b[k]))>.4,'The students crossed their tweezers')
  }
  assert.equal(pegs.size,pattern.dots.length)
  offset=next
}
assert.equal(seenPatterns.size,6)

offset=0
const shots=new Map()
for(let i=0;i<6;i++){
  const {item,next}=pinGames(offset)
  for(const {speed,frames} of item.games)shots.set(speed,frames)
  offset=next
}
assert.equal(shots.size,17)
for(const game of shots.values()){
  assert(game.at(-1).z < -2.13 && game.at(-1).flips>0)
  assert(game.some(f=>f.lights.includes(1)))
  for(const [i,{x,z,score,paddles}] of game.entries()){
    assert(Math.abs(x)<1.6 && z<1.78)
    assert(paddles.every(p=>p>=0 && p<=1))
    if(i>0){
      const prev=game[i-1]
      assert(score>=prev.score)
      assert(Math.hypot(x-prev.x,z-prev.z)<.1,'Discontinuous ball motion')
    }
  }
}
for(const t of [2.5,3.8,5.5,7.2]){
  const {mesh}=city(0,null,{t,lift:1})
  assert(mesh.every(Number.isFinite))
  assert(mesh.length<=640000)
}
console.log('Passed: lot clearance, cursor zoom, reflection planes, daylight, textures, arch, seasons, ice, skeletons, greetings, plumes, hinge, residents, render layers, Gomoku, bead placement, pinball and flight meshes.')
