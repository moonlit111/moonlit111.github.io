import {mix,smooth,clamp} from './residents.js'
import {hallFlight} from './towers.js'
import {instrument} from './instruments.js'

const {sin,cos,atan2,hypot,PI}=Math
// Fill each row from the centre out, so nobody crosses a settled player.
const desks=[
  ['violin',1.76,3.51],['cello',1.76,3.51],['violin',3.18,3.51],['cello',3.18,3.51],
  ['viola',4.72,3.51],['bass',4.72,3.51],['drum',0,5.91],['flute',1.8,5.36],
  ['flute',1.8,5.36],['trumpet',3.65,5.36],['trumpet',3.65,5.36]
]
const rows=[[3.46,2.16],[5.49,3.34]]
const edge=5.32,run=.24,steps=10,floor=.031
function platform(g,stage){
  for(const [z,h] of rows){
    const slab=(x,w,top)=>{
      g.box(x,0,z,w,top-.02,2.02,0x522436,stage)
      g.box(x,top-.14,z,w,.09,2.04,0xffbd56,stage)
      g.box(x,top-.06,z,w,.06,2.04,0x883944,stage)
    }
    slab(0,edge*2,h)
    for(const s of [-1,1])for(let n=1;n<steps;n++){
      slab(s*(edge+(n-.5)*run),run,h*(steps-n)/steps)
    }
    for(let j=-5;j<=5;j++)g.box(j,.01,z-1.024,.08,h-.16,.063,0xb64722,stage)
  }
}

// Straight segments and quadratic turns in the right wing, mirrored at the
// end for the left wing. The mesh faces local -Z. Use the path tangent for
// yaw, including through the two turns around the foot of the banister.
function path(x,z,...points){
  let length=0
  const segments=points.map(([u,v,a=(x+u)/2,b=(z+v)/2])=>{
    const dx=a-x,dz=b-z,ex=u-a,ez=v-b
    const size=(hypot(u-x,v-z)+hypot(dx,dz)+hypot(ex,ez))/2
    const segment={x,z,dx,dz,ex,ez,start:length,size}
    length+=size
    x=u;z=v
    return segment
  })
  function at(distance){
    const p=segments.findLast(s=>s.start<=distance)
    const t=clamp((distance-p.start)/p.size)
    const dx=mix(p.dx,p.ex,t),dz=mix(p.dz,p.ez,t)
    return {x:p.x+t*(p.dx+dx),z:p.z+t*(p.dz+dz),yaw:atan2(dx,-dz)}
  }
  return {length,at}
}

// One foot stays planted while its partner travels two treads. The moving
// boot rises before going forward uphill, and clears the lip before dropping
// downhill. Foot offsets passed to resident are in the player's local units.
function flight(progress,count,depth,height,size){
  const beat=progress*(count+1),i=Math.min(count,Math.floor(beat)),f=beat-i
  const along=clamp((beat-.5)/count)*count,y=height(along)
  const feet=[0,1].map(side=>{
    let step=i,h=height(i)
    if(side===i%2){
      const a=Math.max(0,i-1),b=Math.min(count,i+1)
      step=mix(a,b,smooth((f-.18)/.64))
      h=mix(height(a),height(b),smooth((f-(height(a)>height(b)?.68:0))/.32))+.087*sin(PI*f)
    }
    return [(step-along)*depth/size,(h-y)/size]
  })
  return {distance:along*depth,y,feet}
}

function procession(x,y,z,size,u,v,rank){
  const {x:pivot,start,end,count,rise,carpet,open}=hallFlight
  const side=Math.sign(x),sx=sin(open),cz=cos(open)
  const depth=(end-start)/count,top=count*rise+carpet
  // Leave room for the heel on the way down and for the toe on the way up.
  const heel=.184,toe=.183
  const balcony=path(Math.abs(x),z,[pivot+1.22,z],
    [pivot+sx*heel,end-cz*heel,pivot-(z-end)*sx/cz,z])
  const bottom=end-start+heel,bx=pivot+sx*bottom,bz=end-cz*bottom
  const lane=1.12,aisle=8.35,approach=edge+(steps-1)*run+toe
  const hall=path(bx,bz,[bx-.78,lane,bx+(bz-lane)*sx/cz,lane],
    [aisle+.7,lane],[aisle,lane+.7,aisle,lane],[aisle,v-.53],
    [aisle-.53,v,aisle,v],[approach,v])
  const deck=rows[v>4?1:0][1],goal=-side*atan2(u,v+3)
  const walk=2.2,down=walk+balcony.length/2.32,across=down+5.52
  const climb=across+hall.length/3.36,cross=climb+(v>4?1.91:1.72)
  const arrive=cross+(approach-steps*run-u)/2.86
  function level(route,d,h){
    const moving=smooth(Math.min(d,route.length-d)/.31)
    const phase=PI*d/.475
    return {...route.at(d),y:h,stride:.28*sin(phase)*moving,step:.17*cos(phase)*moving}
  }
  const stage=path(approach-steps*run,v,[u,v])
  function position(t){
    if(t<walk)return {x:Math.abs(x),y,z,yaw:-PI*smooth((t-.42)/.65)+PI/2*smooth((t-1.76)/.44)}
    if(t<down){
      const d=(t-walk)*2.32
      return level(balcony,d,mix(y,top,smooth((d-balcony.length+1.3)/.49)))
    }
    if(t<across){
      const {distance,y,feet}=flight((t-down)/(across-down),count,depth,
        n=>mix(top-Math.min(n,count-1)*rise,floor,clamp(n-count+1)),size)
      return {x:pivot+sx*(heel+distance),y,z:end-cz*(heel+distance),yaw:open,feet}
    }
    if(t<climb)return level(hall,(t-across)*3.36,floor)
    if(t<cross){
      const {distance,y,feet}=flight((t-climb)/(cross-climb),steps,run,
        n=>Math.max(0,1-n)*floor+deck*n/steps,size)
      return {x:approach-distance,y,z:v,yaw:-PI/2,feet}
    }
    if(t<arrive)return level(stage,(t-cross)*2.86,deck)
    const ready=smooth((t-arrive)/.5)
    return {x:u,y:deck,z:v,yaw:mix(-PI/2,side*goal,ready),ready}
  }
  return {goal,deck,at:t=>{
    const age=t+20-rank*.415
    const p=position(age)
    p.x*=side
    p.yaw*=side
    p.reach=smooth((age-.92)/.36)
    p.take=smooth((age-1.28)/.44)
    return p
  }}
}

export function ensemblePlayer(g,rig,node,pose,i,x,y,z,size){
  if(!desks[i])return ()=>false
  const [type,u,v]=desks[i]
  // Leave room to carry the bows past the upper newel.
  z+=.17
  const stage=i===0?rig.joint():null
  if(stage)platform(g,stage)
  const route=procession(x,y,z,size,u,v,i>>1)
  const play=instrument(g,rig,node,type,[x,y,z,size],[Math.sign(x)*u,route.deck,v,route.goal])
  return (t,motion)=>{
    const active=motion&&Number.isFinite(t)
    if(stage)rig.put(stage,rig.root,0,0,0,0,0,0,active?1:0)
    if(!active){
      play(null)
      return false
    }
    const p=route.at(t)
    rig.put(node,rig.root,p.x,p.y,p.z,p.yaw,0,0,size*smooth((t+20)*2))
    const {hands,stroke}=play(p,t,motion,i)
    pose(t,hands,{feet:p.feet,stride:p.stride,step:p.step,
      lean:.055+.058*p.reach*(1-p.take),nod:-.12+.05*stroke,sway:.042*stroke})
    return true
  }
}
