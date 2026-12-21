import {glyph} from './icons.js'

const cycle=1440
const pad=n=>String(n).padStart(2,'0')
function band(a,b,value){
  const t=Math.max(0,Math.min(1,(value-a)/(b-a)))
  return t*t*(3-2*t)
}

// Noon is the tip of the solar arc. All weights are continuous at midnight.
export function daylight(minutes){
  const hour=minutes/60
  const elevation=Math.cos((hour-12)*Math.PI/12)
  const day=band(-.04,.5,elevation)
  const night=1-band(-.67,-.05,elevation)
  const dusk=1-day-night
  const lamps=1-band(-.09,.24,elevation)
  // Reuse the depth map for several in-game minutes between solar positions.
  const angle=(Math.round(minutes/4)*4-360)*Math.PI/720
  return {hour,day,night,dusk,lamps,shadow:[1.1*Math.cos(angle),.65-.38*Math.sin(angle)]}
}

// The cutaway buildings receive light through their west-facing window.
export const windowDirection=([x,z])=>[1.29+.48*z,-.547*x]

export function academyClock(redraw,resume){
  const $=id=>document.getElementById(id)
  const clock=$('clock'),panel=$('almanac'),slider=$('timeline'),icon=clock.querySelector('canvas')
  const rates=panel.querySelectorAll('[data-rate]')
  let minutes=Number(slider.value),rate=1,previous,displayed,phase,frozen
  function setOpen(open){
    panel.hidden=!open
    clock.setAttribute('aria-expanded',open)
  }
  clock.onclick=()=>setOpen(panel.hidden)
  function close(){setOpen(false);clock.focus({preventScroll:true})}
  $('clock-close').onclick=close
  const dismiss=e=>{if(!$('timepiece').contains(e.target))setOpen(false)}
  window.addEventListener('pointerdown',dismiss)
  window.addEventListener('focusin',dismiss)
  window.addEventListener('keydown',e=>{
    if(!panel.hidden && e.key==='Escape'){
      e.stopImmediatePropagation()
      close()
    }
  })
  function update(){
    const m=Math.floor(minutes)
    if(displayed===m)return
    displayed=m
    const h=Math.floor(m/60)
    const value=pad(h)+':'+pad(m%60)
    $('hour').textContent=value
    slider.value=m
    slider.setAttribute('aria-valuetext',value)
    const [label,art]=h<5?['深夜','moon']:h<8?['清晨','sunrise']:
      h<11?['上午','sun']:h<14?['正午','sun']:h<17?['午后','sun']:
      h<20?['黄昏','sunset']:['夜晚','moon']
    clock.setAttribute('aria-label','学院时间 '+value+' '+label+'，调整时间')
    if(label!==phase){
      phase=label
      $('phase').textContent=label
      glyph(icon,art)
    }
  }
  function pace(){
    const value=frozen?0:rate
    for(const button of rates)button.setAttribute('aria-pressed',Number(button.dataset.rate)===value)
    $('pace').textContent=({0:'已定格',1:'12 分钟一天',5:'144 秒一天',20:'36 秒一天','-1':'跟随本地'})[value]
  }
  function select(speed){
    rate=speed
    if(rate!==0)resume()
    previous=undefined
    pace()
    redraw()
  }
  function seek(value){
    minutes=value
    select(0)
    update()
  }
  slider.oninput=()=>seek(Number(slider.value))
  for(const button of panel.querySelectorAll('[data-hour]'))button.onclick=()=>seek(Number(button.dataset.hour)*60)
  for(const button of rates)button.onclick=()=>select(Number(button.dataset.rate))
  function reset(){previous=undefined}
  document.addEventListener('visibilitychange',reset)
  window.addEventListener('hashchange',reset)
  $('panel').addEventListener('close',reset)
  // Use elapsed real seconds, independent of the renderer's capped animation delta.
  function tick(now,paused){
    if(frozen!==paused){frozen=paused;pace()}
    if(!paused){
      if(rate===-1){
        const date=new Date()
        minutes=date.getHours()*60+date.getMinutes()+date.getSeconds()/60
      }else if(previous!==undefined)minutes=(minutes+(now-previous)*rate/500)%cycle
    }
    previous=paused?undefined:now
    update()
    return daylight(minutes)
  }
  return {tick,reset}
}
