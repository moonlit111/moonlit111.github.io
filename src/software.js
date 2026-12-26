import {actorBase} from './actors.js'
import {city,castMesh} from './model.js'
import {inHall,cutaway,cutDepth} from './castleMap.js'
import {chunks,visible} from './visibility.js'

// A small orthographic z-buffer for browsers with hardware graphics disabled.
// Reuse the mesh for navigation and refresh slow daylight changes at low cost.
export function software(canvas){
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  let mesh,background,season,ids,zBuffer,lid,inside,actors,hall,batches
  function load(index,image,room=null,outfit){
    const cityData=city(index,room,null,outfit)
    mesh=cityData.mesh
    batches=chunks(mesh)
    actors=cityData.actors
    lid=cityData.lid
    inside=!!room
    hall=inHall(room)
    background=image
    season=index
    return cityData.homes
  }
  function resize(w,h){
    canvas.width=w;canvas.height=h
    ids=new Uint8Array(w*h)
    zBuffer=new Float32Array(w*h)
  }
  function dress(outfit){
    const first=batches.findIndex(batch=>batch.joint>=0)
    const start=batches[first].start
    const cast=castMesh(season,outfit)
    mesh=new Float32Array(mesh.buffer,0,start*7+cast.length)
    mesh.set(cast,start*7)
    batches.length=first
    batches.push(...chunks(mesh,null,start))
  }
  function draw(view,light,weather,show,time){
    const poses=actors?.update(time,light,weather,view)
    const {w,h,right,up,depth,unit,cx,cy,target}=view
    ctx.imageSmoothingEnabled=false
    ctx.filter=['hue-rotate(15deg)','hue-rotate(-48deg)','none','hue-rotate(-18deg) brightness(1.25)'][season]
    ctx.drawImage(background,0,0,w,h)
    ctx.filter='none'
    ctx.fillStyle='rgba(100,205,255,'+light.day*.7+')'
    ctx.fillRect(0,0,w,h)
    ctx.fillStyle='rgba(11,21,67,'+light.night*.7+')'
    ctx.fillRect(0,0,w,h)
    const im=ctx.getImageData(0,0,w,h)
    const pixels=new Uint32Array(im.data.buffer)
    ids.fill(0)
    zBuffer.fill(Infinity)
    const u=new Float32Array(3),v=new Float32Array(3),d=new Float32Array(3)
    if(lid)mesh.set(show?.roof||lid.rest,lid.start)
    const dim=inside?1:1-light.night*.45-weather[0]*.12
    const near=hall?-cutDepth(view):-Infinity
    const ranges=show?.ride?[...batches,{start:0,end:show.ride.length/7,ride:true}]:batches
    for(const batch of ranges){
      if(!show && !visible(batch,view,poses))continue
      const m=batch.ride?show.ride:mesh
      for(let i=batch.start*7;i<batch.end*7;i+=21){
        const joint=m[i+6]>=actorBase?(m[i+6]-actorBase)*16:-1
        const k=joint>=0?48:m[i+6]%100
        const code=joint>=0?poses[joint+12]:Math.floor(m[i+6]/100)
        const clip=code===cutaway?near:-Infinity
        if(k===31 && m[i+1]<show.cut)continue
        for(let j=0;j<3;j++){
          const a=i+7*j
          let x=m[a]-target[0],y=m[a+1]-target[1],z=m[a+2]-target[2]
          if(k===17||k===18){
            const angle=-2*Math.PI*(k===17?light.hour:light.hour/12)
            const dx=m[a],dy=m[a+1]-15.793
            x+=dx*(Math.cos(angle)-1)-dy*Math.sin(angle)
            y+=dx*Math.sin(angle)+dy*(Math.cos(angle)-1)
          }
          if(joint>=0){
            const row=n=>poses[n]*m[a]+poses[n+1]*m[a+1]+poses[n+2]*m[a+2]+poses[n+3]
            x=row(joint)-target[0];y=row(joint+4)-target[1];z=row(joint+8)-target[2]
          }
          u[j]=cx+(x*right[0]+z*right[2])*unit
          v[j]=cy-(x*up[0]+y*up[1]+z*up[2])*unit
          d[j]=x*depth[0]+y*depth[1]+z*depth[2]
        }
        const l=Math.max(0,Math.ceil(Math.min(u[0],u[1],u[2]))),r=Math.min(w-1,Math.floor(Math.max(u[0],u[1],u[2])))
        const t=Math.max(0,Math.ceil(Math.min(v[0],v[1],v[2]))),b=Math.min(h-1,Math.floor(Math.max(v[0],v[1],v[2])))
        if(l>r || t>b)continue
        const ax=u[1]-u[0],ay=v[1]-v[0],bx=u[2]-u[0],by=v[2]-v[0]
        const area=ax*by-bx*ay
        if(Math.abs(area)<.0001)continue
        const lum=k===2||k===31||joint>=0&&poses[joint+13]===2?1:dim
        const rgb=0xff000000|Math.min(m[i+5]*Math.sqrt(lum),255)<<16|Math.min(m[i+4]*lum,255)<<8|Math.min(m[i+3]*lum,255)
        for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
          const f=((x-u[0])*by-(y-v[0])*bx)/area
          const g=(ax*(y-v[0])-ay*(x-u[0]))/area
          if(f<0||g<0||f+g>1)continue
          const z=d[0]+f*(d[1]-d[0])+g*(d[2]-d[0])
          const id=x+y*w
          if(z>=clip && z<zBuffer[id]){
            pixels[id]=rgb
            ids[id]=code===cutaway?0:code
            zBuffer[id]=z
          }
        }
      }
    }
    ctx.putImageData(im,0,0)
    if(!inside){
      ctx.fillStyle='rgba(146,154,190,'+weather[2]*.46+')'
      ctx.fillRect(0,0,w,h)
    }
  }
  return {load,dress,resize,draw,greet:(id,t)=>actors?.greet?.(id,t),get actors(){return actors},get walkers(){return actors?.walkers},get lid(){return lid},hit:(x,y)=>ids?.[x+y*canvas.width]||0}
}
