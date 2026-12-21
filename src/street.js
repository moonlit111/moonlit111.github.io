// The same eight buildings run across a landscape screen or up a phone screen.
export function streetView(w,h,base){
  const wide=w/h>1.08
  const unit=wide ? Math.min(w/53,h/40) : Math.min(w/36,h/51)
  return {yaw:wide?-1.38:-.04,tilt:wide?.88:1.04,zoom:unit/base,focus:[0,5.6,16]}
}
export function cameraPath(from,to,t){
  const r=t*t*t*(10+t*(-15+6*t))
  const arc=Math.sin(Math.PI*r)
  const angle=Math.atan2(Math.sin(to.yaw-from.yaw),Math.cos(to.yaw-from.yaw))
  function interpolate(a,b){return a+(b-a)*r}
  return {
    yaw:from.yaw+angle*r-.13*arc,
    tilt:interpolate(from.tilt,to.tilt)+.14*arc,
    zoom:Math.exp(interpolate(Math.log(from.zoom),Math.log(to.zoom)))*(1+.09*arc),
    focus:from.focus.map((v,i)=>interpolate(v,to.focus[i])+[2,-.8,0][i]*arc)
  }
}

// A short arc of pixel sparks sweeps around the fountain during the flight.
export function passage(canvas,view,t){
  const ctx=canvas.getContext('2d')
  const {w,h}=canvas
  const [x,y]=view.project(0,3.8,13)
  const a=Math.sin(t*Math.PI)
  ctx.fillStyle='#100b23'
  ctx.globalAlpha=a*.78
  const edge=Math.floor(h*.043*a)
  ctx.fillRect(0,0,w,edge)
  ctx.fillRect(0,h-edge,w,edge)
  for(let strand=0;strand<2;strand++){
    for(let i=0;i<140;i++){
      const u=i/139
      const angle=Math.PI*(strand+t*1.65-u*.97-.45)
      const distance=(.035+1.24*(t-u*.48)**2)*w
      const px=Math.round(x+Math.cos(angle)*distance)
      const py=Math.round(y+Math.sin(angle)*distance*.53)
      const size=i<8?2:1
      ctx.globalAlpha=a*(1-u)
      ctx.fillStyle=i<12?'#fffbd9':strand===0?'#ffd687':'#8deeff'
      ctx.fillRect(px,py,size,size)
      if(i%8===0){
        const off=Math.floor(2+u*13)
        ctx.fillRect(px+Math.round(off*Math.sin(i)),py+Math.round(off*Math.cos(i)),1,1)
      }
    }
  }
  ctx.globalAlpha=1
}

export function signs(container,projects,highlight){
  const links=projects.slice(0,8).map((p,id)=>{
    const a=document.createElement('a')
    a.className='marker'
    a.href='#projects/'+p.id
    a.textContent=p.short
    a.title=p.name
    a.setAttribute('aria-label',p.name)
    a.append(document.createElement('i'))
    container.append(a)
    a.onpointerenter=a.onfocus=()=>highlight(id+1)
    a.onpointerleave=a.onblur=()=>highlight(0)
    return a
  })
  return {
    highlight(id){
      links.forEach((a,i)=>a.classList.toggle('active',i+1===id))
    },
    position(homes,view){
      const w=container.clientWidth,h=container.clientHeight
      if(!w||!h)return
      const used=[]
      const sizes=links.map(a=>[a.offsetWidth/2+4,a.offsetHeight+10])
      for(let i=0;i<links.length;i++){
        const a=links[i]
        const [u,v]=view.project(...homes[i].anchor)
        const x=u*w/view.w
        let y=v*h/view.h-3
        const [half,height]=sizes[i]
        const anchorX=Math.max(half,Math.min(w-half,x))
        const lower=h>520?84:60
        const topLimit=(x<w*.25||x>w*.73)?lower:8
        const outside=x<-half || x>w+half || y>h+height || y< -view.unit*7*h/view.h
        a.style.visibility=outside?'hidden':''
        if(outside)continue
        y=Math.max(topLimit+height,Math.min(h-20,y))
        for(let k=0;k<8;k++){
          if(!used.some(p=>Math.abs(p.x-anchorX)<p.half+half && Math.abs(y-p.y)<height-1))break
          y+=height
        }
        used.push({x:anchorX,y,half})
        a.style.left=Math.round(anchorX)+'px'
        a.style.top=Math.round(y)+'px'
      }
    }
  }
}
