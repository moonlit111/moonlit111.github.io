import {after,demo,piece,score,setPiece} from './keyboard.js'
import {readMidi} from './midi.js'

const $=id=>document.getElementById(id)
const stamp=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')

export function concert(enable,redraw,resume){
  const panel=$('instrument'),file=$('midi'),seek=$('seek'),play=$('piano-play')
  const notice=$('midi-notice'),title=$('score-name'),restore=$('restore')
  const tip=notice.textContent
  let audio,running=false,held=false,position=0,anchor=0,timer,next,cycle=0,revision=0
  let displayed=-1,waiting=false,failed=false,canHear=false
  const clock=()=>audio?audio.ctx.currentTime:performance.now()/1000
  const head=()=>running?clock()-anchor:position

  function update(){
    let t=head()
    if(piece.loop)t%=piece.duration
    else if(t>=piece.duration){t=piece.duration;held=true;stop();position=t}
    if(Math.floor(t*15)!==displayed){
      displayed=Math.floor(t*15)
      seek.value=t
      $('elapsed').textContent=stamp(t)+' / '+stamp(piece.duration)
    }
    const label=position>=piece.duration?'重播':held || !canHear?'播放':'暂停'
    if(play.textContent!==label)play.textContent=label
    return t
  }
  function stop(){
    if(!running)return
    position=head()
    if(piece.loop)position%=piece.duration
    running=false
    clearInterval(timer)
    audio?.silence()
    audio?.performanceActive(false)
  }
  // Queue notes against AudioContext time so long render frames do not
  // stretch the tempo. Start held notes at their current sample offsets.
  function schedule(){
    const t=head()
    // Animation frames may stop and timers may be coalesced in a hidden tab.
    if(!piece.loop && t>=piece.duration){update();return}
    const horizon=t+(document.hidden?1.6:.32)
    for(let i=0;i<512;i++){
      if(next===piece.notes.length){
        if(!piece.loop)return
        cycle+=piece.duration;next=0
      }
      const note=piece.notes[next],start=cycle+note.start
      if(start>horizon)return
      const queued=audio.note(note,anchor+Math.max(start,t),Math.max(0,t-start))
      if(queued===false && start>t+.32)return
      next++
    }
  }
  function queue(){
    clearInterval(timer)
    timer=setInterval(schedule,document.hidden?320:80)
    schedule()
  }
  function start(mix){
    audio=mix
    anchor=clock()-position
    running=true
    if(!audio)return
    audio.performanceActive(true)
    next=after(piece.notes,Math.max(-1,position-5))
    cycle=0
    queue()
  }
  function frame(here,frozen,mix){
    if(!here){stop();return}
    const current=mix?.enabled?mix:null
    if(!current)failed=false
    canHear=!!current && !frozen
    if(current && !current.loaded('piano') && !waiting && !failed){
      waiting=true
      current.load('piano').then(ok=>{
        waiting=false;failed=!ok
        if(document.hidden && inRoom() && canHear && current.enabled)frame(true,false,current)
        redraw()
      })
    }
    if(frozen || held || audio!==current || waiting)stop()
    if(!running && !held && !frozen && !waiting)start(current)
    return update()
  }
  function choose(next,name){
    stop()
    setPiece(next)
    position=0;displayed=-1;held=false
    seek.max=piece.duration
    title.textContent=name;title.title=name
    restore.hidden=piece===demo
    notice.textContent=tip
    update();redraw()
  }
  const inRoom=()=>location.hash==='#projects/piano'
  document.addEventListener('visibilitychange',()=>{
    if(running && audio)queue()
  })
  window.addEventListener('hashchange',()=>{if(!inRoom())stop()})
  async function importFile(f){
    if(!f || !inRoom())return
    const id=++revision
    try{
      if(f.size>8*1024*1024)throw new Error('请选择 8 MB 以内的 MIDI 文件')
      const data=await f.arrayBuffer()
      if(id!==revision || !inRoom())return
      const next=score(readMidi(data))
      if(!enable(true))return
      choose(next,f.name)
      resume()
    }catch(error){notice.textContent=error.message}
  }
  $('choose-midi').onclick=()=>file.click()
  file.onchange=()=>{importFile(file.files[0]);file.value=''}
  for(const name of ['dragover','drop'])window.addEventListener(name,e=>{
    if(!inRoom() || !e.dataTransfer.types.includes('Files'))return
    e.preventDefault()
    panel.classList.toggle('over',name==='dragover')
    if(name==='drop')importFile(e.dataTransfer.files[0])
  })
  window.addEventListener('dragleave',e=>{if(!e.relatedTarget)panel.classList.remove('over')})
  restore.onclick=()=>{revision++;choose(demo,'示范曲');resume()}
  play.onclick=()=>{
    stop()
    held=!held && canHear
    if(!held){
      if(position>=piece.duration)position=0
      enable(true);resume()
    }
    update();redraw()
  }
  seek.oninput=()=>{
    stop()
    position=Number(seek.value)
    update();redraw()
  }
  seek.max=piece.duration
  return {frame,stop,retry(){failed=false}}
}
