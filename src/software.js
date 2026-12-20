import {city} from './model.js'

// A small orthographic z-buffer for browsers with hardware graphics disabled.
// It reuses the whole mesh, updating only when the camera or season changes.
export function software(canvas,transparent=false){
  const ctx=canvas.getContext('2d',{alpha:transparent,willReadFrequently:true})
  let mesh,background,season,ids
  function load(index,image,room=null){
    const cityData=city(index,room)
    mesh=cityData.mesh
    background=image
    season=index
    return cityData.homes
  }
  function resize(w,h){canvas.width=w;canvas.height=h}
  function draw(view){
    const {w,h,right,up,depth,unit,cx,cy,target}=view
    ctx.imageSmoothingEnabled=false
    ctx.filter=['hue-rotate(15deg)','hue-rotate(-48deg)','none','hue-rotate(-18deg) brightness(1.25)'][season]
    if(transparent)ctx.clearRect(0,0,w,h)
    else ctx.drawImage(background,0,0,w,h)
    ctx.filter='none'
    const im=ctx.getImageData(0,0,w,h)
    const pixels=new Uint32Array(im.data.buffer)
    ids=new Uint8Array(w*h)
    const zBuffer=new Float32Array(w*h).fill(Infinity)
    const u=new Float32Array(3),v=new Float32Array(3),d=new Float32Array(3)
    const m=mesh
    for(let i=0;i<m.length;i+=21){
      const k=m[i+6]%100
      if(k>=20 && k<26)continue
      for(let j=0;j<3;j++){
        const a=i+7*j
        let x=m[a]-target[0],y=m[a+1]-target[1],z=m[a+2]-target[2]
        if(k>=50){
          x+=(k%2?1:-1)*(3.1+(k%5)*.24)
          z+=2+(k-50)*9.67%22
          y+=.1
          if(k>=90){x*=4;y+=14}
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
      const rgb=0xff000000|Math.min(m[i+5],255)<<16|Math.min(m[i+4],255)<<8|Math.min(m[i+3],255)
      for(let y=t;y<=b;y++)for(let x=l;x<=r;x++){
        const f=((x-u[0])*by-(y-v[0])*bx)/area
        const g=(ax*(y-v[0])-ay*(x-u[0]))/area
        if(f<0||g<0||f+g>1)continue
        const z=d[0]+f*(d[1]-d[0])+g*(d[2]-d[0])
        const id=x+y*w
        if(z<zBuffer[id]){
          pixels[id]=rgb
          ids[id]=Math.floor(m[i+6]/100)
          zBuffer[id]=z
        }
      }
    }
    ctx.putImageData(im,0,0)
  }
  function ride(view,t,lift){
    mesh=city(0,null,{t,lift}).mesh
    draw(view)
  }
  return {load,resize,draw,ride,hit:(x,y)=>ids?.[x+y*canvas.width]||0}
}
