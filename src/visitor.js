import {islands} from './islands.js'
import {glyph} from './icons.js'

const styles=[
  ['trim','岛景',['日常','星灯','花环','彩旗']],
  ['robe','校服',['学院','晚霞','碧海','星夜']],
  ['hat','头饰',['经典','猫耳','花冠','羽帽']]
]
const defaults={trim:1,robe:0,hat:0}

export function readOutfit(){
  const outfit={...defaults}
  try{
    const saved=JSON.parse(localStorage.getItem('moonlit-outfit'))
    for(const [key,,choices] of styles){
      const value=saved?.[key]
      if(Number.isInteger(value)&&value>=0&&value<choices.length)outfit[key]=value
    }
  }catch{} // An invalid or inaccessible setting should not prevent a visit.
  return outfit
}

export function excursions(visit,dress,redraw){
  const el=id=>document.getElementById(id)
  const nav=el('excursions'),ports=el('island-list'),closet=el('dress-list')
  const guide=el('island-open'),wardrobe=el('dress-open'),back=el('island-return')
  const outfit=readOutfit()
  let current
  function open(button){
    const wasHidden=closet.hidden
    for(const b of [guide,wardrobe]){
      const shown=b===button
      el(b.getAttribute('aria-controls')).hidden=!shown
      b.setAttribute('aria-expanded',shown)
    }
    if(current==='students' && wasHidden!==closet.hidden)redraw()
  }
  guide.onclick=()=>open(ports.hidden?guide:null)
  wardrobe.onclick=()=>open(closet.hidden?wardrobe:null)
  function outside(e){if((!ports.hidden||!closet.hidden)&&!nav.contains(e.target))open(null)}
  window.addEventListener('pointerdown',outside)
  window.addEventListener('focusin',outside)
  function choose(target){
    visit(target)
    if(target==='students'){
      open(wardrobe)
      closet.querySelector('[aria-pressed=true]').focus({preventScroll:true})
    }else guide.focus({preventScroll:true})
  }
  function select(target){
    current=target
    open(null)
    const students=target==='students'
    back.hidden=!target
    guide.querySelector('span').textContent=students?'看学生':target?.name||'外岛'
    glyph(guide.querySelector('canvas'),students?'hat':target?.icon||'compass')
    document.body.classList.toggle('visiting',!!target)
    Array.from(ports.children).forEach((b,i)=>b.setAttribute('aria-pressed',target===islands[i]))
    el('watch-students').textContent=students?'看全岛 ›':'近看学生 ›'
  }
  // Reserve space in the 3D view for both models while trying on clothes.
  // Use CSS pixels to measure the free area, even at non-native quality.
  function frame(w,h){
    if(current!=='students'||closet.hidden)return
    const menu=closet.getBoundingClientRect()
    const bottom=Math.min(el('seasons').getBoundingClientRect().top,el('timepiece').getBoundingClientRect().top)
    const right=(menu.right+12)*w/innerWidth,top=(menu.bottom+10)*h/innerHeight
    const floor=(bottom-8)*h/innerHeight
    const side=(w-right)/4.19,below=(floor-top)/3.39
    if(side>below){
      const unit=Math.min(side,(floor-.125*h)/3.39,w/5.28,h/4.53)
      return {cx:Math.max(w/2,right+unit*2.04),cy:(floor+.144*h)*.5,unit}
    }
    return {cx:w/2,cy:(top+floor)*.5,unit:Math.max(1,Math.min(w/5.28,below))}
  }
  for(const island of islands){
    const button=document.createElement('button'),icon=document.createElement('canvas')
    icon.width=icon.height=18
    icon.setAttribute('aria-hidden','true')
    glyph(icon,island.icon)
    button.append(icon,island.name)
    button.onclick=()=>choose(island)
    ports.append(button)
  }
  back.onclick=()=>choose(null)
  el('watch-students').onclick=()=>choose(current==='students'?null:'students')
  function save(values){
    if(!Object.keys(values).some(k=>outfit[k]!==values[k]))return
    const scenery=values.trim!==undefined&&values.trim!==outfit.trim
    Object.assign(outfit,values)
    update()
    try{localStorage.setItem('moonlit-outfit',JSON.stringify(outfit))}catch{}
    dress(scenery)
  }
  const rows=styles.map(([key,title,choices])=>{
    const row=document.createElement('div')
    row.className='dress-row'
    row.setAttribute('role','group')
    row.setAttribute('aria-label',title)
    const label=document.createElement('span')
    label.textContent=title
    row.append(label)
    const buttons=choices.map((name,i)=>{
      const b=document.createElement('button')
      b.textContent=name
      b.onclick=()=>save({[key]:i})
      row.append(b)
      return b
    })
    closet.insertBefore(row,closet.lastElementChild)
    return ()=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',outfit[key]===i))
  })
  const update=()=>rows.forEach(refresh=>refresh())
  el('dress-default').onclick=()=>save(defaults)
  update()
  select(null)
  function dismiss(){
    if(!ports.hidden || !closet.hidden){
      const button=ports.hidden?guide:wardrobe
      open(null)
      button.focus({preventScroll:true})
    }else if(current)choose(null)
    else return false
    return true
  }
  return {outfit,select,frame,dismiss,get current(){return current}}
}
