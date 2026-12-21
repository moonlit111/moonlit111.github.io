import {samples} from './samples.js'

const url=name=>new URL('../assets/audio/'+name+'.mp3',import.meta.url).href+new URL(import.meta.url).search
const seasons=['spring','summer','autumn','winter']
const pianoRoots=Object.keys(samples.piano).map(key=>Number(key.slice(1)))

export function mixer(ctx,report){
  const bus={},banks={},beds={}
  const master=ctx.createGain(),guard=ctx.createDynamicsCompressor()
  guard.threshold.value=-9;guard.knee.value=9;guard.ratio.value=8
  guard.attack.value=.003;guard.release.value=.21
  master.connect(guard).connect(ctx.destination)
  master.gain.value=0
  function gain(out,volume){
    const node=ctx.createGain()
    node.gain.value=volume
    node.connect(out)
    return node
  }
  function fade(node,value,seconds=.045){
    if(node.goal===value)return
    node.goal=value
    node.gain.setTargetAtTime(value,ctx.currentTime,seconds)
  }
  const world=gain(master,1)
  for(const name of ['music','ambient','effects'])bus[name]=gain(world,0)
  bus.piano=gain(master,0)
  const tone=ctx.createBiquadFilter()
  tone.frequency.value=16500
  tone.connect(bus.music)
  const score=gain(tone,1)
  const walls=ctx.createBiquadFilter()
  walls.type='lowpass';walls.frequency.value=15000
  walls.connect(bus.ambient)
  // Small early reflections for the hard floors and the upright soundboard.
  for(const [delay,pan] of [[.049,-.68],[.083,.63],[.144,.12]]){
    const tap=ctx.createDelay(),side=ctx.createStereoPanner()
    tap.delayTime.value=delay;side.pan.value=pan
    bus.piano.connect(tap)
    tap.connect(side).connect(gain(master,.13))
  }
  const loading={}
  function load(name){
    return loading[name]??=fetch(url(name)).then(r=>{
      if(!r.ok)throw Error(name)
      return r.arrayBuffer()
    }).then(data=>ctx.decodeAudioData(data)).then(buffer=>{
      banks[name]=buffer
      if(name==='outside')startBeds(buffer)
      return buffer
    }).catch(()=>{
      delete loading[name]
      report(({actions:'动作音效',outside:'环境人声',piano:'钢琴音色'})[name]+'加载失败')
    })
  }
  let on=false,performing=false,sleep,track,retiring,cleanup
  function release(song){
    if(!song)return
    song.el.pause()
    song.el.removeAttribute('src')
    song.el.load()
    song.input.disconnect()
    song.level.disconnect()
  }
  function season(index){
    if(track?.index===index && !track.el.error)return
    const old=track
    const el=new Audio()
    const level=gain(score,0),input=ctx.createMediaElementSource(el)
    input.connect(level)
    el.onerror=()=>{if(track?.el===el && on)report('背景音乐加载失败')}
    el.loop=true;el.src=url(seasons[index%4]+(index>3?'-night':''))
    track={el,input,level,index}
    if(old){
      clearTimeout(cleanup)
      release(retiring)
      retiring=old
      fade(old.level,0,.33)
      cleanup=setTimeout(()=>{release(retiring);retiring=null},1740)
    }
    fade(level,1,.41)
    stream()
  }
  function stream(){
    if(!track || !on || document.hidden)return
    const el=track.el
    el.play().catch(error=>{
      if(on && track?.el===el && error.name!=='AbortError')report(error.name==='NotAllowedError'?'浏览器暂停了播放，请重试':'背景音乐加载失败')
    })
  }
  function awake(){
    clearTimeout(sleep)
    // The piano runs on this same clock. Silence the rest of the scene
    // independently while a performance continues in a background tab.
    fade(world,document.hidden?0:1,.019)
    if(document.hidden){
      track?.el.pause()
      retiring?.el.pause()
    }
    if(on && (!document.hidden || performing)){
      ctx.resume().catch(()=>report('请点击音符重新开启声音'))
      fade(master,1,.03)
      stream()
    }else{
      fade(master,0,.019)
      const stop=()=>{track?.el.pause();retiring?.el.pause();ctx.suspend()}
      if(document.hidden)stop()
      else sleep=setTimeout(stop,135)
    }
  }
  function performanceActive(value){
    performing=value
    if(document.hidden)awake()
  }
  document.addEventListener('visibilitychange',awake)
  function enable(yes,index,inPiano){
    on=yes
    if(on){
      load('actions');load('outside')
      lastMix=-1
      if(inPiano)fade(score,0,.01)
      else season(index)
    }
    awake()
  }

  function startBeds(buffer){
    // Offset pairs from the same seamless loop give the street some width.
    for(const [name,[start,length]] of Object.entries(samples.outside)){
      const out=beds[name]=gain(walls,0)
      for(const side of [-1,1]){
        const source=ctx.createBufferSource(),stereo=ctx.createStereoPanner()
        stereo.pan.value=side*.71
        source.buffer=buffer;source.loop=true
        source.loopStart=start;source.loopEnd=start+length
        source.playbackRate.value=side<0?.984:1.027
        source.connect(stereo).connect(out)
        source.start(0,start+(side>0?length*.47:0))
      }
    }
    // With reduced motion there may be no frame after the bank decodes.
    lastMix=-1
    if(on && state)environment(state)
  }
  let state,lastMix=-1,indoors,lastCutoff=0
  function environment(params){
    state=params
    const {room,show,light,weather,street,season,view,still}=params
    if(!still && ctx.currentTime-lastMix<.084 && room===indoors)return
    lastMix=ctx.currentTime
    const [cloud,rain,fog,snow]=weather
    const {day,night}=light
    const wet=rain+snow
    const dawn=Math.max(0,1-Math.abs(light.hour-6.5)/2.25)
    const evening=Math.max(0,1-Math.abs(light.hour-18.5)/2)
    const cutoff=15800/(1+.85*night+.86*cloud+2*fog+1.43*rain+2.6*snow)
    if(Math.abs(cutoff-lastCutoff)>42){
      tone.frequency.setTargetAtTime(cutoff,lastMix,.31)
      lastCutoff=cutoff
    }
    const [x,y]=view.project(0,1,13)
    const fountain=Math.max(0,1-Math.hypot(x/view.w-.5,y/view.h-.5)*1.6)
    if(indoors!==room){
      walls.frequency.setTargetAtTime(room?1040:15000,lastMix,.16)
      indoors=room
    }
    const distance=(room?.26:1)*(show?.46:1)
    if(beds.crowd){
      fade(beds.crowd,(.054+.069*street)*(.24+.95*day+.68*evening+.32*dawn)*(1-.48*wet-.33*fog)*distance,.23)
      fade(beds.stream,season===3?0:(.021+street*.023)*fountain*(1-.45*wet)*distance,.26)
      fade(beds.gust,(.036+.096*cloud+.083*fog+.236*snow+.03*rain+(season===2?.039:0))*distance,.31)
      fade(beds.rain,rain*.16*(room?.26:distance),.15)
      fade(beds.pane,rain*(room?.164:.035),.18)
      fade(beds.crickets,season===3?0:(.09*night+.071*evening)*(1-wet)*(1-.74*fog)*distance*(season===1?1.26:.61),.28)
    }
    fade(score,room==='piano'?0:show?.33:room?.43:1-.22*wet-.18*fog-.12*night,.184)
  }
  function toll(hour){
    if(!on)return
    const root=hour===0?261.63:392
    for(const [ratio,strength] of [[.5,.034],[1,.066],[1.198,.011],[2.013,.018],[2.71,.008]]){
      const o=ctx.createOscillator(),t=ctx.currentTime
      o.frequency.value=root*ratio
      const level=voice(o,walls,0,-.08)
      level.setValueAtTime(0,t)
      level.linearRampToValueAtTime(strength,t+.012)
      level.exponentialRampToValueAtTime(.0001,t+3.8/Math.sqrt(ratio))
      o.start(t);o.stop(t+5.5)
    }
  }
  let scene=gain(bus.effects,1)
  function cut(){
    const old=scene
    fade(old,0,.021)
    setTimeout(()=>old.disconnect(),160)
    scene=gain(bus.effects,1)
    lastMix=-1
  }
  function voice(node,out,volume,pan){
    const stereo=ctx.createStereoPanner(),level=gain(out,volume)
    stereo.pan.value=Math.min(1,Math.max(-1,pan))
    node.connect(stereo).connect(level)
    return level.gain
  }
  function play(name,volume,pan=0,rate=1,delay=0,ambient=false){
    if(!on || !banks.actions || volume<.002)return
    const source=ctx.createBufferSource(),[start,length]=samples.actions[name]
    source.buffer=banks.actions
    source.playbackRate.value=rate
    voice(source,ambient?walls:scene,volume,pan)
    source.start(ctx.currentTime+delay,start,length)
  }
  function chime(notes,volume=.07,gap=.072,pan=0,ui=false){
    if(!on)return
    notes.forEach((key,i)=>{
      const start=ctx.currentTime+gap*i
      const osc=ctx.createOscillator(),level=voice(osc,ui?bus.effects:scene,0,pan)
      osc.frequency.value=440*2**((key-69)/12)
      level.setValueAtTime(0,start)
      level.linearRampToValueAtTime(volume,start+.007)
      level.exponentialRampToValueAtTime(.0001,start+(ui?.33:.78))
      osc.start(start);osc.stop(start+.79)
    })
  }

  // The Kawai samples are spaced non-uniformly. Transpose the nearest one.
  // Limit simultaneous voices even when a file contains enormous chords.
  let pedals=gain(bus.piano,1)
  const voices=new Set()
  function silence(){
    const old=pedals
    fade(old,0,.015)
    for(const node of voices)node.stop(ctx.currentTime+.085)
    voices.clear()
    pedals=gain(bus.piano,1)
  }
  // Only keep the selected pitch-preserving tempo in decoded memory.
  // A new pedal bus invalidates even a pending fetch on pause or seek.
  let vocal
  async function choir({id,gain:level},when,speed){
    const out=pedals,name='escape-'+id+'-'+speed*100
    if(vocal?.name!==name){
      vocal={name,ready:fetch(url(name)).then(r=>{
        if(!r.ok)throw Error(name)
        return r.arrayBuffer()
      }).then(data=>ctx.decodeAudioData(data))}
    }
    let buffer
    try{buffer=await vocal.ready}
    catch{
      if(out===pedals){
        vocal=undefined
        report('合唱加载失败，继续钢琴演奏')
      }
      return
    }
    if(out!==pedals || !on)return
    const start=Math.max(ctx.currentTime,when),offset=start-when
    if(offset>=buffer.duration)return
    const src=ctx.createBufferSource()
    src.buffer=buffer
    const envelope=gain(out,0)
    src.connect(envelope)
    envelope.gain.setValueAtTime(0,start)
    envelope.gain.linearRampToValueAtTime(level,start+.025)
    src.start(start,offset)
    voices.add(src)
    src.onended=()=>voices.delete(src)
  }
  function note(n,when,elapsed,speed=1){
    // Defer distant notes if the longer background queue fills the voice pool.
    if(voices.size>=96)return false
    if(!on || !banks.piano)return
    const base=pianoRoots.reduce((a,b)=>Math.abs(n.key-a)<=Math.abs(n.key-b)?a:b)
    const [offset,length]=samples.piano['p'+base]
    const rate=2**((n.key-base)/12)
    const duration=Math.min(length/rate,(n.end-n.start)/speed+.33)-elapsed
    if(duration<=.02)return
    const src=ctx.createBufferSource()
    src.buffer=banks.piano;src.playbackRate.value=rate
    const level=voice(src,pedals,0,(n.key-60)/120)
    const amplitude=(.09+.36*n.velocity**1.45)*(base<36?.59:1)
    const end=when+duration
    level.setValueAtTime(0,when)
    level.linearRampToValueAtTime(amplitude,when+(elapsed?.014:.001))
    level.setValueAtTime(amplitude,end-Math.min(.31,duration*.72))
    level.exponentialRampToValueAtTime(.0001,end)
    src.start(when,offset+elapsed*rate)
    src.stop(end)
    voices.add(src)
    src.onended=()=>voices.delete(src)
    return true
  }
  return {ctx,enable,season,toll,environment,play,chime,cut,load,note,choir,silence,performanceActive,
    loaded:name=>!!banks[name],
    level:(name,value)=>fade(bus[name],value,.018),
    get enabled(){return on}}
}
