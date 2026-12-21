import assert from 'node:assert/strict'
import {city} from '../src/model.js'
import {projects} from '../src/pages.js'
import {cast} from '../src/voices.js'
import {dialogue,identity} from '../src/dialogue.js'
import {exchanges,hours,moments,remarks,skies,invitations,visitorLines,seasons} from '../src/chatter.js'
import {actorBase,pickBase} from '../src/actors.js'
import {demo,setPiece,liveScore,stageTime} from '../src/keyboard.js'
import {prelude} from '../src/grand.js'

const el={dataset:{},setAttribute(){},style:{setProperty(){}},classList:{toggle(){}},
  parentElement:{clientWidth:900,clientHeight:600},offsetWidth:160,offsetHeight:64}
globalThis.document={getElementById:()=>({hidden:true})}
const talk=dialogue(el)
const names=new Set(),visitors=new Map(),guests=new Map()
const view={w:900,h:600,unit:16,project:()=>[450,300]}
const weather={local:0,hour:7,season:3,climate:[1,.8,0,0]}
for(const room of ['hall','tower',...projects.map(p=>p.id),null]){
  const {actors}=city(2,room)
  const scene={actors,hit:()=>0}
  for(const person of actors.speakers||actors.people){
    const {profile,zone,index}=identity(actors,person,room)
    const [name]=profile
    const id=room?person.id:pickBase+index
    assert.equal(profile.length,5)
    if(person.origin){
      guests.set(name,person.role)
      continue
    }
    if(room && !['stage','hall'].includes(zone))visitors.set(name,person.role)
    assert(!names.has(name))
    names.add(name)
    talk.reset()
    talk.update(scene,room,view,0,true,zone==='stage'?1:undefined,weather)
    const words=[]
    for(let i=0;i<18;i++){
      talk.say(actors,id,room)
      assert.equal(el.dataset.speaker,name)
      assert(el.textContent?.length>2 && !el.textContent.includes('{'))
      words.push(el.textContent)
    }
    if(zone==='stage'){
      assert.deepEqual(words.slice(6,8),profile.slice(1,3))
      assert.deepEqual(words.slice(14,16),profile.slice(3))
    }else{
      assert.deepEqual(words.slice(0,2),profile.slice(1,3))
      assert.deepEqual(words.slice(7,9),profile.slice(3))
      assert(skies.rain.includes(words[3]) && hours[1].includes(words[4]))
      assert(new Set(words).size>=14,name+' repeats too often')
    }
  }
}
assert.deepEqual(names,new Set(Object.values(cast).flat().map(p=>p[0])))
assert.equal(names.size,62)
assert.equal(guests.size,22)
for(const [name,role] of guests)assert.equal(visitors.get(name),role)
const {actors}=city(2,'hall')
const scene={actors,hit:()=>0}
talk.reset()
talk.landed(performance.now())
talk.say(actors,100,'hall')
assert(moments.pelican.includes(el.textContent))
setPiece({...demo,cue:prelude(true),duet:true})
talk.reset()
talk.update(scene,'hall',view,12,false,-8)
assert.equal(el.dataset.speaker,cast.stage[0][0])
talk.update(scene,'hall',view,1800,false,-6)
assert.equal(el.dataset.speaker,cast.stage[1][0])
talk.reset()
// Model a wide shot and a close-up with deterministic hit targets.
const songCues=[5,35].map(at=>({at,listeners:['听听'+at,'听见了'+at],player:'琴声'+at,partner:'合奏'+at}))
const live=liveScore({...demo,duet:true},()=>.5)
setPiece(live)
const people=actors.speakers.filter(p=>p.zone==='stage'||p.zone==='hall').slice(-4)
const data=new Float32Array(actors.data.length)
for(const [i,p] of people.entries()){
  const base=16*(p.head-actorBase)
  data[base+5]=1
  data[base+3]=200+i*100
}
let close=false
const shot={actors:{...actors,data},hit:x=>{
  const i=(x-200)/100
  return close===(i>=2)?people[i].id:0
}}
const camera={...view,project:x=>[x,300]}
const play=(t,cues=songCues)=>talk.update(shot,'hall',camera,100,false,t,{songCues:cues})
play(5)
assert.equal(el.textContent,'听听5')
const student=el.dataset.speaker
play(9)
assert.notEqual(el.dataset.speaker,student)
assert.equal(el.textContent,'听见了5')
play(10,null)
assert(el.hidden)
play(live.slips[0].start+.5)
assert(el.hidden)
close=true
play(35)
assert(el.hidden)
play(stageTime(35))
assert.equal(el.textContent,'琴声35')
play(stageTime(39))
assert.equal(el.textContent,'合奏35')
play(0)
assert(el.hidden)
play(5)
assert.equal(el.textContent,'琴声5')
talk.say(shot.actors,people[3].id,'hall')
assert.equal(el.textContent,'合奏5')
play(6,null)
assert(el.hidden)
talk.reset()
setPiece(demo)
const lines=[...Object.values(cast).flat().flatMap(row=>row.slice(1)),
  ...[exchanges,hours,moments,remarks,skies,invitations,visitorLines,seasons].flatMap(pool=>Object.values(pool).flat(2))]
assert.equal(new Set(lines).size,lines.length)
assert(lines.every(text=>typeof text==='string' && text.trim() && text.length<=22))
assert(invitations.every(pair=>pair.length===2 && pair.every(line=>line.length<=12)))
for(const text of [...moments.beads,...moments.done])assert.equal(text.split('{name}').length,2)
for(const [zone,scripts] of Object.entries(exchanges)){
  assert(remarks[zone].length>=8)
  assert(scripts.every(lines=>[2,4].includes(lines.length)&&lines.every(Boolean)))
}
console.log('Passed:',names.size,'NPCs,',guests.size,'balcony visitors,',Object.values(exchanges).flat().length,'conversations, story continuity, weather, invitation and pelican.')
