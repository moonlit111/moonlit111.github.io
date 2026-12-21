import assert from 'node:assert/strict'
import {readdirSync,readFileSync,statSync} from 'node:fs'
import {readMidi} from '../src/midi.js'
import {keyboard,keyPose,score,setPiece,demo} from '../src/keyboard.js'
import {cues} from '../src/cues.js'
import {samples} from '../src/samples.js'
import {mosaicTime} from '../src/beads.js'
import {pinGames} from '../src/pinball.js'
import {games} from '../src/gomoku.js'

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
  for(let t=0;t<end;t+=step)cues(scene,t,t+step,name=>{
    assert(Object.hasOwn(samples.actions,name))
    sounds[name]=(sounds[name]||0)+1
  },()=>{})
  return sounds
}
for(const step of [.016,.09]){
  const chess=games()
  assert.equal(count('gomoku',chess.reduce((t,g)=>t+g.duration,0),step).stone,
    chess.reduce((n,g)=>n+g.moves.length,0))
  assert.equal(count('beads',mosaicTime,step).bead,114)
  const {contacts,duration}=pinGames()
  assert.equal(count('pinball',duration,step).clang,
    contacts.filter(c=>c.type==='rail'||c.type==='bumper').length)
  assert.equal(count('flight',9.1,step).bike,2)
  assert.equal(count('harmony',7.25,step).stamp,1)
  for(const id of ['deskmate','aegis','sql'])assert.equal(count(id,23/4.68,step).click,2)
}
console.log('Passed: sound banks, MIDI timing, sustain, keyboard, room and flight cues.')
