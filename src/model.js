import {floorContacts} from './illumination.js'
import {projectLots,escapeLot,waterside,turrets,stalls} from './lots.js'
import {shopTrim,clockTrim,brassKey} from './ornaments.js'
import {hallTrim,roofTrim,avenue,towpaths,bayTrim,festival,outpost} from './campus.js'
import {actorBase,cast} from './actors.js'
import {frozenCanal,frozenJet} from './ice.js'
import {makeRide} from './pelican.js'
import {installSeason} from './seasons.js'
import {archipelago,tendrils} from './islands.js'
import {makeRoom} from './rooms.js'
import {castleRooms,castleScale,castleEntrance} from './castleMap.js'
import {makeCastle} from './castle.js'

// Use exactly the same vertex for the start and end of each circular strip.
// All the cone sections with this many sides share the same angles.
const rings=new Map()
function ring(n){
  if(!rings.has(n)){
    rings.set(n,Array.from({length:n},(_,i)=>{
      const a=Math.PI*2*(i-.5)/n
      return [Math.sin(a),-Math.cos(a),.64+.48*Math.max(0,Math.cos(a-1))+.3*Math.abs(Math.sin(a))]
    }))
  }
  return rings.get(n)
}

// Keep the replaceable outdoor cast and the flight staging area separate
// from the static upload. Sizes are in vertices and floats respectively.
export const castCapacity=65536,rideCapacity=640000
export function castMesh(season,outfit){
  return build(season,null,null,outfit,true).mesh
}
export function city(season,room=null,ride=null,outfit={}){
  return build(season,room,ride,outfit,false)
}

// The avenue runs along +Z. One unit is about one metre.
function build(season,room,ride,outfit,castOnly){
  const castle=Object.hasOwn(castleRooms,room)
  const contacts=castle?floorContacts(56,-28,-28):room?floorContacts():null
  let cursor=0,building=0
  const homes=[],lights=[]
  let lid
  let seed = 113
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296
  const pick = a => a[Math.floor(rand()*a.length)]
  const {sin,cos,PI}=Math, tau=2*PI
  const capacity=castOnly?castCapacity*7:ride?rideCapacity:castle&&room!=='office'?4600000:room?680000:4900000
  const smoke=[]
  let vertices=ride?.buffer??new Float32Array(capacity)
  function finish(data){
    if(cursor>vertices.length)throw Error('Vertex capacity exceeded')
    data.mesh=vertices.subarray(0,cursor)
    // Animation callbacks retain the modelling scope. Only the caller
    // needs the vertex store after construction (until upload on WebGL).
    vertices=null
    return data
  }
  const ink=0x18152d, wood=0x462641, stone=0x99809a, rim=0xa87369, gold=0xffbb58
  const slate=0x343376, roof=0x5355b3, snow=season===3
  const leafColors=[[0xf08db0,0xffbbcd,0xad4f90],[0x3e986e,0x82c956,0x1b5b65],
    [0xdf441b,0xff9b21,0x982143],[0x74a7eb,0xe3f6ff,0x495b9d]][season]
  const windowColor=()=>pick([0xffae48,0xffe083,0xff8a35,0xffcd6a,0xffee9e])
  let scale=1,dy=0
  let ox=0,oz=0,c=1,s=0
  function local(x,z,a,fn){
    const prev=[ox,oz,c,s]
    ;[ox,oz]=[ox+c*x-s*z,oz+s*x+c*z]
    ;[c,s]=[c*cos(a)-s*sin(a),s*cos(a)+c*sin(a)]
    fn()
    ;[ox,oz,c,s]=prev
  }
  let bay
  function world(x,y,z){
    const u=ox+c*x-s*z,v=oz+s*x+c*z
    if(bay)return [(bay.x+bay.c*u-bay.s*(v-3.25))*scale,(bay.y+y*bay.size)*scale,
      (3.25+bay.z+bay.s*u+bay.c*(v-3.25))*scale]
    return [u*scale,y*scale+dy,v*scale]
  }
  // Set the same origin for the masonry, contact map and light fixtures as
  // the root joint of the furnishings in this part of the hall.
  function section(x,y,z,yaw,size,draw){
    bay={x,y,z,c:cos(yaw)*size,s:sin(yaw)*size,size}
    draw()
    bay=null
  }
  function contact(x,y,z,w,d){
    if(!bay)return contacts.mark(ox+c*x-s*z,oz+s*x+c*z-3.25,c,s,w,d,y)
    if(bay.y>1.58)return
    const [u,h,v]=world(x,y,z),k=bay.size
    contacts.mark(u/scale,v/scale-3.25,(bay.c*c-bay.s*s)/k,(bay.c*s+bay.s*c)/k,w*k,d*k,h/scale)
  }
  function light(x,y,z,radius,color=0xff952d,strength=1){
    const source={position:world(x,y,z),radius:radius*scale*(bay?.size??1),color,strength}
    lights.push(source)
    return source
  }
  // Material ids 1 masonry, 2 emissive, 3 slate, 4 road, 5 foliage, 6 timber.
  function vertex(q,r,g,b,m){
    vertices[cursor++]=q[0];vertices[cursor++]=q[1];vertices[cursor++]=q[2]
    vertices[cursor++]=r;vertices[cursor++]=g;vertices[cursor++]=b;vertices[cursor++]=m
  }
  function face(p,col,k=1,m=0){
    const r=(col>>16)*k,g=(col>>8&255)*k,b=(col&255)*k
    // Joint meshes are authored about the joint origin. Transform a shared
    // corner once, without allocating point and triangle lists for each fan.
    const joint=m>=actorBase,code=joint?m:m+building*100
    const a=joint?p[0]:world(...p[0])
    let prev=joint?p[1]:world(...p[1])
    for(let i=2;i<p.length;i++){
      const next=joint?p[i]:world(...p[i])
      vertex(a,r,g,b,code)
      vertex(prev,r,g,b,code)
      vertex(next,r,g,b,code)
      prev=next
    }
  }
  function wall(x,y,z,w,h,col,k=1,m=0){
    face([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],col,k,m)
  }
  function box(x,y,z,w,h,d,col,m=0,hidden=0){
    if(contacts && m<actorBase && y>=0 && y<1.58 && y+h>.12 && h>.055)
      contact(x,y,z,w,d)
    let l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=y+h
    if(!(hidden&1))wall(x,y,a,w,h,col,.88,m)
    if(!(hidden&2))wall(x,y,b,w,h,col,.7,m)
    if(!(hidden&4))face([[r,y,a],[r,y,b],[r,t,b],[r,t,a]],col,1.1,m)
    if(!(hidden&8))face([[l,y,a],[l,y,b],[l,t,b],[l,t,a]],col,.64,m)
    if(!(hidden&16))face([[l,t,a],[r,t,a],[r,t,b],[l,t,b]],col,1.38,m)
    if(!(hidden&32)&&(y>3||m>=actorBase))face([[l,y,a],[r,y,a],[r,y,b],[l,y,b]],col,.42,m)
  }
  // Polygonal towers and swept spires, with highlights along the facets.
  function cone(x,y,z,r,h,rt,col,n=10,m=0){
    if(contacts && m<actorBase && y>=0 && y<.21 && h>.12)
      contact(x,y,z,1.66*r,1.66*r)
    const circle=ring(n),bottom=Math.abs(r)<1e-9,top=Math.abs(rt)<1e-9
    const pt=(i,r,h)=>[x+circle[i][0]*r,y+h,z+circle[i][1]*r]
    // A cone tip or the centre of a disc has only one corner, not a
    // collapsed second edge. This also handles the poles of round ornaments.
    let a=pt(0,r,0),b=pt(0,rt,h)
    for(let i=0;i<n;i++){
      const j=(i+1)%n,u=bottom?a:pt(j,r,0),v=top?b:pt(j,rt,h)
      face(bottom?[a,v,b]:top?[a,u,b]:[a,u,v,b],col,circle[i][2],m)
      a=u;b=v
    }
  }
  function beam(x1,y1,x2,y2,z,w,col){
    const d=w/Math.hypot(y2-y1,x2-x1)/2,a=d*(y1-y2),b=d*(x2-x1)
    face([[x1+a,y1+b,z],[x2+a,y2+b,z],[x2-a,y2-b,z],[x1-a,y1-b,z]],col)
  }
  // A square spar between arbitrary 3D points. Unlike the flat trim on
  // a facade the branches and suspension cables must work in side views.
  function spar(a,b,w,col,m=0){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],r=Math.hypot(x,z),d=Math.hypot(r,y)
    const u=r?z/r:1,v=r?-x/r:0
    const point=(p,s,t)=>[p[0]+w*.5*(s*u+t*v*y/d),p[1]+w*.5*t*r/d,p[2]+w*.5*(s*v-t*u*y/d)]
    const corners=[[1,1],[1,-1],[-1,-1],[-1,1]]
    const start=corners.map(([s,t])=>point(a,s,t)),end=corners.map(([s,t])=>point(b,s,t))
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      face([start[i],start[j],end[j],end[i]],col,[.84,.65,1,1.17][i],m)
    }
    face(start,col,.74,m)
    face(end,col,.98,m)
  }
  function hand(x,y,z,len,width,m){
    // Local to the great hall. The rotation axis is its golden boss.
    box(x,y,z,width,len,.12,ink,m)
    box(x,y+len-width,z,width*1.65,width,.16,wood,m)
  }
  function archProfile(x,y,z,w,h){
    const r=w/2,t=y+h
    return [[x-r,y,z],[x+r,y,z],[x+r,t-w*.69,z],[x+r*.69,t-w*.32,z],[x,t,z],[x-r*.69,t-w*.32,z],[x-r,t-w*.69,z]]
  }
  function arch(x,y,z,w,h,col,m=0,depth=0){
    const edge=archProfile(x,y,z,w,h)
    face(edge,col,1,m)
    if(depth){
      const back=archProfile(x,y,z+depth,w,h)
      for(let i=0;i<edge.length;i++){
        const j=(i+1)%edge.length
        face([edge[i],edge[j],back[j],back[i]],col,.73,m)
      }
    }
  }
  function entrance(){
    // Join successive pointed arches all the way back to the recessed glass.
    const profile=(z,w,top)=>archProfile(0,.59,z,w,top-.59)
    let edge=profile(69.5,7.32,14.5)
    function moulding(z,w,top,color,m=0){
      const next=profile(z,w,top)
      for(let i=1;i<edge.length;i++){
        const j=(i+1)%edge.length
        face([edge[i],edge[j],next[j],next[i]],color,1,m)
      }
      edge=next
    }
    moulding(68.52,7.32,14.5,ink)
    moulding(68.52,6.6,14,rim,1)
    moulding(68.58,6.38,13.86,gold)
    moulding(68.8,6.08,13.72,ink)
    moulding(69.15,5.36,13.25,0x744563,1)
    moulding(69.18,5.18,13.13,ink)
    moulding(69.36,5,13,0xffc676,2)
    interactive(castleEntrance,()=>face(edge,0x6755aa,1,42))
    box(0,.59,68.94,6.6,.13,1.12,stone,1)
    for(const side of [-1,1]){
      box(side*3.46,.59,68.64,.86,1.32,1.23,stone,1)
      box(side*3.46,1.91,68.64,.94,.15,1.35,rim)
      box(side*3.46,9.36,68.62,.86,.19,1.14,stone,1)
      box(side*3.46,9.55,68.62,.92,.1,1.21,gold)
    }
  }
  function glass(x,y,z,w,h,lit,col=windowColor()){
    arch(x,y-.1*h,z,w*1.35,h*1.25,ink)
    arch(x,y,z-.03,w,h,lit?col:0x31305a,lit?2:0)
    if(w>.48){
      // Projecting stone sills and narrow transoms are visible from oblique views.
      box(x,y-h*.09,z-.034,w*1.52,.115,.22,0x92768a)
      wall(x,y+h*.54,z-.051,w,.084,0x482643)
    }
    if(w>.74){
      wall(x,y,z-.05,w*.12,h,wood)
      wall(x,y+h*.54,z-.06,w,w*.12,wood)
    }
  }
  function spike(x,y,z,r,h,flag=false){
    cone(x,y,z,r,.07*h,r*.87,slate)
    cone(x,y+.07*h,z,r*.9,.37*h,r*.42,snow?0xb7d6ff:roof,10,3)
    cone(x,y+.44*h,z,r*.43,.56*h,0,snow?0x667bc4:slate,10,3)
    for(const f of [.07,.43,.65]){
      let w=r*(f<.1?.98:f<.5?.51:.32)
      cone(x,y+f*h,z,w,h*.03,w*.94,f===.43?rim:ink)
    }
    if(r>2){
      for(let i=0;i<2;i++){
        const f=.13+i*.14,w=r*(.9-(f-.07)*1.3)
        cone(x,y+f*h,z,w*1.04,h*.018,w*.98,snow?0xe2e5fc:0x282559,10)
      }
      for(let j=0;j<5;j++)local(x,z,tau*j/5,()=>{
        const t=y+h*.095
        box(0,t,-r*.78,.68,.94,.46,0x544975)
        glass(0,t+.21,-r*.78-.25,.32,.55,true,gold)
        cone(0,t+.94,-r*.78,.61,1.38,0,snow?0xe8ecff:slate,6)
      })
    }
    cone(x,y+h*.86,z,r*.133,.29,r*.084,0xdd9759,8)
    box(x,y+h-.4,z,.15,1,.15,gold)
    cone(x,y+h+.44,z,.22,.6,0,gold,6,2)
    if(flag){
      box(x,y+h,z,.11,1.9,.11,wood)
      for(let j=0;j<6;j++){
        wall(x-.28-j*.48,y+h+.6+j*.11,z,.5,1.3-j*.17,j===1?gold:0xe6344c,1,10+j)
      }
    }
  }
  function tower(x,z,y,r,h,sp,flag=false,opening=false){
    local(x,z,0,()=>{
      const n=r<1.6?8:12
      // The rear keeps extend beyond the raised courtyard. Continue their
      // plinths down to the grass, including the ones raised by a storey.
      if(scale===.71 && z>=81){
        cone(0,-4.08,0,r*1.24,4.08+y,r*1.15,0x705979,n,1)
        cone(0,-4.08,0,r*1.31,.54,r*1.28,0x544563,n,1)
        cone(0,y-.34,0,r*1.19,.37,r*1.19,rim,n)
      }
      cone(0,y,0,r,h,r,stone,n,1)
      cone(0,y+h-.7,0,r,.6,r*1.18,ink,n)
      cone(0,y+h-.25,0,r*1.18,.34,r*1.18,rim,n)
      // Chamfered base and an arcade of pilasters holding up the eaves.
      cone(0,y,0,r*1.15,h*.19,r,0x685374,n,1)
      cone(0,y+h-.79,0,r*1.06,.17,r*1.12,0xc39c7c,n)
      cone(0,y+h+.09,0,r*1.2,.11,r*1.19,0xe2b475,n)
      for(let j=0;j<n;j+=2){
        local(0,0,tau*(j+.5)/n,()=>{
          box(0,y,-r,.16,h-.55,.16,0x967f9f)
          box(0,y+h-1.28,-r-.06,.24,.68,.26,0x604e71)
          box(0,y+h-.86,-r-.12,.33,.31,.34,0xb4969c)
          if(r>2.2 && j%2===0){
            box(0,y,-r,.47,h*.49,.48,0x665473,1)
            for(let f of [.17,.33,.49])box(0,y+h*f,-r,.59,.22,.59,0xba8e86)
            cone(0,y+h*.49+.2,-r,.39,1.3,0,slate,6)
          }
        })
      }
      for(let j=0;j<Math.floor(h/4.5);j++){
        let top=y+h-1-j*4.5
        if(j%2===0)cone(0,top-2.67,0,r*1.036,.25,r*1.04,slate,n)
        for(let i=0;i<n;i+=2){
          local(0,0,tau*i/n,()=>{
            glass(0,top-2, -r*cos(PI/n)-.04,Math.min(.89,r*.48),2.05,rand()>.22)
          })
        }
      }
      if(opening){
        // A recessed, luminous hatch with a raised lip and a brass hinge.
        const top=y+h
        cone(0,top-.86,0,r,1.03,r*1.16,ink,20)
        cone(0,top-.36,0,r*.97,.001,0,0x895af5,28,2)
        for(let j=0;j<24;j++)local(0,0,j*PI/12,()=>{
          box(0,top+.15,-r*1.125,1.31,.17,.47,gold)
          box(0,top+.12,-r*.96,1.09,.065,.26,0x96faff,2)
        })
        for(const u of [-.77,.77])box(-r*1.15,top-.29,u,.74,.93,1.02,gold)
        lid={start:cursor,pivot:world(-r*1.15,top+.16,0),mouth:world(0,top+.16,0)}
        cone(0,top+.155,0,r*1.19,.01,0,wood,24)
        for(let j=0;j<12;j++)local(0,0,j*PI/6,()=>{
          box(0,top+.02,-2.35,.17,.13,4.56,0xc77f4e)
          box(0,top-.02,-3.85,.37,.15,.37,gold,2)
        })
        cone(0,top-.15,0,.71,.3,.77,gold,12)
      }
      spike(0,y+h,0,r*1.23,sp,flag)
      if(opening)lid.end=cursor
    })
  }
  // Golden rose window with radial tracery and a twelve-point bezel.
  function dial(x,y,z,r){
    function disc(radius,depth,col,m){
      const p=[]
      for(let i=0;i<24;i++)p.push([x+radius*sin(i*PI/12),y+radius*cos(i*PI/12),z-depth])
      face(p,col,1,m)
    }
    disc(r*1.27,0,ink,0)
    disc(r*1.1,.04,gold,2)
    disc(r*.98,.08,wood,0)
    disc(r*.84,.12,0xffdc74,2)
    for(let i=0;i<12;i++){
      let a=i*PI/6
      beam(x,y,x+r*sin(a),y+r*cos(a),z-.15,r*.077,wood)
    }
    disc(r*.45,.2,wood,0)
    disc(r*.31,.22,0xfff0a3,2)
    hand(x,y,z-.33,r*.75,.25,17)
    hand(x,y,z-.43,r*.54,.35,18)
    disc(.29,.57,gold,2)
    clockTrim({box,beam},x,y,z,r)
  }
  // Half-timbered gables with projecting upper floors, shingles and shop fittings.
  function house(x,z,a,w,h,paint,tiles,style){
    local(x,z,a,()=>{
      const r=w/2,d=6,b=h+w*.69
      box(0,0,d/2,w,h,d,paint,1)
      local(0,d,PI,()=>{
        face([[-r-.1,h,-.33],[r+.1,h,-.33],[0,b,-.33]],paint,1,1)
        for(let i=-1;i<=1;i++){
          glass(i*w*.28,4.14,-.38,w*.13,h-4.6,rand()>.24)
          glass(i*w*.28,.83,-.18,w*.12,1.62,rand()>.32)
        }
        for(const u of [-r,-w*.14,w*.14,r])box(u,0,-.352,.22,h,.15,wood,6)
        for(const y of [3.2,h])box(0,y,-.4,w+.3,.2,.3,wood)
        glass(0,h+.61,-.43,1,1.38,true)
      })
      for(const side of [-1,1])local(side*r,d/2,side*PI/2,()=>{
        for(const u of [-1.6,1.6]){
          glass(u,4.18,-.21,1.23,h-4.62,true)
          glass(u,.85,-.06,1.14,1.87,true)
        }
        box(0,3.35,-.18,d+.4,.25,.28,wood)
      })
      box(0,-.08,d/2,w+.18,.67,d+.22,stone,1)
      box(0,3.2,d/2,w+.29,h-3.2,d+.6,paint,1)
      face([[-r-.1,h,-.33],[r+.1,h,-.33],[0,b,-.33]],paint,1,1)
      for(const side of [-1,1]){
        const u=(r+.56)*side
        face([[0,b+.35,-.84],[u,h-.23,-.84],[u,h-.23,d+.65],[0,b+.35,d+.65]],snow?0xaea9d5:tiles,side<0?.64:1.04,3)
        beam(0,b+.34,u,h-.23,-.86,.356,ink)
        beam(0,b+.48,u,h-.09,-.9,.16,snow?0xf9edff:rim)
        for(const y of [0,3.2])box(side*(r-.05),y,y>0?-.4:-.15,.34,y>0?h-y:3.2,.32,wood,6)
        beam(side*r,h-1,side*(r-1.6),h,-.5,.23,wood)
        beam(side*r,3.3,side*(r-1.3),4.72,-.5,.18,wood)
        const u2=side*r*.53
        box(u2,h,-.45,.17,(b-h)*.45,.13,wood)
        for(let j=0;j<3;j++){
          const wx=side*(r+.18)
          box(wx,3.3,.28+(d*.5-.28)*j,.14,h-3.33,.2,wood)
        }
      }
      for(const y of [3.15,3.62,h-.21,h])box(0,y,-.4,w+.7,.19,.3,wood,6)
      glass(0,h+.5,-.4,.94,1.46,rand()>.18)
      for(let i=-1;i<=1;i++){
        const wx=i*w*.301
        glass(wx,4.22,-.48,w*.15,h-4.8,rand()>.24)
        box(wx,4.08,-.58,w*.2,.2,.32,wood)
      }
      const col=[0xff9f31,0xffc258,0xeb83ed,0xff944e,0x75edff,0x6cebe2][style]
      for(let i of [-1,1]){
        let wx=i*w*.31
        box(wx,.46,-.08,w*.34,2.28,.24,ink)
        wall(wx,.64,-.22,w*.29,1.94,col,1,2)
        wall(wx,1.9,-.26,w*.3,.105,wood)
        for(let j=-1;j<2;j++)wall(wx+j*w*.073,.61,-.3,.072,2,wood)
        box(wx,.44,-.38,w*.36,.18,.55,wood)
        for(let j=0;j<6;j++){
          const px=wx+(rand()-.5)*1.61
          box(px,.64,-.44,.19,.18+rand()*.28,.2,pick([ink,0x5c253a,0x455890,0x239ca7]))
        }
      }
      arch(0,.1,-.28,1.58,2.95,ink)
      arch(0,.1,-.32,1.21,2.8,wood)
      glass(0,1.37,-.35,.67,1,true)
      box(.38,1.1,-.48,.13,.13,.11,gold,2)
      const fabric=[0xbe293c,0x287a86,0x782d90,0xa53156,0x225688,0x136758][style]
      shopTrim({box,face,beam},building,h,w,fabric,snow)
      if(building){
        roofTrim({local,box,face,beam,cone},w,h,b,snow,building)
        bayTrim({local,box,beam,wall,light},w,h,building)
      }
      for(let j=0;j<11;j++){
        const l=-r+j*w/11,t=l+w/11
        const color=j%2===0?fabric:0xffbe83
        face([[l,3.49,-.55],[t,3.49,-.55],[t,2.75,-1.47],[l,2.75,-1.47]],snow?0xe4e1f9:color)
        wall((l+t)/2,2.47,-1.47,t-l,.29,color,.8)
      }
      // Ridge cap, stepped eaves and gabled dormers on both pitches.
      box(0,b+.24,d/2,.27,.25,d+1.93,snow?0xfef5ff:rim)
      for(const side of [-1,1]){
        for(let i=1;i<=4;i++){
          const k=i*.2
          box(side*(r+.56)*k,b+.26-k*(b+.58-h),d/2,.14,.12,d+1.5,snow?0xd4e6ff:0x442d53)
        }
        box(side*(r+.5),h-.29,d/2,.29,.26,d+1.68,wood)
        if(snow)for(let k=0;k<12;k++){
          const length=.32+.63*(.5+.5*sin(k*21))
          cone(side*(r+.56),h-.19-length,-.34+k*.56,.019,length,.142,0xbce7ff,5)
        }
        // Cut each dormer cheek and roof valley at the main roof pitch.
        const slope=(b+.58-h)/(r+.56),setback=r*.704+.34
        local(side*setback,d*.69,side*PI/2,()=>{
          const foot=b+.35-slope*setback,top=foot+2.46
          const valley=y=>(y-foot)/slope
          wall(0,foot,0,1.76,1.6,0xbf8467)
          face([[-.88,foot+1.6,0],[.88,foot+1.6,0],[0,top,0]],wood)
          glass(0,foot+.253,-.042,.84,1.14,true)
          box(0,foot+.045,-.065,1.868,.128,.204,rim)
          for(const e of [-1,1]){
            const u=e*1.05,y=top-1.026
            face([[e*.88,foot,0],[e*.88,foot+1.6,0],[e*.88,foot+1.6,valley(foot+1.6)]],0xb16c50,.87,1)
            face([[0,top,-.238],[u,y,-.238],[u,y,valley(y)],[0,top,valley(top)]],snow?0xdbf2ff:slate,1,3)
            beam(0,top,u,y,-.255,.147,rim)
            box(e*.808,foot,-.034,.137,1.599,.094,wood)
          }
        })
        // Brackets, shutters and flower boxes
        for(let i of [-1,0,1]){
          const u=i*w*.301
          box(u+side*w*.11,4.23,-.52,.32,h-4.9,.13,wood)
          if(side<0)continue
          box(u,4.02,-.6,1.62,.29,.45,0x8c4a4b)
          for(let j=0;j<6;j++){
            box(u-.65+.25*j,4.31,-.68,.22,.1+.17*rand(),.23,pick([0xe24771,0xffd251,0x439267,0x74b76b]),5)
          }
        }
        box(side*(r-.11),.18,-1.34,.14,2.52,.14,wood)
        beam(side*r,h,side*.33,b-.6,-.52,.14,wood)
      }
      box(0,.01,-.81,1.9,.21,1.08,0x86748e,1)
      box(0,.22,-.56,1.6,.18,.65,0xa78582,1)
      box(r*.63,h,2,.75,w*.64,1,wood,1)
      for(let j=1;j<=3;j++)box(r*.63,h+w*.64-j*.33,2,.83,.09,1.08,rim)
      box(r*.63,h+w*.64,2,1,.31,1.2,ink)
      for(const a of [-1,1]){
        box(r*.63+a*.416,h+w*.64+.28,2,.16,.14,1.17,rim,1)
        box(r*.63,h+w*.64+.28,2+a*.51,.69,.14,.15,rim,1)
        // Drainpipes with brass clips and projecting eave brackets.
        const px=a*(r+.32)
        cone(px,.22,d-.2,.087,h-.21,.087,0x725067,8)
        for(let i=0;i<4;i++)cone(px,.44+i*1.54,d-.2,.115,.11,.115,0xcc834c,8)
        for(let i=0;i<7;i++)box(a*(r+.21),h-.57,.15+i*.936,.64,.22,.18,wood,6)
        for(let i=0;i<6;i++){
          let dx=a*(r-.32)
          box(dx,4.52+i*.204,-.595,.46,.13,.084,style%2?0xab553b:0x4f4858,6)
        }
      }
      for(let j=0;j<12;j++)box(0,b+.36,-.625+j*.66,.34,.139,.617,snow?0xe2e8ff:0x8d5469,3)
      smoke.push(world(r*.63,h+w*.64+.32,2))
    })
  }
  function lamp(x,z,y=0){
    local(x,z,0,()=>{
      light(0,y+2.92,0,4.52)
      box(0,y,0,.33,.32,.33,ink)
      box(0,y,0,.13,2.62,.13,ink)
      for(let h of [.3,2.24,2.5,3.24])box(0,h+y,0,h>2.42?.57:.25,.11,h>2.42?.57:.25,wood)
      box(0,y+2.61,0,.38,.63,.36,0xffde68,2)
      box(0,y+2.68,-.2,.19,.46,.05,0xfffacc,2)
      cone(0,y+3.33,0,.47,.45,0,ink,6)
      box(0,y+3.76,0,.08,.2,.08,gold,2)
      for(const a of [-1,1])for(const b of [-1,1])box(a*.201,y+2.62,b*.201,.045,.65,.045,ink)
      box(0,y+.34,0,.24,.12,.24,gold)
      box(0,y+2.36,0,.26,.08,.26,gold)
    })
  }
  function tree(x,z,h){
    const f=h/5.6,leaves=[]
    function leaf(x,y,z,w,h,d,color){
      leaves.push({x,y,z,w,h,d,color,l:x-w/2,r:x+w/2,front:z-d/2,back:z+d/2,top:y+h})
    }
    cone(x,0,z,.25*f,h*.73,.094,wood,5)
    for(let i=0;i<6;i++){
      const dx=(rand()-.5)*3.2*f,dz=(rand()-.5)*2.8*f,dy=h+rand()*1.7*f-.72*Math.abs(dx)
      spar([x,2*f,z],[x+dx,dy,z+dz],.17*f,wood)
      for(let j=0;j<6;j++){
        let u=rand()*2-1,v=rand()*1.85-1
        let r=(1.03+rand()*.84)*f
        if(j%2===0){
          const tip=u>0?1:-1
          leaf(x+dx+u*f+tip*r*.45,dy+v*f+.23*r,z+dz+.31*r,.56*r,.46*r,.53*r,leafColors[v>.12?1:0])
        }
        const bx=x+dx+u*f,by=dy+v*f,bz=z+dz+(rand()-.5)*f
        leaf(bx,by,bz,r,r*.79,r,leafColors[v>.4?1:v<-.46?2:0])
        if(j===2 || j===4){
          const side=u<0?-1:1
          // Stagger the outer leaf edges and break up the flat crown.
          leaf(bx+side*.393*r,by+.61*r,bz-.34*r,.433*r,.343*r,.414*r,leafColors[v>0?1:0])
          leaf(bx+side*.285*r,by+.083*r,bz-.52*r,.236*r,.238*r,.28*r,leafColors[2])
        }
      }
    }
    // Discard a face only when its whole rectangle is inside a larger
    // tuft of the same crown. Partial overlaps keep their original edges.
    for(const a of leaves){
      let hidden=0
      for(const b of leaves){
        // Low blocks have open undersides, visible from the mirror.
        if(b===a||b.y<=3||b.l>=a.r||b.r<=a.l||b.y>=a.top||b.top<=a.y||b.front>=a.back||b.back<=a.front)continue
        const x=b.l<a.l&&b.r>a.r,y=b.y<a.y&&b.top>a.top,z=b.front<a.front&&b.back>a.back
        if(x&&y)hidden|=(b.front<a.front?1:0)|(b.back>a.back?2:0)
        if(y&&z)hidden|=(b.r>a.r?4:0)|(b.l<a.l?8:0)
        if(x&&z)hidden|=(b.top>a.top?16:0)|(b.y<a.y?32:0)
        if(hidden===63)break
      }
      box(a.x,a.y,a.z,a.w,a.h,a.d,a.color,5,hidden)
    }
  }
  function outdoorCast(){
    const start=cursor
    const actors=cast(season,{box,cone,face,spar},outfit)
    if(cursor-start>castCapacity*7)throw Error('Cast vertex capacity exceeded')
    return actors
  }
  if(castOnly){
    outdoorCast()
    return finish({})
  }
  if(ride){
    makeRide(ride,{box,cone,beam,face,local})
    return finish({})
  }
  // Give a moving prop separate joints for solid, emissive and lacquered
  // surfaces around its pivot in room coordinates.
  function interactive(id,draw){
    const saved=building
    building=id
    draw()
    building=saved
  }
  function articulated(rig,x,y,z,draw,pose){
    const start=cursor
    draw()
    const nodes=[]
    for(let i=start;i<cursor;i+=7){
      const m=vertices[i+6]
      if(m>=actorBase)continue
      const kind=m%100===2 || m%100===49?m%100:0
      nodes[kind]??=rig.joint(kind,Math.floor(m/100))
      const u=vertices[i]/scale,v=vertices[i+2]/scale-3.25
      if(bay){
        const k=bay.size**2
        vertices[i]=(bay.c*(u-bay.x)+bay.s*(v-bay.z))/k-x
        vertices[i+1]=(vertices[i+1]/scale-bay.y)/bay.size-y
        vertices[i+2]=(bay.c*(v-bay.z)-bay.s*(u-bay.x))/k-z
      }else{
        vertices[i]=u-x
        vertices[i+1]=vertices[i+1]/scale-y
        vertices[i+2]=v-z
      }
      vertices[i+6]=nodes[kind]
    }
    rig.animate((time,sky,weather)=>{
      const [dx=0,dy=0,dz=0,yaw=0,pitch=0,roll=0,size=1]=pose(time,sky,weather)
      for(const node of nodes)if(node)rig.put(node,rig.root,x+dx,y+dy,z+dz,yaw,pitch,roll,size)
    })
  }
  if(room){
    scale=castle?castleScale:4
    oz=3.25
    const build=castle?makeCastle:makeRoom
    const actors=build(room,{box,cone,arch,wall,local,face,beam,rand,pick,light,interactive,articulated,section,season},scale,oz*scale)
    return finish({homes,actors,lights,contacts:contacts.data})
  }
  // Great hall, flanking keeps, distant bell towers.
  scale=.71;dy=2.8
  local(0,37/scale-69,0,()=>{
  // Stagger the west spire in depth to clear the full sweep of the hatch.
  for(const a of [[-18,88,0,2.1,23,14,true],[-12,81,1,3.7,23,11],
    [-5.46,85.28,0,2.8,26,13],[1,92,1,4.1,32,14,true,true],[7,87,0,2.2,24,12],[13,86,0,3.6,20,11,true],
    [20,91.66,1,3.3,25,12]]) tower(...a)
  box(0,0,77,34,14,9,stone,1)
  box(0,1,74,12,19,9,0x67507a,1)
  face([[-6,20,69.5],[6,20,69.5],[0,28,69.5]],stone,1,1)
  for(const a of [-1,1]){
    for(let i=0;i<3;i++){
      const x=a*(3.25+i*1.04)
      const z=i===0?68.55:68.98
      box(x,2,z,.42,4.15,.88,stone,1)
      cone(x,6.14,z,.33,1.5,0,roof,6)
      box(x,6.09,z,.56,.11,1,gold)
    }
    beam(a*6.6,19.5,0,28,69.25,.78,slate)
    beam(a*6.6,20.2,0,28.6,69.2,.26,rim)
    for(let j=1;j<=4;j++)glass(a*(5.2+2.6*j),7.8,72.4,1.35,5,true)
    for(let j=0;j<2;j++)glass(a*(3.25+j*1.42),7.6,69.3,.8,6,true)
    tower(a*6.7,69,1,1.65,18,8,true)
    tower(a*15.3,71,0,2.28,15.2,9)

  }
  interactive(castleEntrance,()=>dial(0,18.3,69,3.35))
  entrance()
  hallTrim({beam,box,wall,face})

  for(const a of [-1,1]){
    face([[a*6,20,69.5],[a*6,20,79],[0,28,79],[0,28,69.5]],snow?0xc0cef1:roof,1,3)
    face([[a*17,14,72.5],[a*17,14,81.5],[a*17,18,77]],stone)
    face([[-17,14,77+a*4.8],[17,14,77+a*4.8],[17,18,77],[-17,18,77]],snow?0x9daced:roof,.83,3)
  }
  face([[-6,20,79],[6,20,79],[0,28,79]],stone)
  local(0,81.5,PI,()=>{
    for(let i=-7;i<=7;i++)glass(i*2.15,5,-.05,1,7,true)
  })
  })
  scale=1;dy=0

  const grass=[0x658362,0x378564,0xb16d36,0xb7d5f7][season]
  function level(x,y,z,draw){
    const floor=dy
    dy+=y
    local(x,z,0,draw)
    dy=floor
  }
  // Rock strata, curtain walls and hanging crystals around the island.
  function island(x,z,w,d,y,deep){
    const main=w>20,n=main?80:19
    local(x,z,0,()=>{
      // Several scales of erosion give the headlands different profiles.
      // Keep the two waterfall lips flush with the canals, and cut back
      // the front headland so the low footbridge has open sky underneath.
      const contour=Array.from({length:n},(_,i)=>{
        const t=tau*i/n
        const remote=Math.min(1,Math.max(0,(Math.abs(Math.abs(w*sin(t))-2.8-16)-.3)/4))
        const relief=.066*sin(5*t+.7)+.094*sin(3*t-.2)+.052*cos(9*t)+.042*sin(16*t-.7)+.041*(rand()-.5)
        const lip=cos(t)>.7?Math.min(remote,Math.max(0,(Math.abs(w*sin(t))-7)/5)):1
        return main?1+lip*Math.max(-.043,relief+.082):1+.91*relief
      })
      const pt=(i,r,h)=>{
        if(!r)return [0,y+h,0]
        const t=tau*(i%n)/n
        // The front rail and the rear keep need a full ledge. Preserve
        // the erosion seed, canal lips and clear span below the footbridge.
        const support=!main?0:cos(t)<-.96?1.052:cos(t)>.91?1:0
        const k=Math.max(contour[i%n],support)
        const depth=h<-.9?h*(.76+.18*sin(5*t)+.17*cos(3*t)+.28*k):h
        return [sin(t)*w*r*k,y+depth,-cos(t)*d*r*k]
      }
      for(let i=0;i<n;i++){
        const f=.7+rand()*.32
        face([[0,y,0],pt(i,1,0),pt(i+1,1,0)],grass,1,5)
        for(const [a,b,u,v,t] of [[1,1,0,-.8,grass],[1,.85,-.8,-deep*.52,0x422f5b],
          [.85,.39,-deep*.52,-deep*.85,0x2d2550],[.39,0,-deep*.85,-deep,0x231e44]]){
          const band=[pt(i,a,u),pt(i+1,a,u),pt(i+1,b,v)]
          if(b)band.push(pt(i,b,v))
          face(band,t,f,1)
        }
        let [xx,,zz]=pt(i,.935,0)
        const r=w*(2.94/n)
        const tip=deep*(.6+rand()*.65)
        cone(xx,y-tip,zz,0,Math.max(deep*.48,tip-deep*.65),r,pick([0x3b2959,0x513666,0x272047]),6,1)
        const rock=pick([0x452a5a,0x372451,0x4a365e])
        cone(xx,y-deep*.7,zz,r*.45,deep*.67,r*1.6,rock,6,1)
        cone(xx,y-deep*.03,zz,r*1.6,0,0,rock,6,1)
        if(i%5===0)crystal(xx*1.075,y-deep*.41,zz*1.075,r*.54)
        if(i%(main?4:6)===2 && (!main || Math.abs(Math.abs(xx)-19)>5)){
          const [u,,v]=pt(i,1,0),d=Math.hypot(xx,zz)
          const tx=xx+r*1.582*xx/d,tz=zz+r*1.582*zz/d
          spar([u*.972,y+.054,v*.972],[tx,y-deep*.016,tz],.139,0x44804a,5)
          tendrils({box,spar},tx,y-deep*.016,tz,season,i)
        }
        if(main && contour[i]>1.065){
          const [sx,,sz]=pt(i,.96,0)
          const b=1.6+rand()*1.25, height=rand()*2.2
          cone(sx,-3,sz,b,3+height,b*.8,0x59446a,7,1)
          cone(sx,height,sz,b*.87,.53,b*.79,grass,7,5)
          cone(sx,height+.53,sz,b*.79,.01,0,grass,7,5)
          if(contour[i]>1.13 && i%2===0 && (sz>7 || Math.abs(sx)>7)){
            dy=height+.54
            tree(sx,sz,3+rand()*3)
            dy=0
          }
        }
      }
    })
  }
  function crystal(x,y,z,r){
    cone(x,y-r*1.7,z,.01,r*1.7,r,0x5942cb,6,9)
    cone(x,y,z,r,r*2.7,.01,0x58ddff,6,9)
  }
  island(0,27,42,30,-.04,12)
  // High court, parapets and staircase
  box(0,0,42,34,3,17,stone,1)
  box(0,2.88,42,34.4,.34,17.4,snow?0xcbdfff:rim,1)
  for(let i=-16;i<=16;i+=2){
    if(Math.abs(i)>5)box(i,3.2,33.8,1.3,1,.95,stone,1)
    box(i,3.2,50,1.3,1,.95,stone,1)
  }
  for(let i=0;i<20;i++)box(0,0,26+i*.38,10,.16*(i+1),.39,0x877097,27)
  for(const a of [-1,1]){
    for(let i=0;i<20;i++)box(a*5,0,26+i*.38,.59,1+.16*i,.4,rim)
    lamp(a*4.9,33.4,4.14)
    lamp(a*5,25.9,1.1)
    const [tx,tz,tr]=turrets[0]
    tower(a*tx,tz,0,tr,13,9,true)
    tower(a*16.34,48.76,0,1.85,10,7)
    for(let j=0;j<3;j++){
      box(a*16.8,3,38+j*4,1.3,2,3.6,stone,1)
      lamp(a*16.8,38+j*4,5)
    }
  }
  // Two rows along the fountain lane. Record the exact triangle ranges for
  // picking and an anchor above each roof for keyboard-accessible signs.
  function shop(id,height,paint,roofColor,style){
    const [x,z,angle,width]=projectLots[id]
    building=id+1
    const start=cursor
    house(x,z,angle,width,height,paint,roofColor,style)
    const ridge=height+width*.69,isArcade=projectLots[id]===escapeLot
    if(isArcade)local(x,z,angle,()=>{
      box(0,ridge+.42,3,.18,1.42,.18,wood,6)
      box(0,ridge+.83,3,.34,.23,.34,gold)
      brassKey({box},0,ridge+2,3,.25)
    })
    homes[id]={start,end:cursor,anchor:[x-3*sin(angle),ridge+(isArcade?5.4:0),z+3*cos(angle)]}
    building=0
  }
  // Canal with falls and cobbled bridges. Animated strips flow down the cliffs.
  for(const a of [-1,1]){
    const x=a*19
    if(snow)frozenCanal(x,{box,cone,face})
    else box(x,-.1,21,5,.22,31,0x2d93c7,7)
    for(let i=0;i<17;i++){
      const u=x+i*.3-2.4
      const end=27+rand()*9,top=27-30*Math.sqrt(1-u*u/1764)-.45
      const thickness=.33+rand()*.62,color=pick([0x46e0fc,0x36a5ec,0x2f80dc,0x217bc8]),foam=rand()*.53
      if(snow)continue // Keep the scenery seed aligned across seasons.
      box(u,-.04,(top+7)/2,.32,.18,7.1-top,0x2b83bd,7)
      box(u,-end,top,.32,end+.1,thickness,color,8)
      box(u,.1,top,.31,foam,.41,0x8be7fa,2)
    }
    for(let z of [14,29]){
      box(x,.19,z,6.42,.38,4,0x8c7597,1)
      // The underside also closes the bridge in its reflected view.
      face([[x-3.21,.19,z-2],[x+3.21,.19,z-2],[x+3.21,.19,z+2],[x-3.21,.19,z+2]],0x493959)
      for(const b of [-1,1]){
        box(x,.57,z+1.91*b,6.42,.57,.27,stone,1)
        for(let j=-3;j<=3;j++){
          const u=x+j*.93,v=z+1.91*b
          box(u,1.108,v,.54,.109,.417,snow?0xdceaff:rim,1)
        }
        for(const c of [-1,1])lamp(x+3*c,z+1.91*b,1)
      }
    }
    // Alchemy and archive towers
    const [tx,tz,tr]=turrets[1]
    tower(a*tx,tz,0,tr,a<0?14:11,a<0?9:7,true)
    const lot=([u,v,angle,width])=>[a*u,v,a*angle,width]
    house(...lot(waterside[0]),7.7,0xffb473,a<0?0x844189:0x9c354b,a<0?2:0)
    house(...lot(waterside[1]),5.9,0xb37c61,0x563c77,1)
    house(...lot(waterside[2]),6.7,0x956995,0x77376a,3)
    const offset=a<0?0:4
    shop(offset,  6.5,0xffce84,a<0?0x7355a9:0xc83a36,a<0?2:1)
    shop(offset+1,5.9,0xffaf7b,a<0?0xa0445a:0x2d688f,a<0?0:4)
    shop(offset+2,6.7,0xf5c990,a<0?0x28646d:0x8757a7,a<0?1:3)
    shop(offset+3,6.3,0xfca35b,a<0?0xad4636:0x623668,3)
    for(const [x,z,h] of [[4.61,3.52,2.21],[15.94,5.36,2.02],[16,10.32,1.85],[16,20.72,1.95],[22.87,8.35,4.27],[23.87,10.43,2.58],
      [35.731,16.33,3.36],[35.4,26,4.41],[36,32,5],[36.54,37,5.37],[29.28,41.24,4.53],
      [20.36,49.24,3.14],[10.13,55.54,3.31],[a<0?7.49:5.39,56.29,2.76],[5.12,20.25,1.91]]){
      tree(a*x,z,h*(.84+.3*rand()))
    }
    for(let z of [1.765,18,22.657])lamp(a*4.7,z)
    lamp(a*5.638,10.27,.087)
    lamp(a*6.7,35.34,3.2)
    // Keep the walkways lit without burying lanterns in the shops.
    for(const z of [7.28,32.36])lamp(a*6.23,z)
    for(let i=0;i<48;i++){
      let t=.12+rand()*2.9
      if(Math.abs(40*sin(t)-19)<3) continue
      if(i%4===0){
        const w=1+rand(),h=.5+rand()*1.16,color=pick(leafColors)
        const u=38*sin(t)
        // Keep the front cliffs clear under both rows of houses.
        if(Math.abs(u-19)>3.96 && (u>35 || cos(t)<0))box(a*u,0,27-27*cos(t),w,h,1.5,color,5)
      }
    }
    // Waterfront crenellations
    for(let j=0;j<19;j++){
      if(j%7>3 || j===3)continue
      const t=.65+j*.092
      local(a*38.9*sin(t),27-28*cos(t),a*t,()=>{
        box(0,0,0,3.9,.75,.9,stone,1)
        box(0,.75,0,1.2,.6,.98,snow?0xd4e8ff:rim)
        if(j%4===0)lamp(0,0,1.35)
      })
    }
  }
  box(0,-.15,13,12,.19,30,stone,4)
  for(const a of [-1,1]){
    box(a*26,-.1,20.655,10,.16,4.69,stone,4)
  }
  // Market terraces. Timber stands with striped cloth and individual wares.
  function stall(x,z,yaw,accent){
    local(x,z,yaw,()=>{
      box(0,.01,0,3.54,.19,2.25,wood)
      box(0,.2,-.63,3.19,.82,.8,0x84443a,6)
      for(const e of [-1,1]){
        for(const v of [-1,1])box(e*1.48,.13,v*.86,.11,2.82,.11,wood)
        box(0,.94,e*.63,3.52,.17,.89,rim)
        for(let i=0;i<9;i++){
          const l=(i-4.5)*.417,r=l+.417,col=i%2?0xffdda8:accent
          face([[l,3.38,0],[r,3.38,0],[r,2.8,e*1.28],[l,2.8,e*1.28]],col,1,6)
          wall((l+r)/2,2.51,e*1.28,.417,.33,col)
        }
      }
      for(let j=0;j<7;j++){
        const color=pick([0xffc42c,0x64ced5,0xe04436,0xbe43e9])
        box((j-3)*.417,1.08,-.61,.3,.28,.29,color)
        box((j-3)*.417,1.36,-.61,.16,.17,.15,gold)
      }
      box(0,1.13,.37,.57,.88,.53,slate)
      box(0,2,.37,.6,.58,.6,0xffbb79)
      box(0,2.54,.37,.7,.13,.69,wood)
      for(const e of [-1,1]){
        box(e*.13,2.25,.067,.071,.114,.024,ink)
        box(e*.287,2.34,.135,.092,.211,.18,wood)
        box(e*.331,1.44,.252,.16,.431,.226,accent)
        box(e*.331,1.427,.078,.15,.176,.324,0xffbb79)
      }
      box(0,1.808,.087,.58,.107,.12,gold)
      box(0,1.298,.073,.38,.487,.087,0xffdb89)
      cone(0,2.654,.37,.272,.22,.21,accent,8)
      cone(0,2.874,.37,.211,.046,.001,gold,8)
    })
  }
  for(const a of [-1,1]){
    stalls.forEach(([x,z,angle],i)=>stall(x*a,z,angle*a,i?0x346ab0:a<0?0xb53f65:0x187577))
    // Canal coping and bridge approach
    for(const e of [-1,1]){
      for(let i=0;i<29;i++){
        let z=5+i
        if(Math.abs(z-14)<=2||Math.abs(z-29)<=2)continue
        box(19*a+e*2.7,.04,z,.53,.42,.94,0x95839f,1)
      }
    }
    // Leave the central span of the railing open for the island bridge.
    for(let i=1;i<11;i++){
      const t=.03+i*.034
      local(a*40.9*sin(t),27-29.4*cos(t),a*t,()=>{
        box(0,0,0,.24,1.24,.24,wood)
        for(let y of [.35,.96])box(0,y,0,1.52,.13,.13,rim)
        if(i%4===0)box(0,1.23,0,.35,.47,.34,gold,2)
      })
    }
  }
  // Ornamental fountain with a levitating crystal
  cone(0,.1,13,2.85,.61,2.98,stone,16)
  // Flat reflective basin. Close the gap behind the raised coping.
  cone(0,.71,13,2.95,.087,2.93,slate,24)
  cone(0,.797,13,2.93,0,0,snow?0x88ddff:0x247caf,24,snow?36:7)
  cone(0,.7,13,1.15,1,.45,slate)
  cone(0,1.7,13,.56,.39,1.33,gold)
  for(let i=0;i<24;i++)local(0,13,tau*i/24,()=>{
    box(0,.58,-2.91,.735,.34,.33,0xb49baf,1)
    if(i%3===0){
      cone(0,.9,-2.88,.18,.4,.31,slate,6)
      cone(0,1.3,-2.88,.25,.35,0,0x93f1ff,6,2)
      if(snow)frozenJet({cone,box})
      else{
        // Two ribbons form a continuous stream. The travelling droplets
        // use the same parabola in the vertex shader.
        const jet=(t,x,y)=>[x,1.86+1.75*t-2.81*t*t+y,-1.02-1.42*t]
        for(let j=0;j<14;j++){
          const a=j/14,b=(j+1)/14
          face([jet(a,-.061,0),jet(a,.061,0),jet(b,.061,0),jet(b,-.061,0)],0x65ccfb,1,7)
          face([jet(a,0,-.061),jet(a,0,.061),jet(b,0,.061),jet(b,0,-.061)],0x86eeff,1,7)
        }
        for(let k=0;k<4;k++)box(0,1.8,-1.02,.089,.092,.093,0xc2faff,43+k)
      }
    }
  })
  crystal(0,3.65,13,.72)
  // Small floating observatories around the main island.
  for(const [x,z,y,r] of [[-52.3,39,7,6],[49.6,41,9,5.2],[42,2,3,3.2],[-38,-1,1,2.6]]){
    island(x,z,r,r*.86,y,r*1.54)
    if(r>5){
      tower(x,z,y,1.85,6.6,6,true)
      tower(x-3.166,z-.881,y,1,4,4)
      crystal(x+2.723,y+1.931,z-.73,.86)
    }else crystal(x,y+3,z,1.25)
    outpost({box,local,cone,face},x,y,z,r,season)
  }
  // Armillary rings built from small brass bars, with orbiting star stones.
  function armillary(x,y,z,r){
    for(let i=0;i<32;i++){
      local(x,z,i*tau/32,()=>{
        box(0,y,-r,.204*r,.064,.083,i%4===0?0xffee8e:0xf9a141,19)
        if(i%4===0)box(0,y-.12,-r,.14,.33,.13,0xfff6ac,19)
      })
    }
  }
  armillary(0,4.2,13,1.66)
  armillary(42,6,2,2.4)
  armillary(-38,4,-1,2.4)
  // Buoyant paper lanterns drift in the air lanes beside the towers.
  for(let i=0;i<13;i++){
    const t=i*tau/13
    const x=42*sin(t),z=27+30*cos(t),y=5+rand()*12
    if(Math.abs(x)<13)continue
    box(x,y,z,.54,.79,.54,0xffae47,26)
    for(let v of [0,.8])box(x,y+v,z,.59,.12,.59,0x52253d,26)
    box(x,y-.34,z,.15,.37,.15,0xc33833,26)
    box(x,y-.7,z,.066,.16,.066,0xffcc66,26)
  }
  towpaths({box,local,face},snow)
  avenue({local,box,face,wall,cone,beam},season)
  installSeason(season,{box,cone,local,rand,pick,face})
  // The key shop sits beyond the end of the lane. Build it after the other
  // seasonal scenery so its random details don't reshuffle the main island.
  island(-1.6,-11.26,6.86,6.35,-.04,8.5)
  cone(.54,-.22,-7.83,2.64,.24,2.59,stone,16,1)
  cone(.54,.02,-7.83,2.59,.01,0,snow?0xc1dbff:rim,16,1)
  for(let i=0;i<12;i++){
    const z=-2.16-i*.34
    box(0,-.116,z,3.46,.17,.33,i%2?0xa6603d:0x874631,6)
    for(const a of [-1,1])box(a*1.25,.054,z,.077,.016,.075,gold)
  }
  for(const a of [-1,1]){
    const x=a*1.58
    box(x,-.45,-4.04,.28,.34,4.22,wood,6)
    for(const y of [.37,.97])box(x,y,-4.04,.15,.13,4.07,snow?0xdeecff:rim)
    for(const z of [-2.11,-3.98,-5.85]){
      box(x,-.48,z,.25,1.67,.25,wood,6)
      box(x,1.13,z,.34,.13,.34,gold)
      if(z===-3.98)continue
      box(x,1.26,z,.29,.45,.29,0xffcf6d,2)
      cone(x,1.71,z,.34,.31,.05,slate,6)
      light(x,1.48,z,2.5,0xffab4b,.72)
    }
  }
  shop(8,6.61,0xf2bd7a,0x15756b,5)
  const pendant=festival({local,box,spar,face,cone},outfit.trim??1,season)
  seed=421
  archipelago({local,island,level,box,cone,face,beam,light,spar,interactive,arch,wall,pendant},season)
  const actors=outdoorCast()
  lid.rest=vertices.slice(lid.start,lid.end)
  return finish({homes,smoke,lid,actors,lights})
}
