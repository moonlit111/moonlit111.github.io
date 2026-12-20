import {renderer,camera} from './render.js'
import {effects,music} from './effects.js'
import {paintIcons,glyph} from './icons.js'
import {initPages} from './pages.js'

const $=id=>document.getElementById(id)
paintIcons()
initPages()
const world=$('world'),canvas=$('scene'),overlay=$('effects')
const markers=[...$('sites').children],seasons=[...$('seasons').children]
markers.forEach(el=>el.append(document.createElement('i')))
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max))
const icons=(id,name,title)=>{
  const el=$(id)
  glyph(el.querySelector('canvas'),name)
  el.title=title
  el.setAttribute('aria-label',title)
}
let messageTimer
function say(text){
  $('message').textContent=text
  clearTimeout(messageTimer)
  messageTimer=setTimeout(()=>$('message').textContent='',2400)
}
const sound=music()
$('music').onclick=()=>{
  const playing=sound.toggle(()=>season)
  icons('music',playing?'notes':'silent',playing?'关闭音乐':'开启音乐')
  $('music').setAttribute('aria-pressed',playing)
}
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function updateMotion(){
  icons('motion',paused?'play':'pause',paused?'播放动画':'暂停动画')
  document.body.classList.toggle('paused',paused)
}
updateMotion()
$('motion').onclick=()=>{paused=!paused;updateMotion();dirty=true}
$('labels').onclick=()=>{
  const show=$('sites').hidden
  $('sites').hidden=!show
  icons('labels','eye',show?'隐藏入口':'显示入口')
  $('labels').setAttribute('aria-pressed',show)
  dirty=true
}
const sky=new Image()
sky.src='assets/sky.webp'
let gpu
try{gpu=renderer(canvas)}catch(error){console.error(error)}
let cpu
if(!gpu){
  const {software}=await import('./software.js')
  const fallback=document.createElement('canvas')
  fallback.id='scene'
  canvas.replaceWith(fallback)
  cpu=software(fallback)
}
const fx=effects(overlay)
const defaults=()=>({yaw:-.236,tilt:.54,zoom:1,focus:[0,10.4,27]})
let state=defaults(),time=1,last=0,dirty=true,w,h,base,view,ready=false
let season=2,quality=2
try{
  const saved=localStorage.getItem('moonlit-season')
  if(['0','1','2','3'].includes(saved))season=Number(saved)
}catch{}
const sizes=[220,385,Infinity]
function resize(){
  const ratio=world.clientWidth/world.clientHeight
  // Snap each source pixel to a whole square of physical display pixels.
  const dpr=window.devicePixelRatio || 1
  const side=sizes[quality]
  const target=Math.min(side*1.62,side/Math.min(1,ratio))
  const step=quality===2?1:Math.max(1,Math.round(world.clientHeight*dpr/target))
  h=Math.ceil(world.clientHeight*dpr/step)
  w=Math.ceil(world.clientWidth*dpr/step)
  for(const layer of world.querySelectorAll('canvas')){
    layer.style.width=w*step/dpr+'px'
    layer.style.height=h*step/dpr+'px'
  }
  base=Math.min(h/78,w/(ratio<.65?91:99))
  ;(gpu||cpu).resize(w,h)
  // Particle sprites retain their own pixel grid, independent of geometry.
  const fxStep=Math.max(1,Math.round(world.clientHeight*dpr/420))
  overlay.width=Math.ceil(world.clientWidth*dpr/fxStep)
  overlay.height=Math.ceil(world.clientHeight*dpr/fxStep)
  overlay.style.width=overlay.width*fxStep/dpr+'px'
  overlay.style.height=overlay.height*fxStep/dpr+'px'
  dirty=true
}
window.addEventListener('resize',resize)
$('quality').onclick=()=>{
  quality=(quality+1)%3
  const text='像素精细度 · '+['复古','标准','原生高清'][quality]
  $('quality').title=text
  say(text)
  resize()
}
function seasonTo(i,show=true){
  season=i
  ;(gpu||cpu).load(i,sky)
  seasons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
  if(show && !paused)fx.trigger(.5,.6,i,true)
  try{localStorage.setItem('moonlit-season',String(i))}catch{}
  dirty=true
}
seasons.forEach((b,i)=>b.onclick=()=>{if(ready && i!==season)seasonTo(i)})
function reset(){
  state=defaults();dirty=true
}
$('reset').onclick=reset
function zoom(factor,x=.5,y=.5){
  const before=state.zoom
  state.zoom=clamp(state.zoom*factor,.22,24)
  const delta=(1/before-1/state.zoom)/base
  translateFocus((x-.5)*w*delta,((.5-y)*h+base*1.4)*delta)
  dirty=true
}
function translateFocus(horizontal,vertical){
  if(!view)return
  const limits=[60,43,59]
  state.focus=state.focus.map((p,i)=>{
    const center=i===2?27:0
    return clamp(p+view.right[i]*horizontal+view.up[i]*vertical,center-limits[i],center+limits[i])
  })
}
function pivot(){
  if(!gpu || !ready || !view || state.zoom<1.4)return
  const distance=gpu.pivot(view)
  state.focus=state.focus.map((p,i)=>p+view.depth[i]*distance)
}
$('near').onclick=()=>zoom(1.3)
$('far').onclick=()=>zoom(1/1.3)
function move(x,y,pan){
  if(pan){
    translateFocus(-x*w/(state.zoom*base),y*h/(state.zoom*base))
  }else{
    state.yaw-=x*4.2
    state.tilt=clamp(state.tilt+y*2.35,.055,1.48)
  }
  dirty=true
}
const pointers=new Map()
let travel=0
world.oncontextmenu=e=>e.preventDefault()
world.onpointerdown=e=>{
  if(!pointers.size && e.button===0 && !e.shiftKey)pivot()
  world.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,[e.clientX,e.clientY])
  travel=pointers.size===1?0:99
}
world.onpointermove=e=>{
  const id=e.pointerId
  if(!pointers.has(id))return
  const [x,y]=pointers.get(id),dx=e.clientX-x,dy=e.clientY-y
  travel+=Math.hypot(dx,dy)
  pointers.set(id,[e.clientX,e.clientY])
  if(travel<3)return
  const width=world.clientWidth,height=world.clientHeight
  if(pointers.size===1)move(dx/width,dy/height,e.buttons!==1 || e.shiftKey)
  else{
    const [u,v]=[...pointers].find(([k])=>k!==id)[1]
    const before=Math.hypot(x-u,y-v),after=Math.hypot(e.clientX-u,e.clientY-v)
    if(before>8 && after>8)zoom(after/before,(x+u)/2/width,(y+v)/2/height)
    move(dx/2/width,dy/2/height,true)
  }
}
world.onpointerup=e=>{
  if(travel<5 && !paused && e.button===0)fx.trigger(e.clientX/world.clientWidth,e.clientY/world.clientHeight,season)
  pointers.delete(e.pointerId)
}
world.onlostpointercapture=world.onpointercancel=e=>pointers.delete(e.pointerId)
world.addEventListener('wheel',e=>{
  e.preventDefault()
  zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1),-300,300)*.0015),e.clientX/world.clientWidth,e.clientY/world.clientHeight)
},{passive:false})
window.addEventListener('keydown',e=>{
  if($('panel').open||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key.startsWith('Arrow') && !e.repeat && !e.shiftKey)pivot()
  switch(e.key){
    case 'ArrowRight':move(.04,0,e.shiftKey);break
    case 'ArrowLeft':move(-.04,0,e.shiftKey);break
    case 'ArrowDown':move(0,.04,e.shiftKey);break
    case 'ArrowUp':move(0,-.04,e.shiftKey);break
    case 'Home':reset();break
    case '+':case '=':zoom(1.2);break
    case '-':zoom(1/1.2);break
    default:return
  }
  e.preventDefault()
})

const sites=[[-28,12,22],[0,20,37],[28,11,22]]
function placeLabels(){
  if($('sites').hidden)return
  const width=world.clientWidth,height=world.clientHeight
  const occupied=[]
  for(const i of [1,0,2]){
    const el=markers[i],[u,v]=view.project(...sites[i])
    const r=el.offsetWidth/2+8,b=el.offsetHeight+12
    const x=clamp(u*width/w,r,width-r)
    let y=clamp(v*height/h-14,b+height*.145,height-123)
    const minY=Math.max(60,b+height*.12),maxY=height-(height<560?66:109)
    const start=clamp(y,minY,maxY)
    for(const dy of [0,b,-b,2*b,-2*b,3*b,-3*b]){
      y=clamp(start+dy,minY,maxY)
      if(!occupied.some(([a,c,d])=>Math.abs(a-x)<r+d&&Math.abs(c-y)<b-1))break
    }
    occupied.push([x,y,r])
    el.style.left=Math.round(x)+'px'
    el.style.top=Math.round(y)+'px'
  }
}
function tick(now){
  requestAnimationFrame(tick)
  const dt=Math.min(.09,(now-last)/1000)
  if(!ready||(!dirty && (paused || $('panel').open || dt<1/31)))return
  last=now
  if(!paused)time+=dt
  if(dirty){
    view=camera(w,h,state.yaw,state.tilt,base*state.zoom,w*.5,h*.5+base*1.4,state.focus)
    placeLabels()
    cpu?.draw(view)
    dirty=false
  }
  gpu?.draw(view,time)
  const sx=overlay.width/w,sy=overlay.height/h
  const effectsView={...view,w:overlay.width,h:overlay.height,unit:view.unit*sy,project(...p){
    const [x,y]=view.project(...p)
    return [x*sx,y*sy]
  }}
  fx.draw(effectsView,time,paused?0:dt,season)
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false})
canvas.addEventListener('webglcontextrestored',()=>{
  gpu=renderer(canvas);resize();seasonTo(season,false);ready=true
})
await Promise.all([sky.decode(),document.fonts.ready])
if(!gpu){
  say('设备未启用 WebGL 2，已简化光影与人物动画')
}
resize()
seasonTo(season,false)
ready=true
requestAnimationFrame(tick)
