import {city,rideCapacity} from './model.js'
import {camera} from './render.js'

const mix=(a,b,t)=>a+(b-a)*t
function step(x){
  const u=Math.min(1,Math.max(0,x))
  return u*u*(3-2*u)
}

// Rotate the actual spire, its dormers, pennant and underside about the
// left-hand hinge. Use the resting vertices each frame to avoid drift.
export function moveLid({rest,pivot},angle,scratch){
  if(!angle)return rest
  const result=scratch??rest.slice()
  const c=Math.cos(angle),s=Math.sin(angle)
  for(let i=0;i<rest.length;i+=7){
    const x=rest[i]-pivot[0],y=rest[i+1]-pivot[1]
    result[i]=pivot[0]+x*c-y*s
    result[i+1]=pivot[1]+x*s+y*c
  }
  return result
}

export function launch(t,normal,lid,canvas){
  const {w,h,unit,target}=normal
  const [x,y,z]=lid.mouth
  const approach=step(t/1.42)*(1-step((t-8.05)/1.05))
  const a=Math.atan2(-normal.right[2],normal.right[0])
  const yaw=a+approach*Math.atan2(Math.sin(-.12-a),Math.cos(-.12-a))
  const tilt=mix(Math.acos(normal.up[1]),.297,approach)
  const focus=target.map((v,i)=>mix(v,[x,y+4.3,z][i],approach))
  const scale=mix(unit,Math.min(w/23,h/22),approach)
  const view=camera(w,h,yaw,tilt,scale,w*.5,h*.5,focus)
  const open=step((t-1.3)/.87),shut=step((t-4.18)/1.04)
  const angle=(open-shut)*1.795+.115*Math.sin((t-1.82)*9)*step((t-1.82)/.31)*(1-step((t-2.12)/.59))
  if(angle)lid.rotated??=lid.rest.slice()
  const roof=moveLid(lid,angle,lid.rotated)
  const lift=step((t-2.22)/1.62),near=step((t-3.37)/1.83),away=step((t-5.96)/2.16)
  const ctx=canvas.getContext('2d')
  ctx.clearRect(0,0,canvas.width,canvas.height)
  let ride
  const [mx,my]=view.project(...lid.mouth)
  ctx.save()
  ctx.scale(canvas.width/w,canvas.height/h)
  function spark(x,y,i,alpha){
    const d=Math.max(1.25,h/470)
    ctx.fillStyle=i%3?'#ffdf70':'#91fcff'
    ctx.globalAlpha=alpha
    ctx.fillRect(x-d,y,3*d,d);ctx.fillRect(x,y-d,d,3*d)
  }
  for(let i=0;i<67;i++){
    const u=(i*.092+t*.83)%1
    spark(mx+Math.sin(i*47+u)*(2.9+u)*scale,my-(.22+u*5.9)*scale,i,(open-shut)*(1-u))
  }
  if(t>2.2 && t<8.15){
    // The troupe crosses the mouth at its original size, then flies forward
    // and grows into the foreground before banking into the distance.
    lid.ride??=new Float32Array(rideCapacity)
    ride=city(0,null,{t,lift,buffer:lid.ride}).mesh
    const size=mix(.49,Math.min(w/14.5,h/11.4)/scale,near)*(1-.83*away)
    const xScreen=mix(mx+.35*scale,w*(.526+.034*(t-5.55)+.5*away),near)
    const yScreen=mix(my+(1.92-6.62*lift)*scale,h*(.51-.74*away),near)+Math.sin(t*4)*scale*.129
    const bank=.132*lift+.56*away,cb=Math.cos(bank),sb=Math.sin(bank)
    const side=.12+.27*Math.sin(1.42*t),cs=Math.cos(side),ss=Math.sin(side)
    const distance=13*near+8*away
    const dx=(xScreen-mx)/scale,dy=(my-yScreen)/scale
    const {right,up,depth}=view
    for(let i=0;i<ride.length;i+=7){
      const px=(ride[i]+.69)*size,py=(ride[i+1]-3.36)*size,pz=ride[i+2]*size
      const rotated=px*cs-pz*ss
      const sx=dx+cb*rotated-sb*py,sy=dy+sb*rotated+cb*py
      const d=px*ss+pz*cs-distance
      for(let j=0;j<3;j++)ride[i+j]=lid.mouth[j]+right[j]*sx+up[j]*sy+depth[j]*d
      ride[i+6]=31
    }
    for(let i=0;i<61;i++){
      const u=(t*1.26+i*.073)%1
      const dx=(-5.02-u*5)*scale*size
      const dy=(1.89+Math.sin(i*1.36+u*2)*u*1.63)*scale*size
      spark(xScreen+dx*cb+dy*sb,yScreen+dy*cb-dx*sb,i,near*(1-u))
    }
  }
  ctx.restore()
  return {view,roof,ride,cut:t<3.4?y:-100}
}
