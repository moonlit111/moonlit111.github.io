import assert from 'node:assert/strict'
import {readdirSync,readFileSync,statSync} from 'node:fs'
import {readMidi} from '../src/midi.js'
import {grandEscape,closestClap,clapDelay} from '../src/escape.js'
import {keyboard,keyPose,score,setPiece,demo,liveScore,scoreTime,stageTime} from '../src/keyboard.js'
import {adjacent} from '../src/songbook.js'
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
assert(!demo.duet)
const hit=(key,start=0)=>({key,start,velocity:.8,up:start+.06,end:start+3})
assert(!score(Array.from({length:60},(_,i)=>hit(60,i*.25))).duet)
assert(!score(Array.from({length:60},()=>hit(60))).duet)
assert(score([36,58,84].map(k=>hit(k))).duet)
assert(score(Array.from({length:11},(_,i)=>hit(50+i))).duet)
const fast=score(Array.from({length:120},(_,i)=>hit(40+i%36,i*.045)))
assert(fast.duet)
assert(fast.four.every(line=>line.length))
assert.equal(fast.four.flat().length,fast.notes.length)
setPiece(fast)
for(const note of fast.notes){
  const t=note.start+.018
  const solo=keyPose(t),duo=keyPose(t,true)
  assert.equal(solo.hands.length,2)
  assert.equal(duo.hands.length,4)
  assert.deepEqual(solo.depth,duo.depth)
  assert(duo.hands.some(([,y,,down,key])=>key===note.key&&down>.99&&y<1.9))
  assert(duo.hands.every(([x],i,h)=>!i||x-h[i-1][0]>.319))
}
setPiece(demo)

// Exercise the exact assets and filenames the browser will request.
const library=new URL('../assets/midi/',import.meta.url)
const albums=JSON.parse(readFileSync(new URL('catalog.json',library),'utf8'))
const reviews=new Set(),lines=new Set()
let tracksChecked=0,cuesChecked=0
for(const [album,tracks] of Object.entries(albums)){
  const folder=new URL(encodeURIComponent(album)+'/',library)
  const names=tracks.map(t=>t.number+' '+t.title+'.mid')
  assert.deepEqual(readdirSync(folder).filter(n=>n.endsWith('.mid')).sort(),names)
  for(const [i,track] of tracks.entries()){
    assert(!/[（）()]|Piano Echoes|Ver\./i.test(track.title))
    assert(track.title.includes(' — '))
    const data=readFileSync(new URL(encodeURIComponent(names[i]),folder))
    const song=score(readMidi(Uint8Array.from(data).buffer))
    assert.equal(Math.floor(song.duration),track.duration)
    const claps=grandEscape(song)
    assert.equal(!!claps,track.title.startsWith('グランドエスケープ'))
    if(claps){
      assert.equal(claps.id,track.duration)
      assert(claps.start<claps.bars[0] && claps.bars.at(-1)<song.duration)
      const beats=claps.claps.map(c=>c.start)
      assert.equal(beats.length,claps.id===335?63:60)
      assert.equal(claps.claps[0].beat,0)
      assert.equal(claps.claps.at(-1).beat,76)
      for(const [i,cue] of claps.claps.entries()){
        assert.equal(closestClap(claps,cue.start),cue)
        assert(song.notes.some(n=>n.start===cue.start))
        if(i)assert(cue.start-beats[i-1]>.33)
        assert(![6,21,22,31,46,47,48,49,59,60,61,62,63,75].includes(cue.beat))
        const delays=[0,1,2,3].map(s=>clapDelay(cue.beat,s))
        assert.equal(delays[0],0)
        assert(delays[3]<.036 && delays.slice(1).every((t,j)=>t>delays[j]))
      }
      for(const seed of [0,.16,.37,.45,.56,.63,.95]){
        const performance=liveScore(song,()=>seed,claps)
        assert(performance.slips.every(s=>s.at<claps.start || s.at>claps.bars.at(-1)))
        setPiece(performance)
        for(const t of beats){
          const elapsed=stageTime(t)-stageTime(claps.start)
          assert(Math.abs(elapsed-(t-claps.start))<1e-8)
          assert(Math.abs(scoreTime(stageTime(t))-t)<1e-8)
        }
      }
    }
    assert(song.notes.every(n=>n.start>=0 && n.up>n.start && n.end>=n.up))
    assert(track.review.trim() && !reviews.has(track.review),track.title)
    reviews.add(track.review)
    assert(track.cues.length>=3)
    let end=0
    for(const cue of track.cues){
      assert(cue.at>=end && cue.at+7<song.duration,track.title)
      assert.equal(cue.listeners.length,2)
      assert.equal(!!cue.partner,song.duet,track.title)
      for(const text of [...cue.listeners,cue.player,...(song.duet?[cue.partner]:[])]){
        assert(text.trim() && text.length<=22 && !lines.has(text),text)
        lines.add(text)
      }
      end=cue.at+7
      cuesChecked++
    }
    tracksChecked++
  }
}
assert(tracksChecked>0)
const tracks=Object.values(albums).flat()
let queue={track:tracks[0],tracks}
assert.equal(adjacent(queue,-1,'order').track,tracks.at(-1))
const heard=new Set([queue.track])
while(heard.size<tracks.length){
  const next=adjacent(queue,1,'shuffle',()=>.4)
  assert(!heard.has(next.track))
  assert.equal(adjacent(next,-1,'shuffle').track,queue.track)
  heard.add(next.track)
  queue=next
}

const original=structuredClone(demo.notes)
const live=liveScore(demo,()=>.5)
assert.deepEqual(demo.notes,original)
assert.equal(live.slips.length,1)
assert.equal(live.notes.length,original.length+1)
setPiece(live)
const slip=live.slips[0]
const wrong=live.notes.find(n=>n.start===slip.start)
const corrected=original.find(n=>n.start===slip.at)
assert.equal(Math.abs(wrong.key-corrected.key),1)
assert.equal(keyPose(slip.start+.08).depth[wrong.key-21],1)
assert(keyPose(slip.start+.8).scratch>0)
assert(keyPose(slip.start+.8).depth.every(n=>n===0))
assert.equal(scoreTime(slip.start+.8),slip.at)
assert.equal(keyPose(stageTime(slip.at+.08)).depth[corrected.key-21],1)
for(let t=0;t<demo.duration;t+=.13)assert(Math.abs(scoreTime(stageTime(t))-t)<1e-8)
setPiece(demo)
assert.equal(keyPose(slip.start+.8).scratch,0)
console.log('Checked',tracksChecked,'built-in scores and reviews,',cuesChecked,'exchanges,',lines.size,'lines, shuffle history and live piano recovery.')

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
