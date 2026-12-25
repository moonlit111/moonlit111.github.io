import {mix} from './residents.js'

const {sin,cos,PI}=Math
const gold=0xffbd56,wood=0xb64722,dark=0x362033,silver=0xffefcd
const sides=[-1,1]

export function instrument(g,rig,node,type,[x,y,z,size],[u,deck,v,facing]){
  const drum=type==='drum',flute=type==='flute',horn=type==='trumpet'
  const low=type==='bass'||type==='cello',strings=low||type==='violin'||type==='viola'
  const scale=type==='bass'?1.42:low?1.19:type==='viola'?.87:strings?.75:1
  const main=rig.joint(),rack=rig.joint(),tool=strings||drum?rig.joint():null
  const box=(x,y,z,w,h,d,c,id=main)=>g.box(x,y,z,w,h,d,c,id)
  const cone=(y,r,h,top,c)=>g.cone(0,y,0,r,h,top,c,12,main)
  const front=low?-1:1
  if(drum){
    // The kettle stays on its stand. The player brings the two mallets.
    cone(-.44,.32,.49,.59,wood)
    cone(.04,.61,.09,.61,gold)
    cone(.13,.57,.03,.57,silver)
    cone(.16,.57,.001,0,silver)
    for(const s of sides){
      box(.29*s,-.94,0,.065,.61,.075,dark)
      box(.32*s,-.02,-.31,.045,.04,.77,gold,tool)
      box(.32*s,-.06,-.66,.11,.12,.11,silver,tool)
    }
  }else if(flute){
    box(-.31,-.042,0,1.34,.084,.085,silver)
    for(let i=0;i<8;i++)box(-.87+i*.137,.035,0,.075,.043,.097,gold)
  }else if(horn){
    cone(0,.048,.88,.064,gold)
    cone(.88,.065,.22,.242,gold)
    cone(1.1,.25,.027,.25,silver)
    cone(1.127,.211,.001,0,wood)
    box(0,.2,-.25,.065,.59,.065,gold)
    for(const n of [.2,.73])box(0,n,-.125,.065,.065,.25,gold)
    for(let j=0;j<3;j++)box(0,.31+.137*j,-.126,.089,.073,.399,silver)
  }else{
    // The strings face the audience on a cello and face up on a violin.
    for(const [y,w,h] of [[-.43,.38,.07],[-.36,.55,.22],[-.14,.36,.25],[.11,.47,.19],[.3,.31,.07]]){
      box(0,y,0,w,h,.235,dark)
      box(0,y,front*.021,w+.018,h,.224,wood)
    }
    box(0,.28,0,.104,.68,.11,wood)
    box(0,.04,front*.138,.127,.84,.05,dark)
    box(0,.9,0,.17,.126,.174,gold)
    box(0,-.132,front*.162,.237,.045,.089,silver)
    box(0,-.413,front*.144,.14,.196,.054,dark)
    for(let j=-1.5;j<=1.5;j++){
      box(j*.026,-.32,front*.201,.01,1.21,.012,gold)
      box(0,.69+j*.088,0,.285,.043,.048,dark)
    }
    if(low)box(0,-.72,0,.033,.3,.04,silver)
    box(0,-.02,front*.052,1.37,.039,.037,wood,tool)
    box(0,-.008,0,1.37,.016,.022,silver,tool)
    box(.57,-.046,front*.025,.132,.092,.075,dark,tool)
    box(-.66,-.019,front*.025,.046,.038,.062,wood,tool)
  }

  // Each cradle supports the bottom of its own instrument at pickup height.
  const rest=low?1.24:horn||drum?.94:1.07
  const pad=rest-(low?.72*scale:strings?.43*scale:drum?.19:horn?0:.172)
  const reach=low?.7:.78
  box(0,0,0,.83,.12,.47,dark,rack)
  for(const a of sides)box(a*.3,.12,0,.065,pad-.12,.067,wood,rack)
  box(0,pad-.05,0,.94,.05,.294,gold,rack)
  if(flute)box(0,pad,0,.16,.13,.12,dark,rack)
  if(drum)for(const a of sides)box(a*.32,pad,0,.085,.11,.085,dark,rack)

  return (p,t,motion,i)=>{
    rig.put(rack,rig.root,x,y,z+reach*size,PI,0,0,p?size:0)
    if(!p){
      rig.put(main,rig.root,0,0,0,0,0,0,0)
      if(tool)rig.put(tool,rig.root,0,0,0,0,0,0,0)
      return
    }
    const {take,ready=0}=p
    const index=Math.floor(t*25)
    const env=motion[drum?'drums':low?'bass':flute||horn?'other':'guitar']
    const power=(env[index]||0)/100
    const stroke=power*sin(t*7.55+i*.35)
    const carry=low?1.73:strings?1.28:1.51
    const playing=drum?1.48:low?.72*scale:strings?1.61:1.94
    const height=mix(mix(rest,carry,take),playing,ready)
    const gripDepth=strings?-.69:-.61
    const playDepth=drum?-.63:low?-.78:strings?-.88:-.51
    // Swing the violin clear of the coat before settling it under the chin.
    const lift=strings&&!low?.16*sin(PI*ready):0
    const depth=mix(mix(-reach,gripDepth,take),playDepth,ready)-lift
    const offset=strings?mix(low?-.1*take:0,-.135,ready):flute?.24*(1-take):0
    const yaw=strings&&!low?-.42*ready:0
    const roll=flute?-1.02*take*(1-ready):0
    const pitch=horn?mix(-.15*take,-PI/2,ready):strings&&!low?-1.48*ready:
      drum?mix(1.41,mix(.91,.33-.805*(env[index+2]||0)/100,ready),take):0
    // The rack and the turned player coincide at take=0. Derive the hands
    // from the same rotating instrument frame through pickup, carry and play.
    const held=drum?tool:main
    if(take===0)rig.put(held,rack,offset,rest,0,0,pitch,0,scale)
    else rig.put(held,node,offset,height,depth,yaw,pitch,roll,scale)
    function grip(a,b,c){
      const d=b*sin(pitch)+c*cos(pitch)
      return [offset+a*cos(yaw)-d*sin(yaw),height+b*cos(pitch)-c*sin(pitch),depth+a*sin(yaw)+d*cos(yaw)]
    }
    let hands
    if(drum){
      rig.put(main,rig.root,u+1.2*size*sin(facing),deck+.94*size,v-1.2*size*cos(facing),facing,0,0,size)
      hands=sides.map(a=>grip(.32*a,0,0))
    }else if(flute)hands=[-.63,.22].map(a=>grip(a*cos(roll),a*sin(roll)+.065,0))
    else if(horn)hands=[grip(-.1,.32,-.22),grip(.1,.53,.043)]
    else{
      const length=Math.min(1,scale),bow=mix(.13,.045+.23*stroke,ready),hair=front*.215*scale
      rig.put(tool,main,bow/scale,-.04,front*.215,0,0,0,length/scale)
      hands=[grip(-.07,mix(.17,.48,ready)*scale,0),grip(.57*length+bow,-.04*scale,hair+front*.025*length)]
    }
    return {stroke,hands:hands.map(([a,b,c],j)=>[
      mix(sides[j]*.43,a,p.reach),mix(1.01,b,p.reach),mix(-.17,c,p.reach)])}
  }
}
