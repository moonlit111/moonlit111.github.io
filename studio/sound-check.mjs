import assert from 'node:assert/strict'
import {readdirSync,readFileSync,statSync} from 'node:fs'
import {readMidi} from '../src/midi.js'
import {keyboard,keyPose,score,setPiece,demo} from '../src/keyboard.js'
import {cues} from '../src/cues.js'
import {samples} from '../src/samples.js'
import {desks,orders} from '../src/workshops.js'
import {mosaic} from '../src/beads.js'
import {pinGames,volleys} from '../src/pinball.js'
import {tournament} from '../src/gomoku.js'

const entry=readFileSync(new URL('../index.html',import.meta.url),'utf8')
const modules=entry.match(/const modules='([^']+)'/)[1].split(' ').map(m=>m+'.js')
assert.deepEqual(modules.sort(),readdirSync(new URL('../src/',import.meta.url)).filter(s=>s.endsWith('.js')).sort(),
  'Every source module must use the current deployment version')
const songs=['spring','summer','autumn','winter'].flatMap(s=>[s,s+'-night'])
for(const bank of [...Object.keys(samples),...songs]){
  assert(statSync(new URL('../assets/audio/'+bank+'.mp3',import.meta.url)).size>50000)
  let end=0
  for(const [offset,duration] of Object.values(samples[bank]||{})){
    assert(offset>end && duration>0)
    end=offset+duration
  }
}
function midi(...tracks){
  const bytes=[77,84,104,100,0,0,0,6,0,Number(tracks.length>1),0,tracks.length,0,96]
  for(const t of tracks)bytes.push(77,84,114,107,0,0,0,t.length+4,...t,0,255,47,0)
  return Uint8Array.from(bytes).buffer
}
const song=midi(
  [0,255,81,3,7,161,32,96,255,81,3,15,66,64],
  [0,144,61,72,0,65,56,0,153,49,80,48,176,64,127,48,144,61,0,96,128,65,40,48,176,64,0])
const notes=readMidi(song)
assert.equal(notes.length,2)
assert.equal(notes[0].key,61)
assert.equal(notes[0].up,.62)
assert.equal(notes[1].up,1.62)
assert.equal(notes[0].end,2.12)
assert.equal(notes[1].end,2.12)
assert.equal(readMidi(midi([0,144,32,77,0x81,64,32,0]))[0].up,1.12)
assert.throws(()=>readMidi(song.slice(0,-1)))
assert.throws(()=>readMidi(midi([0,153,40,100])))
assert.throws(()=>readMidi(midi([128,128,128,128])))
assert.equal(keyboard.filter(n=>n.black).length,36)
assert.equal(keyboard.length,88)
setPiece(score(notes))
assert.equal(keyPose(.4).depth[61-21],1)
assert.equal(keyPose(.9).depth[61-21],0)
assert.equal(keyPose(.9).pedal,1)
assert.equal(keyPose(2.4).pedal,0)
setPiece(demo)
assert(demo.notes.every(n=>n.up>n.start && n.end>=n.up))

function count(scene,end,step){
  const sounds={}
  for(let t=0;t<end;t+=step)cues(scene,t,Math.min(end,t+step),name=>{
    assert(Object.hasOwn(samples.actions,name))
    sounds[name]=(sounds[name]||0)+1
  },()=>{})
  return sounds
}
function rounds(at,n){
  let end=0
  const events=[]
  for(let i=0;i<n;i++){
    const {item,next}=at(end)
    events.push(...item.events)
    end=next
  }
  return {end,total:(...types)=>events.filter(e=>types.includes(e.type)).length}
}
for(const step of [.016,.09,.31]){
  const chess=rounds(tournament,8),art=rounds(mosaic,6)
  assert.equal(count('gomoku',chess.end,step).stone,chess.total('stone'))
  assert.equal(count('beads',art.end,step).bead,art.total('bead'))
  const balls=rounds(pinGames,3),arcade=rounds(volleys,31)
  assert.equal(count('pinball',balls.end,step).clang,balls.total('rail','bumper'))
  const fire=count('pinball',arcade.end,step)
  assert.equal(fire.laser,31)
  assert.equal(fire.burst??0,arcade.total('burst'))
  assert.equal(count('flight',9.1,step).bike,2)
  const shop=rounds(orders,9)
  assert.equal(count('harmony',shop.end,step).stamp,9)
  assert.equal(count('harmony',shop.end,step).write,shop.total('write'))
  for(const [id,plan] of Object.entries(desks)){
    const work=rounds(plan,10),desk=count(id,work.end,step)
    assert.equal(desk.click,work.total('click'))
    assert.equal(desk.key+desk.type,work.total('key'))
  }
}
console.log('Passed: sound banks, MIDI timing, sustain, keyboard, room and flight cues.')
