import {ensemblePlayer} from './orchestra.js'
import {stageCenter} from './grand.js'
import {piece} from './keyboard.js'
import {mix,resident,smooth} from './residents.js'

const {sin,cos,atan2,hypot}=Math
// Only one of the tower and the hall is loaded at a time. Both use the
// same roll, in the same order, to dress and move each visitor once.
export function upperRoll(books){
  return {
    classroom:[[8,books[0]],[3,books[1]],[0,books[5]],[7,books[2]],[4,books[0]],[7,books[1]],[8,0x642b6c]],
    alchemy:[[0,0x285455],[3,0x81255b]],
    observatory:[[0,0x5a3b9a],[6,0x136986]]
  }
}

// Stagger arrivals through the last few seconds of the introduction.
// During a continuous programme the audience stays for the next piece.
function gathering(sky){
  const time=sky?.recital
  if(!Number.isFinite(time))return 0
  if(time>=piece.duration)return Math.max(0,4.4-(sky.encore??5))
  return piece.cue?.first===false?4:Math.max(0,time+3.65)
}

function faceStage(x,z,yaw=0){
  const [u,v]=stageCenter
  const angle=atan2(u-x,z-v)-yaw
  return atan2(sin(angle),cos(angle))
}

function ovation(sky,seed,pose,hands,upper=false){
  const t=sky.recital
  const contacts=piece.motion?.claps
  if(!contacts?.length||!(t>=118.8&&t<169))return
  const variation=sin(seed*13.47)
  const stand=smooth((t-119-.18*variation)/1.12)*smooth((169-t)/1.35)
  const lift=smooth((t-contacts[0]+.85)/.63)*smooth((contacts.at(-1)+.85-t)/.66)
  const twist=pose.twist||0,c=cos(twist),s=sin(twist)
  let distance=Infinity
  if(lift)for(const at of contacts)distance=Math.min(distance,Math.abs(t-at-.012*variation))
  const open=smooth((distance-.023)/.164)
  const hit=lift*(1-open)
  if(!upper){
    pose.stand=stand
    pose.rise=mix(pose.rise,.35+.027*hit,stand)
  }
  pose.lean=mix(pose.lean,.034+.04*hit,stand)
  pose.nod-=hit*.07
  pose.clap=lift
  hands.forEach((hand,i)=>{
    const side=i?1:-1
    const x=side*mix(.44,.087+open*(.38+.035*variation),lift)
    const y=(upper?1.09:1.42)+lift*(.74+.044*variation+.08*open+side*.025)
    const z=mix(-.19,-.7+.065*open,lift)
    hand[0]=mix(hand[0],x*c-z*s,stand)
    hand[1]=mix(hand[1],y,stand)+.37*sin(Math.PI*stand)
    hand[2]=mix(hand[2],x*s+z*c,stand)
  })
}

export function listen(sky,x,z,yaw,pose,hands){
  const attention=smooth((gathering(sky)-.2-Math.abs(sin(x+z))*1.13)/1.21)
  if(!attention)return
  const angle=faceStage(x,z,yaw)
  const twist=angle*.54*attention
  pose.twist=twist
  pose.rise+=.046*Math.abs(sin(twist))
  pose.lean=mix(pose.lean,.034,attention)
  pose.look=mix(pose.look,angle*.46,attention)
  pose.nod=mix(pose.nod,atan2(1.05,hypot(stageCenter[0]-x,stageCenter[1]-z)),attention)
  // Pull the hands off the plates before turning on the bench.
  hands.forEach((hand,i)=>{
    const x=i?.48:-.48,z=-.32
    const weight=smooth(attention*2)
    hand[0]=mix(hand[0],x*cos(twist)-z*sin(twist),weight)
    hand[1]=mix(hand[1],1.372,weight)
    hand[2]=mix(hand[2],x*sin(twist)+z*cos(twist),weight)
  })
  ovation(sky,x+z,pose,hands)
}

// Clear the gallery before the brass players collect their instruments there.
const arrival=(sky,index,zone)=>piece.motion&&(index<11||zone==='gallery')&&Number.isFinite(sky?.recital)
  ?sky.recital+20.5:gathering(sky)-(index*7%22)*.097

// A small constellation marks the two ends of the passage between halls.
export function passage(g,rig,x,y,z,index,balcony=false){
  const stars=rig.joint(2)
  const origin=balcony?rig.visitors[index].zone:rig.zone
  for(let i=0;i<6;i++){
    const u=.68*cos(i*2.4),v=i*.31-.7,w=.68*sin(i*2.4)
    g.box(u,v-.12,w,.041,.24,.041,0xffe890,stars)
    g.box(u,v-.02,w,.171,.04,.046,0xfffce0,stars)
  }
  rig.animate((t,sky)=>{
    const f=smooth((arrival(sky,index,origin)-(balcony?.45:0))/.79)
    rig.put(stars,rig.root,x,y+1.1+f,z,4*f,0,0,4*f*(1-f))
  })
  return sky=>1-smooth((arrival(sky,index,origin)-.14)/.42)
}

export function balcony(g,rig,cast){
  cast.forEach(({zone,role,col},i)=>{
    const side=i%2?1:-1
    const x=side*(13.54+Math.floor(i/2)*1.134)
    const size=.788+.012*(i%3)
    const y=side>0?8.708:8.636,z=11.54
    const target=faceStage(x,z)
    const pitch=-atan2(y-1.11,hypot(stageCenter[0]-x,stageCenter[1]-z))
    const node=rig.joint()
    const pose=resident(g,{...rig,zone:'balcony',origin:zone},node,[0,0,0,0],col,role,true)
    const perform=ensemblePlayer(g,rig,node,pose,i,x,y,z,size)
    passage(g,rig,x,y,z,i,true)
    rig.animate((t,sky)=>{
      if(perform(sky?.recital,piece.motion))return
      const age=arrival(sky,i,zone),appear=smooth((age-.62)/.42)
      const lean=smooth((age-.94)/.61)
      const breath=sin(t*1.65+i*2.17)
      rig.put(node,rig.root,x,y+(1-appear)*1.22,z+.24*(1-lean),0,0,0,size*appear)
      const hands=[-1,1].map(s=>[s*(.343+.037*sin(i)),mix(1.07,(9.831-y)/size+.132,lean)+.331*sin(Math.PI*lean),
        mix(-.24,(10.632-z)/size-.049,lean)])
      const posture={lean:lean*(.433+.045*sin(i)+.016*breath),look:target*lean,
        nod:pitch*lean+.03*breath,tilt:.041*sin(t*.71+i),sway:.018*breath}
      ovation(sky,i,posture,hands,true)
      pose(t,hands,posture)
    })
  })
}
