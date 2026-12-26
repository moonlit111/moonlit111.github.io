import {actorBase} from './actors.js'
import {castCapacity,rideCapacity} from './model.js'
import {chunks,packVertices,submitter} from './visibility.js'

// Group triangles by pass while preserving order within each pass.
// Joints come last, including any animated furnishings in the rooms.
export function layers(mesh){
  const indices=new Uint32Array(mesh.length/7)
  const types=new Uint8Array(indices.length/3)
  const offsets=[0,0,0]
  for(let i=0;i<types.length;i++){
    const material=mesh[i*21+6],k=material%100
    const animated=k===2 || k===4 || (k>=7 && k<=19) || k===26 || k===28 || (k>=42 && k<=46)
    const type=material>=actorBase?2:animated?1:0
    types[i]=type
    offsets[type]+=3
  }
  const fixed=offsets[0],firstJoint=fixed+offsets[1]
  offsets[0]=0;offsets[1]=fixed;offsets[2]=firstJoint
  for(let i=0;i<types.length;i++){
    const group=types[i],start=offsets[group],p=i*3
    indices[start]=p;indices[start+1]=p+1;indices[start+2]=p+2
    offsets[group]+=3
  }
  return {indices,fixed,firstJoint}
}

// Find the two canals, basin and wet paving directly from the model. Their
// projection at negative Y is where reflectedLight samples the mirror.
export function mirrorRegions(mesh){
  const boxes=new Map()
  for(let i=0;i<mesh.length;i+=21){
    const m=mesh[i+6],k=m%100
    if(m>=actorBase || (k!==4 && k!==7 && k!==36))continue
    if(k!==4 && Math.min(mesh[i+1],mesh[i+8],mesh[i+15])>=.83)continue
    const group=k===4?'road':Math.abs(mesh[i])<5?'basin':Math.sign(mesh[i])
    if(!boxes.has(group))boxes.set(group,[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity])
    const box=boxes.get(group)
    for(let j=i;j<i+21;j+=7)for(let a=0;a<3;a++){
      box[a]=Math.min(box[a],mesh[j+a])
      box[a+3]=Math.max(box[a+3],mesh[j+a])
    }
  }
  let previous,rain,cached
  return function regions(view,wet){
    if(view===previous && rain===wet)return cached
    const {project,unit,w,h}=view
    const width=Math.ceil(w/2),height=Math.ceil(h/2)
    // Include maximum wave displacement, bilinear filtering and pixel rounding.
    const margin=unit*.06+4
    const rects=[]
    for(const [group,box] of boxes){
      if(group==='road' && !wet)continue
      let left=w,right=0,bottom=h,top=0
      for(let i=0;i<8;i++){
        const [x,y]=project(box[i&1?3:0],-box[i&2?4:1],box[i&4?5:2])
        left=Math.min(left,x-margin);right=Math.max(right,x+margin)
        bottom=Math.min(bottom,h-y-margin);top=Math.max(top,h-y+margin)
      }
      const x=Math.max(0,Math.floor(left*width/w)),y=Math.max(0,Math.floor(bottom*height/h))
      const r=Math.min(width,Math.ceil(right*width/w)),t=Math.min(height,Math.ceil(top*height/h))
      if(r>x && t>y)rects.push([x,y,r-x,t-y])
    }
    previous=view;rain=wet;cached=rects
    return rects
  }
}

// Preserve the reflection's existing area bins. Add a separate depth-only
// range for large opaque surfaces in the main view. Count first to avoid
// growing temporary JS arrays with hundreds of thousands of indices.
const areas=[.05,.0125,.003125,.00078125,0]
// The high bit marks occluders. The low bits hold a one-based mirror
// bin, or zero for triangles that never appear in the reflection.
const occluder=0x80
export function sceneryIndices(mesh,fixed){
  const levels=new Uint8Array(fixed.length/3)
  const ends=areas.map(()=>0)
  let count=0,solid=0
  for(let j=0;j<fixed.length;j+=3){
    const i=fixed[j]*7
    let level=0
    const ax=mesh[i+7]-mesh[i],ay=mesh[i+8]-mesh[i+1],az=mesh[i+9]-mesh[i+2]
    const bx=mesh[i+14]-mesh[i],by=mesh[i+15]-mesh[i+1],bz=mesh[i+16]-mesh[i+2]
    const area=.5*Math.sqrt((ay*bz-az*by)**2+(az*bx-ax*bz)**2+(ax*by-ay*bx)**2)
    if(area>=.5){
      levels[j/3]=occluder
      solid+=3
    }
    if(mesh[i+6]%100===36 || Math.max(mesh[i+1],mesh[i+8],mesh[i+15])<.04)continue
    if(!area)continue
    while(area<areas[level])level++
    levels[j/3]|=level+1
    ends[level]+=3
  }
  const offsets=ends.map((n,i)=>{
    const start=count
    ends[i]=count+=n
    return start
  })
  const indices=new Uint32Array(count+solid)
  let cursor=count
  for(let j=0;j<levels.length;j++){
    const level=(levels[j]&~occluder)-1,v=fixed[j*3]
    if(level>=0){
      const offset=offsets[level]
      indices[offset]=v;indices[offset+1]=v+1;indices[offset+2]=v+2
      offsets[level]+=3
    }
    if(levels[j]&occluder){
      indices[cursor++]=v;indices[cursor++]=v+1;indices[cursor++]=v+2
    }
  }
  return {indices,ends,count,solid}
}

// Build the visibility bounds before the in-place upload compaction. All
// ranges share one element buffer, including depth and reflection passes.
export function uploadScene(gl,mesh,lid){
  const {indices,fixed,firstJoint}=layers(mesh)
  const extra=lid?sceneryIndices(mesh,indices.subarray(0,fixed)):null
  const count=indices.length
  // Outdoor joints are a contiguous tail. Reserve space for every hat and
  // uniform so an outfit change never moves the mirror, lid or flight data.
  const extraStart=lid?firstJoint+castCapacity:count
  function submit(source,start,end,limit,offset=0){
    const groups=chunks(mesh,source,start,end,limit)
    if(offset)for(const group of groups){group.start+=offset;group.end+=offset}
    return submitter(gl,groups)
  }
  const opaque=submit(indices,0,fixed,112)
  const moving=submit(indices,fixed,firstJoint,40)
  const animated=submit(indices,firstJoint,count)
  const depth=extra&&submit(extra.indices,extra.count,extra.indices.length,48,extraStart)
  const mirror=extra&&submit(extra.indices,0,extra.count,48,extraStart)
  const {vertices,mapping}=packVertices(mesh,lid)
  const castOffset=lid?mapping[firstJoint]:0
  const rideOffset=lid?castOffset+castCapacity:vertices.length/7
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,(extraStart+(extra?.indices.length??0))*4,gl.STATIC_DRAW)
  const write=(list,offset)=>{
    for(let i=0;i<list.length;i++)list[i]=mapping[list[i]]
    gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,offset*4,list)
  }
  write(indices,0)
  if(extra)write(extra.indices,extraStart)
  gl.bufferData(gl.ARRAY_BUFFER,rideOffset*28+(lid?rideCapacity*4:0),gl.DYNAMIC_DRAW)
  gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices)
  return {firstJoint,castOffset,roofOffset:lid?mapping[lid.start/7]*28:0,rideOffset,
    opaque,moving,animated,depth,reflect:extra&&reflectionPass(mirror,extraStart,extra.ends)}
}

// Separate scope so a persistent draw callback never retains the temporary
// vertex data or the remapping table used by the upload helpers above.
function reflectionPass(mirror,start,ends){
  return (view,rects)=>{
    const unit=view.unit*.5
    let i=0
    while(areas[i]*unit*unit>.25)i++
    mirror(view,null,rects,start+ends[i])
  }
}

export function uploadCast(gl,scene,mesh){
  const batches=chunks(mesh)
  for(const batch of batches){batch.start+=scene.firstJoint;batch.end+=scene.firstJoint}
  const {vertices,mapping}=packVertices(mesh)
  for(let i=0;i<mapping.length;i++)mapping[i]+=scene.castOffset
  gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER,scene.firstJoint*4,mapping)
  gl.bufferSubData(gl.ARRAY_BUFFER,scene.castOffset*28,vertices)
  scene.animated=submitter(gl,batches)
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
  function invalidate(){
    stored=lighting=null
  }
  function resize(width,height){
    invalidate()
    previous=null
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
  return {invalidate,resize,restore}
}
