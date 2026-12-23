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
