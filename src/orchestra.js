import {mix,smooth,clamp} from './residents.js'

const {sin,cos,atan2,PI}=Math
const gold=0xffbd56,wood=0xb64722,dark=0x362033,silver=0xffefcd
// Positions leave the piano platform and the two stair landings clear.
const desks=[
  ['violin',2.03,3.35],['cello',2.03,3.35],['violin',3.31,3.53],['cello',3.31,3.53],
  ['viola',4.64,3.28],['bass',4.64,3.28],['flute',1.8,5.25],['flute',1.8,5.25],
  ['trumpet',3.65,5.13],['trumpet',3.65,5.13],['drum',.25,5.56]
]

function instrument(g,rig,type){
  const main=rig.joint(),tool=rig.joint()
  const box=(x,y,z,w,h,d,c,id=main)=>g.box(x,y,z,w,h,d,c,id)
  const cone=(y,r,h,top,c)=>g.cone(0,y,0,r,h,top,c,12,main)
  const low=type==='bass'||type==='cello'
  if(type==='drum'){
    cone(-.44,.32,.49,.59,wood)
    cone(.04,.61,.09,.61,gold)
    cone(.13,.57,.03,.57,silver)
    for(const s of [-1,1]){
      box(.29*s,-.87,0,.06,.65,.07,dark)
      box(.28*s,0,-.52,.04,.05,.6,gold,tool)
      box(.28*s,-.025,-.55,.09,.1,.1,silver,tool)
    }
  }else if(type==='flute'){
    box(-.31,-.042,0,1.34,.084,.085,silver)
    for(let i=0;i<8;i++)box(-.87+i*.137,.035,0,.075,.043,.097,gold)
  }else if(type==='trumpet'){
    cone(0,.048,.88,.064,gold)
    cone(.88,.065,.22,.242,gold)
    cone(1.1,.25,.027,.25,silver)
    cone(1.127,.211,.005,.211,wood)
    box(0,.2,-.25,.065,.59,.065,gold)
    for(let j=0;j<3;j++)box(0,.31+.137*j,-.23,.089,.073,.399,silver)
  }else{
    // Carved bouts, fingerboard, bridge, tailpiece and bow in local coordinates.
    for(const [y,w,h] of [[-.43,.38,.07],[-.36,.55,.22],[-.14,.36,.25],[.11,.47,.19],[.3,.31,.07]]){
      box(0,y,0,w,h,.235,dark)
      box(0,y,-.021,w+.018,h,.224,wood)
    }
    box(0,.28,0,.104,.68,.11,wood)
    box(0,.04,-.138,.127,.84,.05,dark)
    box(0,.9,0,.17,.126,.174,gold)
    box(0,-.132,-.162,.237,.045,.089,silver)
    box(0,-.413,-.144,.14,.196,.054,dark)
    for(let j=-1.5;j<=1.5;j++){
      box(j*.026,-.32,-.201,.01,1.21,.012,gold)
      box(0,.69+j*.088,0,.285,.043,.048,dark)
    }
    if(low)box(0,-.72,0,.033,.3,.04,silver)
    box(0,0,0,1.45,.039,.037,wood,tool)
    box(0,-.048,0,1.45,.015,.022,silver,tool)
    box(.65,-.07,0,.132,.11,.075,dark,tool)
  }
  return {main,tool,low}
}

export function ensemblePlayer(g,rig,node,pose,i,x,y,z,size){
  if(!desks[i])return ()=>false
  const [type,u,v]=desks[i],side=Math.sign(x),rank=i>>1
  const {main,tool,low}=instrument(g,rig,type)
  const rack=rig.joint()
  // The rear desks are raised above the open lid. Both ends have steps.
  const stage=i===0?rig.joint():null
  if(stage){
    for(const [z,h] of [[3.46,2.14],[5.49,3.32]]){
      const slab=(x,w,top)=>{
        g.box(x,0,z,w,top,2.02,0x522436,stage)
        g.box(x,top-.12,z,w,.09,2.04,gold,stage)
        g.box(x,top-.04,z,w,.06,2.04,0x883944,stage)
      }
      slab(0,10.64,h)
      for(const s of [-1,1])for(let n=0;n<9;n++)slab(s*(5.44+n*.24),.242,h*(9-n)/10)
      for(let j=-5;j<=5;j++)g.box(j,.01,z-1.024,.08,h-.14,.063,wood,stage)
    }
  }
  g.box(0,0,0,.96,.12,.55,dark,rack)
  g.box(0,.12,0,.98,.04,.56,gold,rack)
  for(const a of [-1,1])g.box(a*.36,.15,0,.065,.66,.067,wood,rack)
  const drum=type==='drum',flute=type==='flute',horn=type==='trumpet'
  const scale=type==='bass'?1.52:low?1.19:type==='viola'?.87:drum||flute||horn?1:.75
  return (time,t,motion)=>{
    const active=motion&&Number.isFinite(t)
    if(stage)rig.put(stage,rig.root,0,0,0,0,0,0,active?1:0)
    rig.put(rack,rig.root,x,y,z+.92,0,0,0,active?size:0)
    if(!active){
      for(const id of [main,tool])rig.put(id,rig.root,0,0,0,0,0,0,0)
      return false
    }
    const age=t+20-rank*.43
    const turn=smooth((age-.52)/.74),take=smooth((age-1.23)/.78)
    const walk=clamp((age-2.15)/(2.35+rank*.5))
    const down=clamp((age-4.5-rank*.5)/5.7)
    const across=clamp((age-10.2-rank*.5)/4.3)
    const ready=smooth((across-.8)*5)
    const swing=side*.218*smooth(.5-.899*cos(time*.456))
    const stairX=side*10.043+sin(swing)*8.59*down
    const stairZ=10.63-cos(swing)*8.59*down
    // Clear the lower newel before turning back towards the risers.
    const route=clamp(across/.43),climb=clamp((across-.43)/.25)
    const aisle=mix(stairX,side*7.61,clamp(route*1.7))
    const px=mix(x,aisle,walk)+side*((5.32-7.61)*climb+(u-5.32)*clamp((across-.68)/.32))
    const pz=mix(z,stairZ,walk)+mix(0,1.29-stairZ,clamp(route*4))
      +(v-1.29)*clamp((route-.55)/.45)
    const py=mix(y,8.64,walk)-8.64*down+.076*across+(v>4?3.32:2.14)*climb
    const heading=atan2(side*(Math.abs(x)-10.043),z-10.63)
    let yaw=side*PI*turn
    yaw=mix(yaw,heading,smooth((age-1.92)/.5))
    yaw=mix(yaw,swing,smooth((walk-.88)/.12))
    yaw=mix(yaw,side*(PI/2+1.42*smooth((route-.33)*4)-1.42*smooth((route-.87)*7)),smooth(across*10))
    yaw=mix(yaw,-side*atan2(u,v+3),ready)
    rig.put(node,rig.root,px,py,pz,yaw,0,0,size*smooth((t+20)*2))
    const moving=smooth(walk*9)*(1-ready),phase=walk*PI*(7+rank*2)+down*PI*30+across*PI*15
    const index=Math.floor(t*25)
    const env=motion[drum?'drums':low?'bass':flute||horn?'other':'guitar']
    const power=(env[index]||0)/100
    const stroke=power*sin(t*7.55+i*.35)
    const lift=ready*(.75+.25*power)
    const h=drum?.88:low?scale*.87:flute||horn?1.91:1.75
    const height=mix(1.13,h,lift),depth=low||drum?-.79:-.55
    const angle=horn?-PI/2:low||drum||flute?0:-.97
    if(take===0)rig.put(main,rack,0,.88,0,PI,0,0,scale*.79)
    else rig.put(main,node,0,height-.32*(1-take),depth,0,angle*take,flute?-.05:0,scale*(.79+.21*take))
    const bow=.29*stroke
    let hands
    if(drum){
      const hit=(env[index+2]||0)/100
      rig.put(tool,node,0,1.39,-.43,0,-.55+.85*hit,0,take)
      hands=[[-.28,1.39,-.43],[.28,1.39,-.43]]
    }else if(flute||horn){
      rig.put(tool,node,0,0,0,0,0,0,0)
      hands=flute?[[-.73,height,depth],[.21,height,depth]]:[[-.12,height-.12,-.87],[.11,height+.05,-1.03]]
    }else{
      rig.put(tool,node,bow,height-.11,depth-.23*scale,0,0,.14+stroke*.16,take)
      hands=[[-.095,height+.49*scale*cos(angle),depth+.49*scale*sin(angle)],[.64+bow,height,depth-.22]]
    }
    pose(t,hands.map(([a,b,c],j)=>[mix((j?1:-1)*.43,a,turn),mix(1.01,b,turn),mix(-.17,c,turn)]),
      {stride:.26*sin(phase)*moving,step:.19*cos(phase)*moving,lean:.06+.21*turn*(1-take),nod:-.12+.05*stroke,sway:.06*stroke})
    return true
  }
}
