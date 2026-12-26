import {tournament,match} from './gomoku.js'
import {mosaic,placement} from './beads.js'
import {pickBase,fittingSpot} from './actors.js'
import {islands} from './islands.js'
import {excursions} from './visitor.js'
import {speakerBase} from './residents.js'
import {dialogue} from './dialogue.js'
import {dimensions} from './rooms.js'
import {castleNav,castleView} from './castleNav.js'
import {castleRoute,castleEntrance,inHall,inTower,sharesRecital} from './castleMap.js'
import {entranceDuration,partnerDuration} from './grand.js'
import {piece} from './keyboard.js'
import {forecast} from './weather.js'
import {academyClock} from './clock.js'
import {software} from './software.js'
import {launch} from './flight.js'
import {renderer,camera,zoomFocus} from './render.js'
import {effects} from './effects.js'
import {soundscape} from './sound.js'
import {paintIcons,glyph} from './icons.js'
import {initPages,projects} from './pages.js'
import {streetView,cameraPath,passage,signs} from './street.js'

const $=id=>document.getElementById(id)
const version=new URL(import.meta.url).search
// A previously cached entry page can still point at an earlier deployment.
// Check headers only. A tab that stays open should also see a new release.
function watchRelease(){
  const stamp=Number(new URLSearchParams(version).get('v'))
  if(!stamp || !location.hostname.endsWith('.github.io'))return
  const link=$('update')
  let lastCheck=0,interacted=false
  const mark=()=>{interacted=true}
  window.addEventListener('pointerdown',mark,{once:true})
  window.addEventListener('keydown',mark,{once:true})
  window.addEventListener('drop',mark,{once:true})
  async function check(first){
    if(document.hidden || !link.hidden || Date.now()-lastCheck<15000)return
    lastCheck=Date.now()
    const url=new URL(location.href)
    url.searchParams.set('check',lastCheck)
    try{
      const response=await fetch(url,{method:'HEAD',cache:'no-store'})
      const next=Math.floor(Date.parse(response.headers.get('last-modified'))/1000)
      if(!response.ok || !(next>stamp))return
      url.searchParams.delete('check')
      if(Number(url.searchParams.get('v'))>=next)return
      url.searchParams.set('v',next)
      if(first && !interacted && performance.now()<3000)location.replace(url)
      else{
        const refresh=()=>{
          url.hash=location.hash
          link.href=url
        }
        refresh()
        link.hidden=false
        window.addEventListener('hashchange',refresh)
      }
    }catch{} // Keep the loaded version usable during a network interruption.
  }
  check(true)
  setInterval(()=>check(false),180000)
  document.addEventListener('visibilitychange',()=>check(false))
  window.addEventListener('pageshow',e=>{if(e.persisted)check(false)})
}
watchRelease()
paintIcons()
const talk=dialogue($('dialogue'))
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
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function updateMotion(){
  icons('motion',paused?'play':'pause',paused?'播放动画':'暂停动画')
  document.body.classList.toggle('paused',paused)
}
updateMotion()
let dirty=true
const sound=soundscape(say,()=>{dirty=true},()=>{paused=false;updateMotion();clock.reset();dirty=true})
const weather=forecast(()=>{dirty=true})
const clock=academyClock(()=>{dirty=true},()=>{paused=false;updateMotion()})
$('motion').onclick=()=>{paused=!paused;updateMotion();clock.reset();dirty=true}
$('labels').onclick=()=>{
  if(castle.current){
    const nav=$('castle-actions')
    nav.hidden=!nav.hidden
    icons('labels','eye',nav.hidden?'显示入口':'隐藏入口')
    $('labels').setAttribute('aria-pressed',!nav.hidden)
    $('recital').hidden=true
    dirty=true
    return
  }
  if(room){
    const hidden=$('room-info').classList.toggle('concealed')
    icons('labels','eye',hidden?'显示简介':'隐藏简介')
    $('labels').setAttribute('aria-pressed',!hidden)
    dirty=true
    return
  }
  const nav=street?$('houses'):$('sites')
  const show=nav.hidden
  nav.hidden=!show
  if(!street)$('excursions').hidden=!show
  icons('labels','eye',show?'隐藏入口':'显示入口')
  $('labels').setAttribute('aria-pressed',show)
  dirty=true
}
const sky=new Image()
sky.src='assets/sky.webp'+version
let gpu
try{gpu=renderer(canvas)}catch(error){console.error(error)}
let cpu
if(!gpu){
  const fallback=document.createElement('canvas')
  fallback.id='scene'
  canvas.replaceWith(fallback)
  cpu=software(fallback)
}
let showStart=null,lastCpu=0
const tour=excursions(visit,scenery=>{
  if(!ready || street)return
  dissolve?.remove();dissolve=null
  if(scenery)homes=loadScene()
  else (gpu||cpu).dress(tour.outfit)
  dirty=true
},()=>{dirty=true})
const loadScene=(id=null)=>(gpu||cpu).load(season,sky,id,tour.outfit)
function stopFlight(){
  if(showStart===null)return
  showStart=null
  $('egg').setAttribute('aria-pressed','false')
  $('flight').hidden=true
  document.body.classList.remove('flying')
  if(room)loadScene(room)
  dirty=true
}
$('egg').onclick=()=>{
  if(!ready)return
  if(showStart!==null){stopFlight();return}
  dissolve?.remove();dissolve=null
  if(room)loadScene()
  talk.reset()
  const layer=$('flight')
  layer.width=overlay.width;layer.height=overlay.height
  layer.hidden=false
  $('egg').setAttribute('aria-pressed',true)
  document.body.classList.add('flying')
  showStart=performance.now()
  dirty=true
}
window.addEventListener('hashchange',stopFlight)
window.addEventListener('resize',stopFlight)
const fx=effects(overlay)
const defaults=()=>({yaw:-.236,tilt:.54,zoom:1,focus:[0,7.85,25]})
let state=defaults(),time=1,last=0,w,h,base,view,ready=false
let season=2,quality=2
let room=null,streetViewBeforeRoom=null,arrival=0
let castlePan=null,follow=null,lastScore
let excursion=null
function destination(target){
  if(!target)return defaults()
  if(target==='students'){
    return {yaw:-.162,tilt:.739,zoom:Math.min(w/5.28/base,h/4.53/base,24),focus:[0,1.474,fittingSpot]}
  }
  const {x,y,z,yaw,tilt,aim,span}=target
  return {yaw,tilt,zoom:Math.min(w/(span*.897),h/(span*1.079))/base,focus:[x,y+aim,z]}
}
function visit(target){
  if(!ready||street||showStart!==null)return
  manualCamera()
  highlight(0)
  talk.reset()
  tour.select(target)
  const to=destination(target)
  if(paused)state=to
  else{
    // Pull back when travelling directly between two close-ups.
    const distance=Math.hypot(state.focus[0]-to.focus[0],state.focus[2]-to.focus[2])
    const pull=Math.min(1,distance/60)*Math.max(0,Math.min(state.zoom,to.zoom)-1)
    excursion={from:structuredClone(state),to,pull,start:performance.now()}
  }
  dirty=true
}
const concertView=$('recital-view'),insideView=$('inside-piano')
let insidePiano=false
function manualCamera(inspect=false){
  castlePan=follow=null;arrival=0
  excursion=null
  if(insidePiano!==inspect){
    insidePiano=inspect
    insideView.setAttribute('aria-pressed',inspect)
    insideView.textContent=inspect?'看琴台':'看内部'
  }
  if(concertView.getAttribute('aria-pressed')==='true'){
    concertView.setAttribute('aria-pressed','false')
    concertView.textContent='看全场'
  }
}
const duetView=[-.25,.605,10.4,2.4,1.1,-2.61,7.83]
const soloView=[-.09,.575,11.75,2.626,.135,-2.271,8.8]
function pianoInterior(){
  // Leave room for the score panel beside the bass strings, or above
  // them on a phone. Convert CSS pixels to the current render resolution.
  const panel=$('recital').getBoundingClientRect()
  const params=[-.973,.843,6.23,2.85,-.77,-.87,5.86]
  if(w<h){
    const scale=h/world.clientHeight
    const top=Math.min(.47*h,Math.max(320,panel.bottom)*scale)
    const bottom=$('castle-actions').getBoundingClientRect().top*scale || h
    const target=castleView(params,w,Math.max(h*.3,bottom-top)*1.2,base)
    target.focus[1]+=(top+bottom-h)/2/(target.zoom*base*Math.cos(target.tilt))
    return target
  }
  const left=Math.min(w*.39,panel.right*w/world.clientWidth)
  const right=left*.22
  const target=castleView(params,w-left-right,h,base)
  const shift=(left-right)/2/(target.zoom*base)
  target.focus[0]-=Math.cos(target.yaw)*shift
  target.focus[2]+=Math.sin(target.yaw)*shift
  return target
}
function pianoCamera(wide,inspect){
  manualCamera(inspect)
  const target=wide?[-.027,.371,55.8,5.78,0,.62,33]:piece.duet?duetView:soloView
  castlePan={from:state,to:inspect?pianoInterior():castleView(target,w,h,base),start:performance.now()}
  if(wide){
    concertView.setAttribute('aria-pressed','true')
    concertView.textContent='看琴台'
  }
  dirty=true
}
concertView.onclick=()=>pianoCamera(concertView.getAttribute('aria-pressed')!=='true',false)
insideView.onclick=()=>pianoCamera(false,!insidePiano)
function hallCamera(now,score){
  // Both the bow and the dolly use the transport clock, including pauses.
  if(!insidePiano&&inHall(room)&&score<0 && (lastScore===undefined||score<lastScore-.08)){
    manualCamera()
    follow=state
  }
  if(score===undefined)follow=null
  lastScore=score
  if(follow && score!==undefined){
    const entrance=castleView([-.34,.416,13.75,2.43,-.68,-3.22,9.5],w,h,base)
    const keyboard=castleView(soloView,w,h,base)
    const cue=piece.cue,lead=score+cue.change
    const bench=castleView(duetView,w,h,base)
    if(piece.motion){
      const balcony=castleView([.11,.28,45,8.5,0,9,24],w,h,base)
      const stairs=castleView([-.07,.42,32,5,0,5,19],w,h,base)
      const band=castleView([-.09,.47,19,2.76,0,1.92,12],w,h,base)
      state=score< -16?cameraPath(follow,balcony,clamp((score+20)/4,0,1)):
        score< -8?cameraPath(balcony,stairs,(score+16)/8):
        cameraPath(stairs,band,clamp((score+8)/8,0,1))
      if(score>=115){
        const wide=castleView([.06,.53,31,3,0,-2.5,23],w,h,base)
        state=cameraPath(band,wide,clamp((score-115)/4,0,1))
      }
    }else if(lead<0)state=lead< -3.6?cameraPath(follow,entrance,clamp((lead+entranceDuration)/2.74,0,1))
      :cameraPath(entrance,cue.join?bench:keyboard,clamp((lead+3.6)/3.6,0,1))
    else if(cue.change){
      const age=score+partnerDuration
      const start=cue.first?bench:follow
      const aisle=castleView([-.17,.555,13.8,2.05,1,-3.59,10.6],w,h,base)
      state=age<1?cameraPath(start,bench,age):age<3?cameraPath(bench,aisle,(age-1)/2):
        cameraPath(aisle,piece.duet?bench:keyboard,clamp((age-5)/3.6,0,1))
    }else state=keyboard
    if(score>=0&&(!piece.motion||score>=piece.duration))follow=null
  }else if(castlePan){
    const t=paused?1:clamp((now-castlePan.start)/1380,0,1)
    state=cameraPath(castlePan.from,castlePan.to,t)
    if(t===1)castlePan=null
  }else return
  view=camera(w,h,state.yaw,state.tilt,base*state.zoom,w*.5,h*.5,state.focus)
  dirty=true
}
let street=false,flight=null,homes,hover=0,streetLight=0
let returnView=defaults(),lastHit=0,hoverRequest=0
const houseSigns=signs($('houses'),projects,highlight)
const castle=castleNav(highlight,(color,x,y,wish)=>{
  if(paused){say('动画已暂停');return}
  fx.trigger(x,y,color)
  if(wish)fx.wish()
  sound.magic(x*2-1)
},say)
function highlight(id){
  hoverRequest++
  if(id===hover)return
  const redraw=room || (hover>0&&hover<pickBase) || (id>0&&id<pickBase)
  hover=id
  if(id && id<pickBase)sound.point(id,id<5?-.22:.22)
  if(room==='escape'){
    for(const a of $('room-info').querySelectorAll('[data-door]'))a.classList.toggle('active',Number(a.dataset.door)===id)
  }else if(castle.current)castle.highlight(id)
  else houseSigns.highlight(id)
  world.classList.toggle('point',id>0)
  if(redraw)dirty=true
}
function pick(e,mode){
  if(flight || !ready || !view || showStart!==null)return 0
  const x=Math.floor(e.clientX*w/world.clientWidth),y=Math.floor(e.clientY*h/world.clientHeight)
  if(gpu && mode==='press')return gpu.capture(x,y)
  if(gpu && mode==='hover'){
    const request=++hoverRequest
    gpu.capture(x,y,id=>{
      if(request===hoverRequest && !pointers.size && !flight && showStart===null)highlight(activePick(id))
    })
    return
  }
  const id=(gpu||cpu).hit(x,y)
  return activePick(id)
}
function activePick(id){
  if(!room && islands.some(island=>island.id===id))return street?0:id
  return (street||id===castleEntrance||id>=pickBase)?id:0
}
function roomView(){
  if(castle.current)return castleView(room,w,h,base)
  const portrait=w/h<1.08
  const [width,depth,height]=dimensions[room]
  const span=(width*.82+depth*.58)*4+8
  const rise=(width*.58+depth*.82)*2.12+height*3.4+9
  const unit=portrait?Math.min(w/span,h/(rise*1.49)):Math.min(w*.64/span,h/rise)
  const tilt=room==='gomoku'?.726:room==='beads'?.745:room==='pinball'?.61:.56
  return {yaw:room==='escape'?-.43:-.61,tilt,zoom:unit/base,focus:[2*(width-9),2*height-.9,41-2*depth]}
}
const boards={gomoku:tournament,beads:mosaic}
const nextBoard={gomoku:0,beads:0}
let boardOffset=0
function chooseBoard(enter=false){
  if(!boards[room])return
  const {start,item,next}=boards[room](nextBoard[room])
  // Show an active table on entry. A manual change starts from scratch
  // unless motion is paused, when we preview the new board instead.
  const preview=enter || paused ? (room==='gomoku'?.47:.73) : 0
  boardOffset=start+Math.max(.001,item.finish*preview)-time
  nextBoard[room]=next
  dirty=true
}
function describeBoard(local){
  const {item,elapsed,next}=boards[room](local)
  nextBoard[room]=next
  const status=document.querySelector('#activity span')
  if(!status)return
  let label
  if(room==='beads'){
    const placed=item.teams.reduce((n,team)=>{
      const {index,u}=placement(elapsed,team)
      return n+index+Number(u>=.687)
    },0)
    label=item.pattern.name+' · '+placed+' / '+item.pattern.dots.length
  }else{
    const {i,e,u,end,moves}=match(local)
    const turn=end>=0?(moves.length%2?'黑方胜':'白方胜'):(e<0?'黑':'白')+(u===0?'方思考':'方落子')
    label=turn+' · 第 '+Math.min(i+1,moves.length)+' 手'
  }
  if(status.textContent!==label)status.textContent=label
}
function changeScene(active,nextRoom){
  dissolve?.remove();dissolve=null
  stopFlight()
  talk.reset()
  if((tour.current || excursion) && active){
    tour.select(null)
    manualCamera()
    state=defaults()
  }
  if(room!==nextRoom){
    highlight(0)
    manualCamera()
    if((inHall(room)&&inHall(nextRoom))||(inTower(room)&&inTower(nextRoom))){
      room=nextRoom
      castle.select(room)
      $('labels').setAttribute('aria-pressed',true)
      icons('labels','eye','隐藏入口')
      castlePan={from:state,to:roomView(),start:performance.now()}
      dirty=true
      return
    }
    if(!sharesRecital(nextRoom))lastScore=undefined
    if(!room)streetViewBeforeRoom=street&&!flight?structuredClone(state):streetView(w,h,base)
    if(!street)goToStreet(true)
    flight=null
    document.body.classList.remove('travel')
    const previousRoom=room
    const leavingCastle=castle.current&&!nextRoom&&!active
    room=nextRoom
    fx.reset()
    if(!(sharesRecital(room)&&sharesRecital(previousRoom)))sound.venue(sharesRecital(room)?'hall':room)
    chooseBoard(true)
    document.body.classList.toggle('inside',!!room)
    $('leave').textContent=room?'‹ 回到项目街':'‹ 返回学院'
    castle.select(room)
    $('houses').hidden=!!room
    $('room-info').classList.remove('concealed')
    $('labels').setAttribute('aria-pressed',true)
    icons('labels','eye',room&&!castle.current?'隐藏简介':'隐藏入口')
    const anchors=loadScene(room)
    if(!room)homes=anchors
    state=room?roomView():structuredClone(streetViewBeforeRoom)
    streetLight=room?0:1
    if(leavingCastle){
      goToStreet(false,true)
      streetLight=0
    }
    arrival=paused?0:performance.now()
    if(!paused)world.animate([{opacity:.06},{opacity:1}],{duration:420,easing:'ease-out'})
    dirty=true
  }
  goToStreet(active)
}
function goToStreet(active,instant=false){
  if(active===street)return
  if(active && !flight)returnView=structuredClone(state)
  talk.reset()
  street=active
  highlight(0)
  document.body.classList.toggle('street',active)
  $('street-tools').hidden=!active
  $('houses').hidden=!active
  $('sites').hidden=false
  $('excursions').hidden=false
  $('labels').setAttribute('aria-pressed',true)
  icons('labels','eye','隐藏入口')
  const to=active?streetView(w,h,base):returnView
  const duration=active?1420:970
  const noAnimation=instant || paused || location.hash.startsWith('#projects/')
  if(noAnimation){
    flight=null
    state=structuredClone(to)
    streetLight=Number(active)
  }else{
    flight={from:structuredClone(state),to,duration,start:performance.now(),progress:0,dim:streetLight}
  }
  document.body.classList.toggle('travel',!!flight)
  dirty=true
}
$('leave').onclick=e=>{
  e.preventDefault()
  if(castle.current)location.hash=room==='hall'?'':'castle'
  else if(room)location.hash='projects'
  else location.hash=''
}
try{
  const saved=localStorage.getItem('moonlit-season')
  if(['0','1','2','3'].includes(saved))season=Number(saved)
}catch{}
const presets=['标准','中等清晰度','高清','极度高清']
function resize(preserve=false){
  const ratio=world.clientWidth/world.clientHeight
  const dpr=window.devicePixelRatio || 1
  const nativeW=Math.round(world.clientWidth*dpr),nativeH=Math.round(world.clientHeight*dpr)
  // Keep the new middle step distinct at all pixel densities. Protect small
  // screens from scaling the narrow axis all the way down to half size.
  const standard=clamp(360/Math.min(nativeW,nativeH),.5,.82)
  const ultra=clamp(Math.sqrt(8294400/(nativeW*nativeH)),1,2)
  const scale=Math.min([standard,(1+standard)/2,1,ultra][quality],(gpu?.limit||8192)/Math.max(nativeW,nativeH))
  w=Math.round(nativeW*scale);h=Math.round(nativeH*scale)
  for(const layer of world.querySelectorAll('canvas')){
    layer.style.width=layer.style.height='100%'
    layer.style.imageRendering=scale===1||scale===.5?'pixelated':'auto'
  }
  base=Math.min(h/89,w/(ratio<.65?135:137))
  ;(gpu||cpu).resize(w,h,quality===3)
  const button=$('quality')
  button.dataset.level=['SD','MD','HD','UHD'][quality]
  button.title='画质 · '+presets[quality]+' · '+w+' × '+h
  button.setAttribute('aria-label',button.title+'，切换至'+presets[(quality+1)%4])
  if(!preserve && room){manualCamera();state=roomView()}
  else if(!preserve && street){
    if(flight)flight.to=streetView(w,h,base)
    else state=streetView(w,h,base)
  }else if(!preserve && tour.current){
    excursion=null
    state=destination(tour.current)
  }
  overlay.style.imageRendering='pixelated'
  // Particle sprites retain their own pixel grid, independent of geometry.
  const fxStep=Math.max(1,Math.round(world.clientHeight*dpr/420))
  overlay.width=Math.ceil(world.clientWidth*dpr/fxStep)
  overlay.height=Math.ceil(world.clientHeight*dpr/fxStep)
  overlay.style.width=overlay.width*fxStep/dpr+'px'
  overlay.style.height=overlay.height*fxStep/dpr+'px'
  dirty=true
}
window.addEventListener('resize',()=>resize())
$('quality').onclick=()=>{
  quality=(quality+1)%4
  dissolve?.remove();dissolve=null
  resize(true)
  say($('quality').title)
}
let dissolve
function seasonTo(i,show=true,load=true){
  if(show && i===season)return
  if(show && !paused){
    const previous=document.createElement('canvas')
    previous.width=w;previous.height=h
    const ctx=previous.getContext('2d')
    ctx.drawImage(world.querySelector('#scene'),0,0)
    if(dissolve){
      ctx.globalAlpha=Number(getComputedStyle(dissolve).opacity)
      ctx.drawImage(dissolve,0,0)
      dissolve.remove()
    }
    dissolve=previous
    previous.className='season-veil'
    world.insertBefore(previous,overlay)
    const anim=previous.animate([{opacity:1},{opacity:.83,offset:.29},{opacity:0}],{duration:1380,easing:'ease-in-out',fill:'forwards'})
    anim.onfinish=()=>{
      if(dissolve===previous)dissolve=null
      previous.remove()
    }
  }
  season=i
  sound.changeSeason(i)
  if(load){
    const anchors=loadScene(room)
    if(!room)homes=anchors
  }
  seasons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))

  try{localStorage.setItem('moonlit-season',String(i))}catch{}
  dirty=true
}
seasons.forEach((b,i)=>b.onclick=()=>{if(ready && i!==season)seasonTo(i)})
function reset(){
  if(flight)return
  manualCamera()
  if(tour.current)tour.select(null)
  state=room?roomView():street?streetView(w,h,base):defaults();dirty=true
}
$('reset').onclick=reset
// Buttons and keyboard use the scene centre. The wheel also pans in the
// current view plane, without ever snapping the orbit to a surface depth.
function zoom(factor,from=state.zoom){
  if(flight)return
  dissolve?.remove();dissolve=null
  manualCamera(insidePiano)
  const min=inHall(room)?castleView('hall',w,h,base).zoom*.55
    :inTower(room)?castleView('tower',w,h,base).zoom*.71
    :room?roomView().zoom*.55:.22
  state.zoom=clamp(from*factor,min,24)
  dirty=true
}
$('near').onclick=()=>zoom(1.3)
$('far').onclick=()=>zoom(1/1.3)
function move(x,y,pan,from=state.focus){
  if(flight)return
  manualCamera(insidePiano)
  if(pan){
    if(!view)return
    const unit=state.zoom*base,limits=[60,43,59]
    state.focus=from.map((p,i)=>{
      const center=i===2?27:0
      const delta=(-x*w*view.right[i]+y*h*view.up[i])/unit
      // A zoom near a corner may put the focus beyond drag limits.
      // Allow a pan back into range without snapping on the first drag.
      return clamp(p+delta,Math.min(p,center-limits[i]),Math.max(p,center+limits[i]))
    })
  }else{
    state.yaw-=x*4.2
    if(castle.current)state.yaw=clamp(state.yaw,-1.38,room==='office'?.04:1.38)
    else if(room)state.yaw=clamp(state.yaw,-1.47,-.08)
    state.tilt=clamp(state.tilt+y*2.35,room?.15:.055,1.48)
  }
  dirty=true
}
const pointers=new Map()
let travel=0,pressed=0,pinch
function fingers(){
  const [[x,y],[u,v]]=pointers.values()
  return {x:(x+u)/2,y:(y+v)/2,span:Math.max(8,Math.hypot(x-u,y-v))}
}
function releasePointer(e){
  if(pointers.delete(e.pointerId))pinch=null
  if(!pointers.size)pressed=0
}
world.oncontextmenu=e=>e.preventDefault()
world.onpointerdown=e=>{
  if(flight || pointers.size>=2)return
  dissolve?.remove();dissolve=null
  hoverRequest++
  if(!pointers.size && e.button===0)pressed=pick(e,'press')
  world.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,[e.clientX,e.clientY])
  if(pointers.size===2)pinch={...fingers(),zoom:state.zoom,focus:state.focus}
  travel=pointers.size===1?0:99
}
world.onpointermove=e=>{
  const id=e.pointerId
  if(!pointers.has(id)){
    if(e.pointerType==='mouse' && performance.now()-lastHit>64){
      lastHit=performance.now()
      const hit=pick(e,'hover')
      if(hit!==undefined)highlight(hit)
    }
    return
  }
  highlight(0)
  const [x,y]=pointers.get(id),dx=e.clientX-x,dy=e.clientY-y
  travel+=Math.hypot(dx,dy)
  pointers.set(id,[e.clientX,e.clientY])
  if(travel<3)return
  const width=world.clientWidth,height=world.clientHeight
  if(pointers.size===1)move(dx/width,dy/height,e.buttons!==1 || e.shiftKey)
  else if(pinch){
    // Pointer events arrive one finger at a time. Compare both fingers to
    // the same starting pose so a symmetric pinch has no residual pan.
    const pair=fingers()
    zoom(pair.span/pinch.span,pinch.zoom)
    move((pair.x-pinch.x)/width,(pair.y-pinch.y)/height,true,pinch.focus)
  }
}
world.onpointerleave=()=>highlight(0)
world.onpointerup=e=>{
  if(travel<5 && e.button===0 && pointers.has(e.pointerId)){
    // Moving students may leave the pixel between press and release.
    const start=typeof pressed==='function'?pressed():pressed
    const id=(start>=pickBase||castle.current&&start)?activePick(start):pick(e)
    const island=!street&&islands.find(port=>port.id===id)
    if(room&&id>=speakerBase){
      talk.say((gpu||cpu).actors,id,room)
      dirty=true
    }else if(castle.current){
      if(id)castle.use(id)
      else if(!paused){
        fx.trigger(e.clientX/world.clientWidth,e.clientY/world.clientHeight,season)
        sound.magic(e.clientX/world.clientWidth*2-1)
      }
    }else if(room==='escape'){
      // Both the 3D doors and the keyboard-accessible links open the same pages.
      $('room-info').querySelector('[data-door="'+id+'"]')?.click()
    }else if(island)visit(island)
    else if(id===castleEntrance)location.hash='castle'
    else if(id>=pickBase){
      talk.say((gpu||cpu).actors,id,room)
      dirty=true
      if(!paused){
        const scene=gpu||cpu
        scene.greet(id,time)
        sound.greet(id-pickBase,e.clientX/world.clientWidth*2-1)
        dirty=true
      }
    }else if(id)location.hash='projects/'+projects[id-1].id
    else if(!paused && !street){
      fx.trigger(e.clientX/world.clientWidth,e.clientY/world.clientHeight,season)
      sound.magic(e.clientX/world.clientWidth*2-1)
    }
  }
  releasePointer(e)
}
world.onlostpointercapture=world.onpointercancel=releasePointer
function wheelZoom(e){
  e.preventDefault()
  if(!ready || !view || flight || showStart!==null)return
  const bounds=$('scene').getBoundingClientRect()
  const x=(e.clientX-bounds.left)/bounds.width
  const y=(e.clientY-bounds.top)/bounds.height
  const before=state.zoom
  const lines=e.deltaMode===1?16:e.deltaMode===2?bounds.height:1
  zoom(Math.exp(-clamp(e.deltaY*lines,-300,300)*.0015))
  if(state.zoom!==before)state.focus=zoomFocus(view,state.focus,x,y,before*base,state.zoom*base)
}
for(const layer of [world,$('sites'),$('houses')])layer.addEventListener('wheel',wheelZoom,{passive:false})
window.addEventListener('keydown',e=>{
  if($('panel').open||e.target.tagName==='INPUT'||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='Escape' && document.body.classList.contains('flying')){stopFlight();return}
  if(showStart!==null)return
  if(e.key==='Escape' && !street && tour.dismiss())return
  if(e.key==='Escape' && castle.current && castle.dismiss())return
  if(e.key==='Escape' && street){$('leave').click();return}
  if(flight)return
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
  if(room)return
  if(street){houseSigns.position(homes,view);return}
  if($('sites').hidden || tour.current)return
  const width=world.clientWidth,height=world.clientHeight
  // On a tall phone the three signs would cover most of the island.
  // Dock them together in the strip of sky below the waterfalls.
  const dock=width<height*.79 && height>560
  $('sites').classList.toggle('docked',dock)
  if(dock)return
  const occupied=[]
  const sizes=markers.map(el=>[el.offsetWidth/2+8,el.offsetHeight+12])
  for(const i of [1,0,2]){
    const el=markers[i],[u,v]=view.project(...sites[i])
    const [r,b]=sizes[i]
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
  // Audio has its own clock and scheduler. A hidden tab needs no scene work.
  if(document.hidden)return
  const dt=Math.min(.09,(now-last)/1000)
  if(excursion && showStart===null){
    const {from,to,pull,start}=excursion
    const t=paused?1:clamp((now-start)/(pull?1460:1130),0,1)
    state=cameraPath(from,to,t)
    state.zoom/=1+pull*Math.sin(t*Math.PI)**2
    if(t===1)excursion=null
    dirty=true
  }
  if(flight){
    const t=paused?1:clamp((now-flight.start)/flight.duration,0,1)
    flight.progress=t
    state=cameraPath(flight.from,flight.to,t)
    streetLight=flight.dim+(Number(street)-flight.dim)*t
    dirty=true
    if(t===1){
      state=structuredClone(flight.to)
      flight=null
      document.body.classList.remove('travel')
    }
  }
  let approach=0
  if(arrival){
    const t=paused?1:clamp((now-arrival)/700,0,1)
    approach=(1-t)**3
    if(t>=1)arrival=0
    dirty=true
  }
  if(showStart!==null && now-showStart>9100){
    stopFlight()
    talk.landed(now)
  }
  if(!ready||(!dirty && ((paused && showStart===null) || $('panel').open)))return
  last=now
  if(!paused)time+=dt
  const light=clock.tick(now,paused)
  if(tour.current==='students'&&showStart===null)light.fitting=true
  const climate=weather(now,light.hour,season,paused)
  if(dirty){
    const shift=room&&!castle.current&&!$('room-info').classList.contains('concealed')
    const portrait=w/h<1.08
    const cx=w*(shift&&!portrait?.33:.5)
    const cy=castle.current?h*.5:shift?(portrait?h*.398:h*.52):h*.5+base*1.4
    const fit=tour.frame(w,h)
    const unit=base*state.zoom*(1+.23*approach)
    view=camera(w,h,state.yaw-.22*approach,state.tilt,fit?Math.min(unit,fit.unit):unit,
      fit?.cx??cx,fit?.cy??cy,state.focus,view)
    placeLabels()
  }
  if(showStart!==null){
    // From the observation deck, stay at the hinged spire for the launch.
    const {lid}=gpu||cpu
    const normal=room==='observatory'
      ?camera(w,h,-.157,.401,Math.min(w/27,h/25),w*.5,h*.5,[lid.mouth[0],lid.mouth[1]+3.6,lid.mouth[2]])
      :room?camera(w,h,-.236,.54,base,w*.5,h*.5,defaults().focus):view
    const elapsed=(now-showStart)/1000
    sound.frame(room,time,elapsed,streetLight,light,climate,normal,paused)
    const show=launch(elapsed,normal,lid,$('flight'))
    cpu?.draw(show.view,light,climate,show,time)
    gpu?.draw(show.view,time,0,0,light,climate,show)
    overlay.getContext('2d').clearRect(0,0,overlay.width,overlay.height)
    dirty=false
    return
  }
  const local=boards[room]?Math.max(0,time+boardOffset):time
  if(boards[room])describeBoard(local)
  const scoreTime=sound.frame(sharesRecital(room)?'hall':room,local,null,streetLight,light,climate,view,paused || $('panel').open)
  if(sharesRecital(room))hallCamera(now,light.recital)
  if(insidePiano)light.insidePiano=true
  if(room==='piano')light.recital=scoreTime
  const sceneTime=local
  if(cpu && (dirty || now-lastCpu>(room?66:tour.current?100:850))){
    cpu.draw(view,light,climate,null,sceneTime)
    lastCpu=now
  }
  if(room && dirty)overlay.getContext('2d').clearRect(0,0,overlay.width,overlay.height)
  dirty=false
  gpu?.draw(view,sceneTime,streetLight,hover,light,climate)
  if(!flight)talk.update(gpu||cpu,room,view,now,paused,light.encore>4.4?undefined:light.recital,
    {local,street,hour:light.hour,season,climate,songCues:sound.songCues})
  if(castle.current){
    fx.indoor(paused?0:dt)
    return
  }
  if(room)return
  if(!paused)sound.streetLife((gpu||cpu).walkers,view,streetLight,climate,light)
  const sx=overlay.width/w,sy=overlay.height/h
  const effectsView={...view,w:overlay.width,h:overlay.height,unit:view.unit*sy,project(...p){
    const [x,y]=view.project(...p)
    return [x*sx,y*sy]
  }}
  fx.draw(effectsView,time,paused?0:dt,season,light,climate)
  if(flight)passage(overlay,effectsView,flight.progress)
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stopFlight();ready=false})
canvas.addEventListener('webglcontextrestored',()=>{
  gpu=renderer(canvas);resize();seasonTo(season,false);ready=true
})
await Promise.all([sky.decode(),document.fonts.ready])
if(!gpu){
  say('设备未启用 WebGL 2，已简化光影与人物动画')
}
resize()
// Deep links build their destination in changeScene, without first allocating
// the entire outdoor city, its shadow buffers and its reflection geometry.
seasonTo(season,false,!castleRoute(location.hash.slice(1)))
ready=true
initPages(changeScene,()=>chooseBoard())
requestAnimationFrame(tick)
