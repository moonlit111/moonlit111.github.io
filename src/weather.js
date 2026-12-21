import {glyph} from './icons.js'

// Coverage, rainfall, fog and fresh snow. Automatic forecasts are tied to the
// academy's clock, so scrubbing or freezing time also moves or holds the front.
const states=[[0,0,0,0],[.68,0,.1,0],[1,1,.29,0],[.46,0,.94,0],[.71,0,.24,1]]
export function forecast(refresh){
  const button=document.querySelector('#weather'),menu=document.querySelector('#forecast')
  const options=[...menu.children],time=document.querySelector('#clock')
  let chosen=0,from=states[0],value=from,changed=0,shown
  function open(yes){
    menu.hidden=!yes
    button.setAttribute('aria-expanded',yes)
  }
  button.onclick=()=>{
    if(time.getAttribute('aria-expanded')==='true')time.click()
    open(menu.hidden)
  }
  function dismiss(e){
    if(!menu.contains(e.target)&&!button.contains(e.target))open(false)
  }
  window.addEventListener('pointerdown',dismiss)
  window.addEventListener('focusin',dismiss)
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!menu.hidden){
      open(false);button.focus();e.stopImmediatePropagation()
    }
  })
  function select(index){
    chosen=index;from=value;changed=performance.now()
    options.forEach((b,i)=>b.setAttribute('aria-pressed',i===chosen))
    open(false)
    refresh()
  }
  options.forEach((b,i)=>b.onclick=()=>{select(i);button.focus()})
  select(5)
  return function sample(now,hour,season,paused){
    const wet=season===3?4:2
    // Keep sunset clear. A front takes 36 academy minutes to move through.
    const sequence=[0,0,3,3,1,1,wet,wet,1,0,1,0]
    const slot=hour/2, i=Math.floor(slot)
    const auto=chosen===5
    const index=auto?sequence[i]:chosen
    const t=Math.max(0,(slot-i-.7)/.3)
    let target=states[index]
    if(auto && t>0)target=target.map((n,k)=>n+(states[sequence[(i+1)%sequence.length]][k]-n)*t)
    const u=paused?1:Math.min(1,Math.max(0,(now-changed)/1250))
    value=u===1?target:from.map((n,k)=>n+(target[k]-n)*u*u*(3-2*u))
    if(paused)changed=-Infinity
    if(shown!==chosen*10+index){
      shown=chosen*10+index
      glyph(button.firstChild,options[index].dataset.icon)
      button.title=(auto?'自动 · ':'')+options[index].textContent+'，切换天气'
      button.setAttribute('aria-label',button.title)
    }
    return value
  }
}

// Perspective layers of precipitation on the independent pixel grid.
export function precipitation(ctx,w,h,time,weather){
  const [,rain,,snow]=weather
  if(rain+snow<.01)return
  ctx.fillStyle=rain>snow?'#acd9ff':'#fffdfc'
  const count=Math.floor(Math.min(1.6,w/h)*310)
  for(let i=0;i<count;i++){
    const layer=i%7/7
    const speed=(.38+layer)*(rain>snow?1.38:.117)
    const y=(i*.618034+time*speed)%1
    const sway=rain>snow?0:.03*Math.sin(i+time*1.7)
    const x=(i*.29371+y*.09+sway+time*.015+1)%1
    const px=Math.floor(x*w),py=Math.floor(y*h)
    ctx.globalAlpha=(rain*.57+snow)*(.19+.66*layer)
    if(rain>snow){
      const size=2+Math.floor(layer*6)
      ctx.fillRect(px,py,1,size)
      if(size>4)ctx.fillRect(px-1,py-size+2,1,size-2)
    }else{
      const k=layer>.7?2:1
      ctx.fillRect(px,py,k,k)
    }
  }
  ctx.globalAlpha=1
}
