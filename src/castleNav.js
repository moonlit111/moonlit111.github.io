import {castlePath,castleRooms,castleScale,floors,destinations,pickId} from './castleMap.js'
import {glyph} from './icons.js'

const $=id=>document.getElementById(id)
export function castleView(id,w,h,base){
  const [yaw,tilt,span,y,x,z,height]=castleRooms[id]?.view??id
  const portrait=w/h<.9
  const width=portrait&&id==='hall'?Math.max(32,span*w/h):span
  const unit=Math.min(w/width,h/height)/castleScale
  return {yaw,tilt,zoom:unit/base,focus:[x*castleScale,y*castleScale,castleScale*(z+3.25)]}
}

export function castleNav(highlight,spell,say){
  const toggle=$('castle-open'),map=$('castle-map'),bar=$('castle-actions')
  let current
  for(const [id,floor] of Object.entries(floors)){
    const {icon,name}=castleRooms[id]
    const link=document.createElement('a'),canvas=document.createElement('canvas')
    canvas.width=canvas.height=18
    glyph(canvas,icon)
    link.href=castlePath(id)
    const label=document.createElement('small')
    label.textContent=floor
    link.append(canvas,label,name)
    link.onclick=()=>{
      expand(false)
      if(id===current)$('reset').click()
    }
    map.append(link)
  }
  function expand(show){
    map.hidden=!show
    toggle.setAttribute('aria-expanded',show)
  }
  toggle.onclick=()=>expand(map.hidden)
  function outside(e){
    if(!map.hidden&&!map.contains(e.target)&&!toggle.contains(e.target))expand(false)
  }
  window.addEventListener('pointerdown',outside)
  window.addEventListener('focusin',outside)
  function dismiss(){
    if(!map.hidden){expand(false);toggle.focus();return true}
    if(!$('recital').hidden){$('recital').hidden=true;return true}
    return false
  }
  function select(id){
    current=Object.hasOwn(castleRooms,id)?id:null
    expand(false)
    document.body.classList.toggle('castle',!!current)
    toggle.hidden=bar.hidden=!current
    $('project-list').hidden=!!current
    $('recital').hidden=true
    if(!current)return
    const room=castleRooms[id]
    $('leave').textContent=id==='hall'?'‹ 返回学院':'‹ 礼堂'
    const floor=document.createElement('small')
    floor.textContent=floors[id]
    toggle.replaceChildren(floor,room.name)
    const arrow=document.createElement('span')
    arrow.textContent='▼'
    toggle.append(arrow)
    toggle.setAttribute('aria-label',room.name+' · 城堡导览')
    for(const a of map.children){
      if(a.hash===castlePath(id))a.setAttribute('aria-current','page')
      else a.removeAttribute('aria-current')
    }
    bar.replaceChildren()
    room.actions.forEach(([name,target],i)=>{
      if(target==='exit')return
      const b=document.createElement('button')
      b.textContent=name
      const code=current==='office'?i+1:pickId(id,i+1)
      b.dataset.action=code
      b.onclick=()=>use(code)
      b.onpointerenter=b.onfocus=()=>highlight(code)
      b.onpointerleave=b.onblur=()=>highlight(0)
      bar.append(b)
    })
  }
  function use(code){
    const zone=current==='office'?current:destinations[Math.floor(code/10)]
    if(!zone)return
    if(zone!=='hall' && zone!==current){
      location.hash=castlePath(zone)
      return
    }
    const id=code%10
    const action=castleRooms[zone].actions[id-1]
    if(!action)return
    const [name,target]=action
    if(Object.hasOwn(castleRooms,target))location.hash=castlePath(target)
    else if(target==='exit')location.hash=''
    else if(target==='about'||target.startsWith('blog')||target==='projects/list')location.hash=castlePath(current)+'/'+target
    else if(target.startsWith('projects/'))location.hash=target
    else if(target==='recital'){
      $('recital').hidden=false
      $('open-scores').focus({preventScroll:true})
    }else if(target==='clock'||target==='music')$(target).click()
    else if(target==='ride')$('egg').click()
    else if(['dawn','night'].includes(target)){
      document.querySelector('[data-hour="'+(target==='dawn'?6:0)+'"]').click()
      say(name)
    }else if(current==='alchemy'){
      document.querySelector('#forecast [data-icon="'+target+'"]').click()
      spell([2,3,0,3,1][id-1],.5,.557)
      say(name)
    }else{
      spell([2,0,3][id-1],.5+(id-2)*.114,current==='observatory'?.34:.48,target==='wish')
      say(name)
    }
  }
  $('recital-close').onclick=()=>{$('recital').hidden=true}
  return {select,dismiss,use,get current(){return current},highlight(id){
    for(const button of bar.children)button.classList.toggle('active',Number(button.dataset.action)===id)
  }}
}
