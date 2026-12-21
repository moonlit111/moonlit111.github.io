import {mixer} from './audio.js'
import {concert} from './concert.js'
import {cues} from './cues.js'
import {glyph} from './icons.js'

const $=id=>document.getElementById(id)
const voices=['giggle','smile','chuckle','laugh','ah','eh','wah']
export function soundscape(report,redraw,resume){
  const button=$('music'),open=$('mix-open'),menu=$('mixer')
  const sliders=menu.querySelectorAll('input')
  let mix,season=2,location,previous,lastVoice=-1,lastMagic=-1,birds=0
  let feet=[],meeting=false,muted=false
  const piano=concert(enable,redraw,resume)
  function info(){
    $('now-playing').textContent=!mix?.enabled?'声音已关闭':location==='piano'?'钢琴演奏':
      'Holizna · Quiet Village '+[1,2,4,3][season]
  }
  function toggleMenu(state){
    menu.hidden=!state
    open.setAttribute('aria-expanded',state)
    info()
  }
  open.onclick=()=>toggleMenu(menu.hidden)
  $('mix-close').onclick=()=>{toggleMenu(false);open.focus()}
  const dismiss=e=>{
    if(!menu.hidden && !menu.contains(e.target) && !$('audio-tools').contains(e.target))toggleMenu(false)
  }
  window.addEventListener('pointerdown',dismiss)
  window.addEventListener('focusin',dismiss)
  window.addEventListener('keydown',e=>{
    if(!menu.hidden && e.key==='Escape'){
      toggleMenu(false);open.focus();e.stopImmediatePropagation()
    }
  })
  for(const s of sliders){
    const key='moonlit-volume-'+s.dataset.bus
    try{const saved=localStorage.getItem(key);if(saved!==null)s.value=saved}catch{}
    s.nextElementSibling.textContent=s.value
    s.oninput=()=>{
      s.nextElementSibling.textContent=s.value
      if(!mix?.enabled && Number(s.value))enable(true)
      mix?.level(s.dataset.bus,s.value/100)
      try{localStorage.setItem(key,s.value)}catch{}
    }
  }
  function enable(on){
    if(!mix){
      try{mix=mixer(new AudioContext(),report)}
      catch{report('设备未启用音频');return false}
      for(const s of sliders)mix.level(s.dataset.bus,s.value/100)
    }
    if(mix.enabled===on){
      if(on && mix.ctx.state!=='running')mix.ctx.resume()
      return on
    }
    piano.stop()
    mix.enable(on,season)
    previous=undefined;feet=[]
    glyph(button.querySelector('canvas'),on?'notes':'silent')
    button.title=on?'关闭声音':'开启声音'
    button.setAttribute('aria-label',button.title)
    button.setAttribute('aria-pressed',on)
    info();redraw()
    return on
  }
  button.onclick=()=>enable(!mix?.enabled)
  function changeSeason(i){
    season=i
    if(mix?.enabled)mix.season(i)
    info()
  }
  function greet(id,pan,volume=.31){
    if(!mix?.enabled || mix.ctx.currentTime-lastVoice<.65)return
    lastVoice=mix.ctx.currentTime
    const name=voices[(id+Math.floor(Math.random()*3))%voices.length]
    mix.play(name,volume,pan,.9+.06*(id%6),.084)
  }
  function magic(pan){
    if(!mix?.enabled || mix.ctx.currentTime-lastMagic<.12)return
    lastMagic=mix.ctx.currentTime
    const base=[71,74,69,76][season]
    mix.play('swoop',.169,pan,2.6)
    mix.chime([base,base+7,base+12,base+16],.076,.069,pan)
  }
  function streetLife(walkers,view,street,weather,light){
    if(!mix?.enabled || !walkers)return
    const time=mix.ctx.currentTime
    if(time>=birds){
      if(light.night<.5 && weather[1]+weather[3]<.42 && season!==3)
        mix.play('chirp',.118,Math.random()*1.55-.77,.83+.4*Math.random(),0,true)
      birds=time+[5,9,15,12][season]+Math.random()*8
    }
    let nearest=0
    for(const [i,w] of walkers.entries()){
      const changed=feet[i]!==undefined && feet[i]!==w.stride
      feet[i]=w.stride
      if(!changed || w.speed<.24)continue
      const [x,y]=view.project(w.x,w.y,w.z)
      const pan=x*2/view.w-1
      const weight=w.speed*Math.max(0,1-Math.hypot(pan,y*2/view.h-1)*.81)
      if(weight<=nearest)continue
      nearest=weight
      const ground=w.skate?'scrape':weather[3]>.42 || season===3?w.stride%2?'frost':'snow':w.stride%2?'boot':'foot'
      mix.play(ground,weight*(.079+.107*street)*(w.skate?1.52:1),pan,.84+.04*(i%6),0,true)
    }
    const meet=walkers[0].meeting && walkers[1].meeting
    if(!meeting && meet && street>.65)greet(1,-.12,.15)
    meeting=meet
  }
  function frame(room,t,show,street,light,weather,view,paused){
    const here=show!==null?'flight':room
    const local=show??t,still=paused && show===null
    if(location!==here || muted!==still){
      if(mix?.enabled){
        mix.cut()
        if(location!==undefined && here!=='flight' && location!=='flight' && here!==location){
          mix.play(here?'door':'door2',.21,0,1.08)
          if(here)mix.chime([88,91],.042,.059,-.23)
        }
      }
      location=here;muted=still
      previous=here==='flight'?-.01:undefined
      feet=[];info()
    }
    const position=piano.frame(here==='piano',still,mix)
    if(mix?.enabled){
      mix.environment({room:here==='flight'?null:room,show:show!==null,light,weather,street,season,view})
      if(!still && here && here!=='piano' && previous!==undefined)cues(here,previous,local,mix.play,mix.chime)
      previous=local
    }
    return position??t
  }
  return {changeSeason,greet,magic,frame,streetLife}
}
