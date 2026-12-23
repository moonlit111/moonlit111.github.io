import assert from 'node:assert/strict'
import {city} from '../src/model.js'
import {score,setPiece} from '../src/keyboard.js'
import {actorBase} from '../src/actors.js'
import {castleScale} from '../src/castleMap.js'

const {actors}=city(2,'hall')
const people=actors.speakers.filter(p=>p.zone==='balcony').slice(0,11)
const motion=Object.fromEntries(['guitar','drums','bass','other'].map(k=>[k,[80]]))
setPiece({...score([],false,false),motion,duration:170,cue:{change:0,first:true}})
function sample(recital){
  const m=actors.update(3,{hour:18,recital},[0,0,0,0])
  assert(m.every(Number.isFinite))
  return people.map(({head})=>{
    const i=(head-actorBase)*16
    return [m[i+3]/castleScale,m[i+7]/castleScale,m[i+11]/castleScale-3.25]
  })
}
const seated=sample(0)
assert.equal(seated.length,11)
assert(seated.every(([x,y,z])=>Math.abs(x)<5&&y>3&&y<5.4&&z>2&&z<6))
assert(sample(-19).every(([,y])=>y>9))
for(let n=-199;n<0;n++)sample(n/10)
assert.deepEqual(sample(0),seated)
console.log('11 balcony players descend and reach their desks, deterministic on seek')
import {readFileSync} from 'node:fs'
import {listen} from '../src/audience.js'
motion.claps=JSON.parse(readFileSync(new URL('../assets/grand-escape/motion.json',import.meta.url))).claps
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
