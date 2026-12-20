import {precipitation} from './weather.js'
import {createFrame, clearFrame, createFx, composite, cast, burst, portal} from '../assets/spells.js'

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
  const gate=spell(portal)
  const spells=[]
  const {sin,cos,floor}=Math
  const flakes=Array.from({length:62},()=>[Math.random(),Math.random(),Math.random()])
  function trigger(x,y,season,change=false){
    if(change)spells.length=0
    spells.push({x,y,change,...spell(change?cast:burst,{palette:palettes[season]})})
    if(spells.length>1)spells.shift()
  }
  function draw(view,time,dt,season,{day,lamps},weather){
    const {w,h,unit,project,right,up}=view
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
    // Perspective-aligned magic at the entrance. Cut it as the facade turns away.
    if(right[0]>.69 && up[1]>.62){
      const [x,y]=project(0,3.47,36.64)
      ctx.globalAlpha=Math.min(1,(right[0]-.69)*4)
      gate.paint(ctx,dt,x,y,unit*.099*up[1])
      ctx.globalAlpha=1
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
  return {trigger,draw}
}

// Quiet, user-initiated music box with a different scale each season.
export function music(){
  let ctx,bus,timer,step=0
  const modes=[[0,4,7,11,12,16,19],[0,2,7,9,14,16,19],[0,3,7,10,12,15,19],[0,5,7,10,14,17,19]]
  function bell(note,volume=.07,length=2.3){
    const t=ctx.currentTime
    const osc=ctx.createOscillator(),gain=ctx.createGain()
    osc.frequency.value=261.63*2**(note/12)
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(volume,t+.018)
    gain.gain.exponentialRampToValueAtTime(.0001,t+length)
    osc.connect(gain);gain.connect(bus)
    osc.start();osc.stop(t+length+.03)
  }
  function toggle(which){
    if(timer){
      clearInterval(timer);timer=null
      bus.gain.setTargetAtTime(0,ctx.currentTime,.085)
      const closing=ctx
      setTimeout(()=>closing.close(),600)
      return false
    }
    ctx=new AudioContext()
    bus=ctx.createGain()
    bus.connect(ctx.destination)
    function tick(){
      const notes=modes[which()]
      if(step%8===0)bell(notes[[0,2,1,3][step/8%4]]-24,.08,4.9)
      const key=[2,4,5,4,1,3,4,6,5,2,3,2,0,2,1,4][step%16]
      if(step%8!==7)bell(notes[key]+(step%32>15?0:12),.043)
      step++
    }
    tick();timer=setInterval(tick,565)
    return true
  }
  return {toggle}
}
