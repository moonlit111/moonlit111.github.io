import {mixer} from './audio.js'
import {concert} from './concert.js'
import {cues} from './cues.js'
import {glyph} from './icons.js'

const $=id=>document.getElementById(id)
const voices=['giggle','smile','chuckle','laugh','ah','eh','wah']
export function soundscape(report,redraw,resume){
  const button=$('music'),open=$('mix-open'),menu=$('mixer')
  const sliders=menu.querySelectorAll('input')
  const error=$('audio-error')
  function showError(text){
    error.querySelector('span').textContent=text
    error.hidden=false
    if(menu.hidden)report(text)
  }
  $('retry-audio').onclick=()=>{
    if(mix?.enabled)enable(false)
    enable(true)
  }
  let mix,season=2,location,previous,lastVoice=-1,lastMagic=-1,birds=0
  let feet=[],meeting=false,muted=false,night=false,lastHour,climate='',flakes=0
  const soundtrack=()=>season+(night?4:0)
  const piano=concert(enable,redraw,()=>{
    resume()
    // Start on the play/import gesture even if the next frame is deferred.
    piano.frame(true,false,mix)
  })
  function info(){
    const name=night?["Dryad’s Dream","Moongate","Moonlit Mirage","First Snow"][season]:
      'Quiet Village '+[1,2,4,3][season]
    $('now-playing').textContent=!mix?.enabled?'声音已关闭':location==='piano'?'钢琴演奏':
      (night?'夜':'日')+' · '+climate+' · '+name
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
    if(on)error.hidden=true
    if(!mix){
      try{mix=mixer(new AudioContext(),showError)}
      catch{showError('设备未启用音频');return false}
      for(const s of sliders)mix.level(s.dataset.bus,s.value/100)
    }
    if(mix.enabled===on){
      if(on && mix.ctx.state!=='running')mix.ctx.resume()
      return on
    }
    piano.stop()
    piano.retry()
    mix.enable(on,soundtrack(),location==='piano')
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
    if(mix?.enabled && location!=='piano')mix.season(soundtrack())
    info()
  }
  let lastHover=-1,lastClick=-1
  const pitches=[72,74,76,79,81,84,86,88]
  function point(index,pan=0){
    if(!mix?.enabled || !index)return
    const t=mix.ctx.currentTime
    if(t-lastHover<.138 || t-lastClick<.18)return
    lastHover=t
    mix.chime([pitches[index-1]??79],.024,0,pan,true)
  }
  const labels='#sites a,#page a,#page button,#street-tools a,#seasons button,#houses a'
  for(const event of ['pointerover','focusin'])document.addEventListener(event,e=>{
    if(e.pointerType==='touch')return
    const el=e.target.closest(labels)
    if(!el || el.closest('#houses') || (e.relatedTarget instanceof Node && el.contains(e.relatedTarget)))return
    point(1+[...el.parentElement.children].indexOf(el))
  })
  document.addEventListener('click',e=>{
    if(!mix?.enabled)return
    const el=e.target.closest('a,button')
    if(!el || el.id==='music' || el.closest('#instrument'))return
    const back=el.matches('#leave,#close,#mix-close,#clock-close,.post-back')
    const house=el.closest('#houses') || el.getAttribute('href')?.startsWith('#projects/')
    const t=mix.ctx.currentTime
    if(t-lastClick<.062)return
    lastClick=t
    const notes=back?[79,72]:house?[72,79,84]:el.closest('#seasons')?[76,83,88]:
      el.matches(labels)?[76,83]:el.id==='labels'?[79,86]:[72]
    mix.chime(notes,notes.length>1?.054:.029,.054,0,true)
  },true)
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
      const morning=light.hour>=5 && light.hour<9
      birds=time+(morning?3.5:[6,9,15,12][season])+Math.random()*(morning?3:7)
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
  function background(hour,[cloud,rain,fog,snow],here){
    const dark=hour<5.5 || hour>=19.5
    const label=rain>.4?'雨':snow>.4?'雪':fog>.52?'雾':cloud>.4?'多云':'晴'
    if(dark!==night || label!==climate){
      night=dark;climate=label
      if(mix?.enabled && here!=='piano')mix.season(soundtrack())
      info()
    }
    const h=Math.floor(hour)
    if(mix?.enabled && !here){
      if(lastHour!==undefined && lastHour!==h && h%6===0 && hour-h<.06)mix.toll(h)
      const now=mix.ctx.currentTime
      if(snow>.18 && now>flakes){
        mix.play('scrape',.189*snow,Math.random()*1.7-.85,.41+.38*Math.random(),0,true)
        flakes=now+.9+Math.random()*1.24
      }
    }
    lastHour=h
  }
  let finishedAt
  function frame(room,t,show,street,light,weather,view,paused){
    const here=show!==null?'flight':room
    background(light.hour,weather,here)
    const local=show??t,still=paused && show===null
    if(location!==here || muted!==still){
      if(mix?.enabled){
        mix.cut()
        if(location==='piano' && here!=='piano')mix.season(soundtrack())
        if(location!==undefined && here!=='flight' && location!=='flight' && here!==location){
          mix.play(here?'door':'door2',.21,0,1.08)
          if(here && mix.ctx.currentTime-lastClick>.39)mix.chime([76,83,88],.055,.061,-.14)
        }
      }
      location=here;muted=still
      previous=here==='flight'?-.01:undefined
      feet=[];info()
    }
    const position=piano.frame(here==='piano'||here==='hall',still,mix)
    if(here==='hall'){
      light.recital=position
      if(position!==undefined && !piano.performing){
        finishedAt??=t
        light.encore=t-finishedAt
      }else finishedAt=undefined
    }
    if(mix?.enabled){
      mix.environment({room:here==='flight'?null:piano.performing?'piano':room,show:show!==null,light,weather,street,season,view,still})
      if(!still && here && here!=='piano' && previous!==undefined)cues(here,previous,local,mix.play,mix.chime)
      previous=local
    }
    return position??t
  }
  return {changeSeason,greet,magic,point,frame,streetLife,venue:piano.venue,
    get songCues(){return piano.songCues}}
}
