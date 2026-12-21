import {precipitation} from './weather.js'
import {createFrame, clearFrame, createFx, composite, cast, burst} from '../assets/spells.js'

const palettes=[
  ['#412059','#bc458b','#ff96de','#fff5dc'],
  ['#093f58','#10aa98','#afea3b','#fffbaa'],
  ['#521578','#ee492b','#ffb332','#fffaba'],
  ['#1a298f','#3db6ff','#96f4ff','#ffffff']
]
function spell(type,options={}){
  const {size:[w,h],origin:[x,y]}=type.meta
  const fx=createFx(type,{x,y,...options})
  const frame=createFrame(w,h)
  const sprite=document.createElement('canvas')
  sprite.width=w;sprite.height=h
  const c=sprite.getContext('2d')
  const im=c.createImageData(w,h)
  return {fx,paint(ctx,dt,px,py,scale){
    fx.update(dt)
    clearFrame(frame)
    fx.draw(frame)
    composite(frame,im.data)
    c.putImageData(im,0,0)
    ctx.drawImage(sprite,Math.round(px-x*scale),Math.round(py-y*scale),Math.round(w*scale),Math.round(h*scale))
  }}
}
export function effects(canvas){
  const ctx=canvas.getContext('2d')
  const spells=[]
  const {sin,cos,floor}=Math
  const flakes=Array.from({length:62},()=>[Math.random(),Math.random(),Math.random()])
  function trigger(x,y,season,change=false){
    if(change)spells.length=0
    spells.push({x,y,change,...spell(change?cast:burst,{palette:palettes[season]})})
    if(spells.length>1)spells.shift()
  }
  function draw(view,time,dt,season,{day,lamps},weather){
    const {w,h,project}=view
    ctx.clearRect(0,0,w,h)
    ctx.imageSmoothingEnabled=false
    const px=(x,y,c,s=1,v=s)=>{
      ctx.fillStyle=c
      ctx.fillRect(floor(x),floor(y),s,v)
    }
    function star(x,y,c,size=1){
      px(x-size,y,c,2*size+1,1)
      px(x,y-size,c,1,2*size+1)
      px(x,y,'#fffddc')
    }
    lamps*=1-weather[0]
    for(let i=0;i<flakes.length;i++){
      const [a,b,c]=flakes[i],k=(.46+c)
      if(lamps>.1 && b<.6 && sin(time*k*2+a*40)>.87){
        ctx.globalAlpha=lamps
        star(a*w,b*h*.43,'#fff4cd')
      }
      if((i%2===0 && season!==3)||weather[1]+weather[3]>.3)continue
      const x=(a*w+sin(b*45+time*k)*6+time*(season===1?2:6)*k+w)%w
      const y=(b*h+time*[7,-4,9,12][season]*k+sin(time*2+a*14)*3+h*200)%h
      ctx.globalAlpha=.29+.32*(1+sin(a*23+time*2))*.5
      const color=palettes[season][c<.74?2:3]
      if(season===1 || i%17===2){
        if(c>.77)star(x,y,color)
        else px(x,y,color)
      }else if(season===3)px(x,y,color,c>.91?2:1)
      else{
        px(x,y,color,1+Number(c>.4))
        if(c>.5)px(x+sin(time*k*4),y+1,palettes[season][1])
      }
    }
    ctx.globalAlpha=1
    for(let j=0;j<1;j++){
      const phase=(time*.063+j*.33)%1
      if(phase>.27 || day>.2)continue
      const x=(.24+j*.36-phase)*w,y=(.01+phase*.47)*h
      for(let i=0;i<26;i++){
        ctx.globalAlpha=lamps*(1-i/26)*Math.min(1,(.27-phase)*18)
        px(x+i,y-i*h/w*.47,'#ffe9a8')
      }
      ctx.globalAlpha=lamps
      star(x,y,'#ffe6a0')
    }
    ctx.globalAlpha=1
    precipitation(ctx,w,h,time,weather)
    for(let i=spells.length-1;i>=0;i--){
      const s=spells[i]
      if(s.change){
        ctx.globalAlpha=.5
        s.paint(ctx,dt*1.6,...project(0,.6,13),Math.min(w,h)/850)
        ctx.globalAlpha=1
      }else{
        const k=Math.min(w,h)/1050
        s.paint(ctx,dt,s.x*w,s.y*h+28*k,k)
      }
      if(s.fx.done())spells.splice(i,1)
    }
  }
  let meteor=0,clear=false
  function indoor(dt){
    if(!meteor&&!spells.length&&!clear)return
    const {width:w,height:h}=canvas
    ctx.clearRect(0,0,w,h)
    clear=!!(meteor||spells.length)
    ctx.imageSmoothingEnabled=false
    for(let i=spells.length-1;i>=0;i--){
      const s=spells[i]
      s.paint(ctx,dt,s.x*w,s.y*h,Math.min(w,h)/733)
      if(s.fx.done())spells.splice(i,1)
    }
    if(meteor){
      meteor=Math.max(0,meteor-dt)
      for(let i=0;i<9;i++)for(let j=0;j<28;j++){
        const u=(2.6-meteor-i*.153-j*.009)*.98
        if(u<0||u>1)continue
        ctx.globalAlpha=(1-j/28)*Math.sin(u*Math.PI)
        ctx.fillStyle=j?'#ffce74':'#fffde7'
        ctx.fillRect(Math.round((.85-.66*u+.12*Math.sin(i))*w),Math.round((.07+.41*u+.08*Math.cos(7*i))*h),j?2:4,j?1:3)
      }
      ctx.globalAlpha=1
    }
  }
  return {trigger,draw,indoor,wish(){meteor=2.6},reset(){spells.length=0;meteor=0;clear=true}}
}
