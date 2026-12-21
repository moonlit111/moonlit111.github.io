import {actorBase} from './actors.js'

// Keep the model's original vertex order (including the hinged tower), and
// make two draw ranges for a stationary view. Actors come last in both scenes.
export function layers(mesh){
  const indices=new Uint32Array(mesh.length/7)
  const moving=[],actors=[]
  let fixed=0
  for(let i=0;i<indices.length;i+=3){
    const material=mesh[i*7+6],k=material%100
    if(material>=actorBase)actors.push(i)
    else if(k===2 || k===4 || (k>=7 && k<=19) || k===26 || k===28 || (k>=42 && k<=46))moving.push(i)
    else{
      indices[fixed++]=i
      indices[fixed++]=i+1
      indices[fixed++]=i+2
    }
  }
  let end=fixed
  for(const list of [moving,actors])for(const i of list){
    indices[end++]=i
    indices[end++]=i+1
    indices[end++]=i+2
  }
  return {indices,fixed,firstJoint:end-actors.length*3}
}

// The reflection is rendered at half size. Bin by triangle area in world
// units so distant trim smaller than a fraction of a reflected pixel can
// be skipped. Animated joints are never culled by their unposed size.
export function reflector(gl,mesh,fixed){
  const elementBuffer=gl.createBuffer()
  const areas=[.05,.0125,.003125,.00078125,0]
  const bins=areas.map(()=>[])
  for(let j=0;j<fixed.length;j+=3){
    const i=fixed[j]*7
    if(mesh[i+6]%100===36 || Math.max(mesh[i+1],mesh[i+8],mesh[i+15])<.04)continue
    let level=0
    const ax=mesh[i+7]-mesh[i],ay=mesh[i+8]-mesh[i+1],az=mesh[i+9]-mesh[i+2]
    const bx=mesh[i+14]-mesh[i],by=mesh[i+15]-mesh[i+1],bz=mesh[i+16]-mesh[i+2]
    const area=.5*Math.sqrt((ay*bz-az*by)**2+(az*bx-ax*bz)**2+(ax*by-ay*bx)**2)
    if(!area)continue
    while(area<areas[level])level++
    const a=i/7
    bins[level].push(a,a+1,a+2)
  }
  const ends=[]
  let count=0
  for(const bin of bins)ends.push(count+=bin.length)
  const indices=new Uint32Array(count)
  bins.forEach((bin,i)=>indices.set(bin,ends[i]-bin.length))
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elementBuffer)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
  return {elementBuffer,draw(unit){
    let i=0
    while(areas[i]*unit*unit>.25)i++
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elementBuffer)
    gl.drawElements(gl.TRIANGLES,ends[i],gl.UNSIGNED_INT,0)
  }}
}

// Cache the opaque scenery, picking attachment and depth together. A blit
// restores proper occlusion before drawing the moving geometry over it.
export function sceneCache(gl,picking=true){
  const buffer=gl.createFramebuffer()
  const colors=picking?[gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]:[gl.COLOR_ATTACHMENT0]
  const targets=[...colors,gl.DEPTH_ATTACHMENT].map(attachment=>{
    const rb=gl.createRenderbuffer()
    gl.bindFramebuffer(gl.FRAMEBUFFER,buffer)
    gl.bindRenderbuffer(gl.RENDERBUFFER,rb)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,attachment,gl.RENDERBUFFER,rb)
    return {rb,attachment}
  })
  let w,h,previous,stored,lighting
  function reset(){
    previous=stored=lighting=null
  }
  function resize(width,height){
    reset()
    // Skip the extra full-size buffer for very large supersampled views.
    w=width*height<=4194304?width:0
    h=w?height:0
    for(const {rb,attachment} of targets){
      gl.bindRenderbuffer(gl.RENDERBUFFER,rb)
      gl.renderbufferStorage(gl.RENDERBUFFER,attachment===gl.DEPTH_ATTACHMENT?gl.DEPTH_COMPONENT24:gl.RGBA8,w,h)
    }
  }
  function restore(frame,view,key,bake){
    const still=w && previous===view
    previous=view
    if(!still)return false
    if(stored!==view || key.some((v,i)=>Math.abs(v-lighting[i])>(i<2?0:.018))){
      gl.bindFramebuffer(gl.FRAMEBUFFER,buffer)
      gl.drawBuffers(colors)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      bake()
      stored=view
      lighting=key
    }
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,buffer)
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,frame)
    for(let i=0;i<colors.length;i++){
      gl.readBuffer(colors[i])
      gl.drawBuffers(i?[gl.NONE,colors[1]]:[colors[0]])
      gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|(i?0:gl.DEPTH_BUFFER_BIT),gl.NEAREST)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
    gl.drawBuffers(colors)
    return true
  }
  return {reset,resize,restore}
}
