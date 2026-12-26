import {actorBase} from './actors.js'

// Preserve triangle order for depth ties and picking. Static chunks are short
// runs in modelling order. Joints have local bounds and move as a unit.
export function chunks(mesh,indices,from=0,to=indices?.length??mesh.length/7,limit=96){
  const batches=[]
  let i=from
  while(i<to){
    const start=i,mat=mesh[(indices?indices[i]:i)*7+6]
    const joint=mat>=actorBase?(mat-actorBase)*16:-1
    let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity
    let pad=0
    const stop=joint>=0?to:Math.min(to,i+limit*3)
    for(;i<stop;i+=3){
      let v=(indices?indices[i]:i)*7
      const code=mesh[v+6]
      if(joint>=0?code!==mat:code>=actorBase)break
      if(joint<0){
        const k=code%100
        // Account for every displacement in the outdoor vertex shader.
        if(k===17||k===18)pad=6
        else if(k>=43&&k<=46)pad=Math.max(pad,1.5)
        else if((k>=9&&k<=19)||k===26)pad=Math.max(pad,.7)
      }
      for(const end=v+21;v<end;v+=7){
        const x=mesh[v],y=mesh[v+1],z=mesh[v+2]
        minX=Math.min(minX,x);maxX=Math.max(maxX,x)
        minY=Math.min(minY,y);maxY=Math.max(maxY,y)
        minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z)
      }
    }
    batches.push({start,end:i,joint,x:(minX+maxX)*.5,y:(minY+maxY)*.5,z:(minZ+maxZ)*.5,
      rx:(maxX-minX)*.5+pad,ry:(maxY-minY)*.5+pad,rz:(maxZ-minZ)*.5+pad})
  }
  return batches
}

// Work in top-left canvas pixels, even for a mirror whose scissors are
// bottom-left half-size pixels. Keep a guard pixel for subpixel rasterisation.
export function visible(batch,view,pose,rects){
  let {x,y,z,rx,ry,rz,joint:j}=batch
  if(j>=0){
    const a=pose[j],b=pose[j+1],c=pose[j+2],d=pose[j+4],e=pose[j+5],f=pose[j+6]
    const g=pose[j+8],h=pose[j+9],i=pose[j+10]
    // Folded umbrellas and inactive performers have a collapsed transform.
    if(!(a||b||c||d||e||f||g||h||i))return false
    if(!view)return true // An off-screen actor can still cast a shadow.
    const X=a*x+b*y+c*z+pose[j+3],Y=d*x+e*y+f*z+pose[j+7]
    z=g*x+h*y+i*z+pose[j+11];x=X;y=Y
    const w=Math.abs(a)*rx+Math.abs(b)*ry+Math.abs(c)*rz
    const height=Math.abs(d)*rx+Math.abs(e)*ry+Math.abs(f)*rz
    rz=Math.abs(g)*rx+Math.abs(h)*ry+Math.abs(i)*rz;rx=w;ry=height
  }
  if(!view)return true
  const {target,right,up,unit,w,h,cx,cy}=view
  if(rects && y+ry<.04)return false
  x-=target[0];z-=target[2];y=(rects?-y:y)-target[1]
  const u=cx+unit*(x*right[0]+z*right[2])
  const du=1+unit*(Math.abs(right[0])*rx+Math.abs(right[2])*rz)
  if(u+du<0 || u-du>w)return false
  const v=cy-unit*(x*up[0]+y*up[1]+z*up[2])
  const dv=1+unit*(Math.abs(up[0])*rx+Math.abs(up[1])*ry+Math.abs(up[2])*rz)
  if(v+dv<0 || v-dv>h)return false
  if(!rects)return true
  const sx=Math.ceil(w/2)/w,sy=Math.ceil(h/2)/h
  for(let k=0;k<rects.length;k++){
    const box=rects[k]
    if((u+du)*sx>=box[0] && (u-du)*sx<=box[0]+box[2] &&
       (h-v+dv)*sy>=box[1] && (h-v-dv)*sy<=box[1]+box[3])return true
  }
  return false
}

// Join nearby runs before submission. Reuse the visible ranges of the
// scenery while a camera is still, but always check the current pose.
export function submitter(gl,batches){
  const starts=new Uint32Array(batches.length),ends=new Uint32Array(batches.length)
  let previous,scissors,limit,n
  return function draw(view,pose,rects,end=Infinity){
    if(pose||view!==previous||rects!==scissors||limit!==end){
      n=0
      for(const batch of batches){
        if(batch.start>=end)break
        if(!visible(batch,view,pose,rects))continue
        // Drawing a few short gaps costs less than hundreds of driver calls.
        if(!n||batch.start>ends[n-1]+3*400)starts[n++]=batch.start
        ends[n-1]=Math.min(batch.end,end)
      }
      previous=view;scissors=rects;limit=end
    }
    for(let i=0;i<n;i++)gl.drawElements(gl.TRIANGLES,ends[i]-starts[i],gl.UNSIGNED_INT,starts[i]*4)
  }
}

// Pack exact repeats (not merely coincident positions). A small direct-mapped
// table bounds memory and work even for meshes with hundreds of thousands of
// vertices. A collision is a missed reuse, never a change to the geometry.
// Leave the hinged roof contiguous so the animation can still upload it whole.
export function packVertices(mesh,lid){
  const table=new Int32Array(8192).fill(-1),mapping=new Uint32Array(mesh.length/7)
  const bits=new Uint32Array(mesh.buffer,mesh.byteOffset,mesh.length)
  const start=lid?.start??-1,end=lid?.end??-1
  let cursor=0
  for(let i=0;i<bits.length;i+=7){
    const key=(Math.imul(bits[i],73856093)^Math.imul(bits[i+1],19349663)^Math.imul(bits[i+2],83492791))>>>19
    const candidate=table[key]
    const movable=i>=start && i<end
    if(!movable && candidate>=0 && bits[candidate]===bits[i] && bits[candidate+1]===bits[i+1] &&
       bits[candidate+2]===bits[i+2] && bits[candidate+3]===bits[i+3] && bits[candidate+4]===bits[i+4] &&
       bits[candidate+5]===bits[i+5] && bits[candidate+6]===bits[i+6]){
      mapping[i/7]=candidate/7
      continue
    }
    if(!movable)table[key]=cursor
    mapping[i/7]=cursor/7
    for(let k=0;k<7;k++)bits[cursor++]=bits[i+k]
  }
  return {vertices:mesh.subarray(0,cursor),mapping}
}
