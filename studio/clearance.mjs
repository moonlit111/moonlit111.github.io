import assert from 'node:assert/strict'
import {actorBase} from '../src/actors.js'
import {castleScale} from '../src/castleMap.js'
import {prelude} from '../src/grand.js'
import {liveScore,score,setPiece} from '../src/keyboard.js'

// Use the same triangle stream as both renderers. Boxes start with a front
// and back quad, then the right, left and top. Read the actual dimensions
// and pivot axes instead of duplicating the furniture layout in the test.
const delta=(a,b)=>a.map((v,i)=>v-b[i])
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const row=(data,i,x,y,z)=>data[i]*x+data[i+1]*y+data[i+2]*z+data[i+3]
function transform(data,i,[x,y,z]){
  return [row(data,i,x,y,z),row(data,i+4,x,y,z),row(data,i+8,x,y,z)]
}
function solid([point,x,y,z],tolerance){
  const axes=[x,y,z].map(p=>delta(p,point))
  const bounds=axes.map(a=>dot(a,a)),margin=bounds.map(v=>Math.sqrt(v)*tolerance)
  const center=point.map((v,i)=>v+(axes[0][i]+axes[1][i]+axes[2][i])/2)
  const extent=center.map((_,i)=>axes.reduce((r,a)=>r+Math.abs(a[i])*.5,0))
  function contains(p){
    for(let i=0;i<3;i++)if(Math.abs(p[i]-center[i])>extent[i])return false
    const d=delta(p,point)
    return axes.every((a,i)=>dot(d,a)>margin[i]&&dot(d,a)<bounds[i]-margin[i])
  }
  return {center,extent,contains}
}

export function checkClearance({mesh,actors},scene='room'){
  const stage=['solo','duet','exit'].includes(scene),audience=scene==='audience'
  const duet=scene==='duet',depart=scene==='exit'
  const poses=actors.update(0,{hour:18})
  const people=actors.speakers.filter(p=>(p.zone==='stage')===stage)
  const samples=new Map(people.map(p=>[p.id,new Map()]))
  const fixed=[],levers=[]
  const tolerance=castleScale*(stage?.003:.013)
  for(let i=0;i<mesh.length;i+=7){
    const material=mesh[i+6],joint=material>=actorBase?(material-actorBase)*16:null
    const code=joint===null?Math.floor(material/100):poses[joint+12]
    const point=n=>Array.from(mesh.subarray(i+7*n,i+7*n+3))
    if(samples.has(code)){
      const sample=[joint,...point(0)]
      samples.get(code).set(sample.join(),sample)
      continue
    }
    if(i%21||i+210>mesh.length||(stage&&code!==6))continue
    if(joint!==null&&(!stage||code!==6))continue
    const same=(a,b)=>[0,1,2].every(k=>mesh[i+7*a+k]===mesh[i+7*b+k])
    if(!same(1,12)||!same(7,13)||!same(5,24)||!same(2,25)||!same(6,19))continue
    const corners=[0,1,5,6].map(point)
    if(joint!==null)levers.push({joint,corners})
    else fixed.push(solid(corners,tolerance))
    i+=29*7
  }
  assert(fixed.length>30)
  const cue=prelude(duet,depart?true:undefined)
  if(stage){
    // Keys and pedal extend towards the player. Also check the smaller
    // boxes on their tails, the hammers, the dampers and the music desk.
    assert.equal(levers.filter(({corners})=>corners[0][1]===0 && corners[0][2]<-.4).length,89)
    // End notes, adjacent notes around middle C, black keys and sustain.
    const pattern=[21,108,59,60,106,38,64,56,30,44,79,25,57]
    const notes=Array.from({length:72},(_,i)=>({
      key:pattern[i%pattern.length],start:i*.125,up:i*.125+.108,end:i*.125+.28,velocity:.8
    }))
    if(duet)for(const n of notes.slice())for(const key of [42,60,74])notes.push({...n,key})
    const track=liveScore(score(notes.sort((a,b)=>a.start-b.start)),()=>.22)
    assert.equal(track.duet,duet)
    setPiece({...track,cue})
  }
  const cast=people.map(person=>{
    const vertices=[...samples.get(person.id).values()]
    assert(vertices.length>100)
    const head=(person.head-actorBase)*16
    const nearby=stage?fixed:fixed.filter(o=>o.center.every((v,i)=>
      Math.abs(v-poses[head+4*i+3])<=o.extent[i]+3*castleScale))
    return {person,vertices,head,nearby}
  })
  const frames=stage?Math.ceil(60*(cue.duration+(depart?0:11.9))):audience?48:16
  for(let frame=0;frame<=frames;frame++){
    const t=stage?frame/60:audience?frame*.11:frame*.61
    const recital=stage?t-cue.duration:audience?t-3.65:undefined
    const data=actors.update(t,{hour:18,recital,encore:t-cue.duration-10.9})
    // Restrict each vertex to moving parts at the same height. Most of
    // the new action lies in a narrow band well above the keys.
    const obstacles=[]
    for(const {joint,corners} of levers){
      const o=solid(corners.map(p=>transform(data,joint,p)),tolerance)
      const lo=Math.floor((o.center[1]-o.extent[1])*8)
      const hi=Math.floor((o.center[1]+o.extent[1])*8)
      for(let i=lo;i<=hi;i++)(obstacles[i]??=[]).push(o)
    }
    for(const {person,vertices,head,nearby} of cast){
      if(!data[head]&&!data[head+1]&&!data[head+2])continue
      for(const [j,x,y,z] of vertices){
        const p=[row(data,j,x,y,z),row(data,j+4,x,y,z),row(data,j+8,x,y,z)]
        const hit=nearby.find(o=>o.contains(p))||obstacles[Math.floor(p[1]*8)]?.find(o=>o.contains(p))
        if(hit)assert.fail(scene+' '+person.zone+' #'+person.id+' joint '+(j-head)/16+' at '+t+'s inside box at '+hit.center)
      }
    }
  }
}
