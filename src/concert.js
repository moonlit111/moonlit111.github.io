import {after,demo,piece,score,setPiece,liveScore,scoreTime,stageTime,stumble} from './keyboard.js'
import {readMidi} from './midi.js'
import {adjacent,fetchScore,loadSongs,songbook,stamp} from './songbook.js'
import {prelude,performancePhase} from './grand.js'
import {castleRoute,sharesRecital} from './castleMap.js'

const $=id=>document.getElementById(id)

export function concert(enable,redraw,resume){
  const panel=$('instrument'),file=$('midi'),seek=$('seek'),play=$('piano-play')
  const notice=$('midi-notice'),title=$('score-name'),restore=$('restore')
  const mode=$('play-mode'),slips=$('piano-slips'),skip=$('skip-entrance')
  const prev=$('previous-score'),forward=$('next-score')
  const review=$('score-review')
  const tip=notice.textContent
  let audio,running=false,held=false,position=0,anchor=0,timer,next,cycle=0,revision=0
  let displayed=-1,waiting=false,failed=false,canHear=false
  let hall=false,loaded=false,practice,selection,source=demo,speed=1,feedback='',loading=false
  let libraryMode='order',localMode='once'
  try{slips.checked=localStorage.getItem('moonlit-piano-slips')!=='off'}catch{}
  let cue
  const orchestra=$('orchestra')
  orchestra.onclick=()=>importFile(null,null,false,true)
  async function recordingScore(name){
    const read=async file=>{
      const response=await fetch(new URL('../assets/'+name+'/'+file+new URL(import.meta.url).search,import.meta.url))
      if(!response.ok)throw new Error('现场录音读取失败')
      return response
    }
    const [motion,file]=await Promise.all([
      read('motion.json').then(r=>r.json()),read('live.mp3').then(r=>r.arrayBuffer())
    ])
    const buffer=await new OfflineAudioContext(2,1,44100).decodeAudioData(file)
    const notes=motion.keys.map(([a,key,v,d])=>({start:a/1000,key,velocity:v/127,end:(a+d)/1000,up:(a+d)/1000}))
    return {...score(notes,false,false),motion,buffer,duration:buffer.duration}
  }
  const perform=()=>{
    const track=slips.checked&&!source.motion?liveScore(source):source
    setPiece(hall?{...track,cue}:track)
  }
  function controls(){
    orchestra.hidden=!hall
    slips.disabled=!!source.motion
    const idle=hall&&!loaded
    review.hidden=!selection
    review.querySelector('p').textContent=selection?.track.review??''
    if(!selection)review.open=false
    $('recital-view').hidden=!hall||idle
    $('inside-piano').hidden=!hall
    $('transport').hidden=play.hidden=seek.parentElement.hidden=idle
    restore.hidden=hall||source===demo
    prev.hidden=forward.hidden=!selection || selection.tracks.length===1
    for(const option of mode.options)option.hidden=!selection && !['once','repeat'].includes(option.value)
    mode.value=selection?libraryMode:localMode
    mode.hidden=source===demo
    seek.max=source.duration
    displayed=-1000
  }
  function cancel(){
    ++revision
    feedback=''
    loading=false
  }
  function venue(room){
    cancel()
    if(hall===(room==='hall'))return
    stop()
    hall=room==='hall'
    loaded=false
    panel.classList.remove('over')
    if(hall){
      practice={source,position:scoreTime(position),held,name:title.textContent,selection}
      selection=null
      $('recital').append(panel)
      panel.hidden=false
      title.textContent='月钟礼堂 · 三角钢琴'
      title.title=''
      notice.textContent='从曲库选曲或打开本地 MIDI，演奏者将登台'
    }else{
      source=practice.source;selection=practice.selection
      perform()
      position=stageTime(practice.position);held=practice.held
      title.textContent=title.title=practice.name
      panel.hidden=true
      notice.textContent=tip
      practice=null
    }
    controls()
  }
  const clock=()=>audio?audio.ctx.currentTime:performance.now()/1000
  const head=()=>running?(clock()-anchor)*speed:position

  function update(){
    let t=head()
    if(piece.loop)t%=piece.duration
    else if(t>=piece.duration){
      const advance=running && !held && canHear && !loading && mode.value!=='once'
      t=piece.duration;held=true;stop();position=t
      if(advance){
        if(mode.value==='repeat' || selection?.tracks.length===1 && mode.value!=='order'){
          choose(source,title.textContent,selection,true)
          return head()
        }
        if(selection && (mode.value!=='order'||selection.track!==selection.tracks.at(-1)))step(1,true)
      }
    }
    if(Math.floor(t*15)!==displayed){
      displayed=Math.floor(t*15)
      const progress=Math.max(0,scoreTime(t))
      seek.value=progress
      seek.disabled=hall&&t<0
      skip.hidden=!seek.disabled
      mode.hidden=source===demo || !skip.hidden
      $('elapsed').textContent=stamp(progress)+' / '+stamp(source.duration)
      const state=feedback || (failed?'钢琴音色加载失败，请重试':waiting?'正在加载钢琴音色':
        source.motion?(t< -15?'二楼听众取乐器':t<0?'乐队下楼就位':t>=piece.duration?'演奏结束':'现场合奏 · 桐朋祭 2024'):
        stumble(t)?'哎呀，弹错了…':hall?performancePhase(t,piece.duration):selection?selection.track.album:tip)
      if(notice.textContent!==state)notice.textContent=notice.title=state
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
    const horizon=t+(document.hidden?1.6:.32)*speed
    for(let i=0;i<512;i++){
      if(next===piece.notes.length){
        if(!piece.loop)return
        cycle+=piece.duration;next=0
      }
      const note=piece.notes[next],start=cycle+note.start
      if(start>horizon)return
      const queued=audio.note(note,anchor+Math.max(start,t)/speed,Math.max(0,t-start)/speed,speed)
      if(queued===false && start>t+.32*speed)return
      next++
    }
  }
  function queue(){
    clearInterval(timer)
    if(source.motion)return
    timer=setInterval(schedule,document.hidden?320:80)
    schedule()
  }
  function start(mix){
    audio=mix
    anchor=clock()-position/speed
    running=true
    if(!audio)return
    audio.performanceActive(true)
    if(source.motion){audio.recording(source.buffer,anchor,speed);return}
    next=after(piece.notes,Math.max(-1,position-5*speed))
    cycle=0
    queue()
  }
  function frame(here,frozen,mix){
    if(!here || hall&&!loaded){stop();return}
    const current=mix?.enabled?mix:null
    if(!current)failed=false
    canHear=!!current && !frozen
    if(!source.motion && current && !current.loaded('piano') && !waiting && !failed){
      waiting=true
      current.load('piano').then(ok=>{
        waiting=false;failed=!ok;displayed=-1000
        if(document.hidden && inRoom() && canHear && current.enabled)frame(true,false,current)
        redraw()
      })
    }
    const blocked=frozen||held||waiting||hall&&(!current||failed)
    if(blocked || audio!==current)stop()
    if(!running && !blocked)start(current)
    return update()
  }
  function choose(next,name,entry,automatic=false){
    stop()
    if(hall){
      if(next.motion){
        cue=prelude(false)
        position=-20
      }else if(!loaded||position>=0||source.motion){
        cue=prelude(next.duet,loaded?source.duet:undefined)
        position=-cue.duration
      }else if(position<-cue.change){
        // Keep the original walk and bow when changing the pending score.
        const lead=position+cue.change
        cue=prelude(next.duet)
        position=lead-cue.change
      }else if(next.duet!==source.duet){
        // Reverse the trip from the assistant's current position.
        position=-cue.change-position
        cue=prelude(next.duet,source.duet)
      }
    }else position=0
    selection=entry
    source=next
    perform()
    held=false
    if(hall){
      loaded=true
      if(!automatic)$('recital').hidden=false
    }
    title.textContent=name;title.title=name
    controls()
    update();redraw()
    if(!automatic)resume()
    else if(canHear && audio?.enabled)frame(true,false,audio)
  }
  const inRoom=()=>hall?sharesRecital(castleRoute(location.hash.slice(1))?.id):location.hash==='#projects/piano'
  document.addEventListener('visibilitychange',()=>{
    if(running && audio)queue()
  })
  window.addEventListener('hashchange',()=>{if(!inRoom()){cancel();stop()}})
  async function importFile(f,entry,automatic=false,shortcut=false){
    if((!f&&!entry&&!shortcut) || !inRoom())return
    const id=++revision
    loading=true
    try{
      if(f?.size>8*1024*1024)throw new Error('请选择 8 MB 以内的 MIDI 文件')
      if(entry||shortcut){
        if(!automatic && !enable(true))return
        feedback=notice.textContent='正在读取乐谱…'
      }
      if(shortcut){
        const songs=await loadSongs()
        if(id!==revision||!inRoom())return
        const track=songs.find(t=>t.recording==='grand-escape')
        entry={track,tracks:songs.filter(t=>t.album===track.album)}
      }
      const recording=entry?.track.recording
      if(recording)feedback=notice.textContent='正在读取桐朋祭现场录音…'
      const next=recording?await recordingScore(recording):
        score(readMidi(await (entry?fetchScore(entry.track):f.arrayBuffer())))
      if(id!==revision || !inRoom())return
      if(recording)failed=false
      if(f && !enable(true))return
      feedback=''
      choose(next,entry?entry.track.title:f.name,entry,automatic)
    }catch(error){
      if(id!==revision)return
      feedback=notice.textContent=entry?'乐曲加载失败，请重新选曲':error.message
      if(hall)$('recital').hidden=false
    }finally{if(id===revision)loading=false}
  }
  function step(direction,automatic=false){
    importFile(null,adjacent(selection,direction,mode.value),automatic)
  }
  mode.onchange=()=>{
    if(selection)libraryMode=mode.value
    else localMode=mode.value
  }
  songbook(()=>selection?.track,entry=>importFile(null,entry))
  prev.onclick=()=>step(-1)
  forward.onclick=()=>step(1)
  $('choose-midi').onclick=()=>file.click()
  file.onchange=()=>{importFile(file.files[0]);file.value=''}
  for(const name of ['dragover','drop'])window.addEventListener(name,e=>{
    if(!inRoom() || !e.dataTransfer.types.includes('Files'))return
    e.preventDefault()
    if(hall && $('recital').hidden)return
    panel.classList.toggle('over',name==='dragover')
    if(name==='drop')importFile(e.dataTransfer.files[0])
  })
  window.addEventListener('dragleave',e=>{if(!e.relatedTarget)panel.classList.remove('over')})
  restore.onclick=()=>{cancel();choose(demo,'示范曲')}
  play.onclick=()=>{
    cancel()
    stop()
    held=!held && canHear
    if(!held){
      if(position>=piece.duration)position=0
      enable(true);resume()
    }
    update();redraw()
  }
  seek.oninput=()=>{
    if(hall&&(!loaded||head()<0))return
    cancel()
    stop()
    position=stageTime(Number(seek.value))
    update();redraw()
  }
  skip.onclick=()=>{stop();position=0;update();redraw()}
  $('piano-speed').onchange=e=>{stop();speed=Number(e.target.value);redraw()}
  slips.onchange=()=>{
    try{localStorage.setItem('moonlit-piano-slips',slips.checked?'on':'off')}catch{}
    if(hall&&!loaded)return
    stop()
    const t=scoreTime(position)
    perform()
    position=stageTime(t)
    displayed=-1000
    update();redraw()
  }
  panel.onkeydown=e=>{if(e.target.tagName==='SELECT')e.stopPropagation()}
  perform()
  controls()
  return {frame,stop,venue,
    get performing(){return hall&&loaded&&position<piece.duration},
    get songCues(){return running&&canHear?selection?.track.cues:undefined},
    retry(){failed=false;displayed=-1000}}
}
