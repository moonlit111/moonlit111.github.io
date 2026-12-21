import {stageCenter} from './grand.js'
import {piece,scoreTime} from './keyboard.js'
import {clapBeat,syllable} from './escape.js'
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

// Hands meet at chest height on the beat. Lift away from the table or
// rail before turning the palms in. Keep a little individual timing.
function chorus(sky,seed,pose,hands){
  if(!piece.escape)return
  const time=scoreTime(sky.recital)
  if(time<piece.escape.start || time>piece.escape.end)return
  const variation=sin(seed*13.47)
  pose.singing=syllable(piece.escape,time-.024*variation)*(.82+.18*cos(seed))
  const beat=clapBeat(piece.escape,time-.023*variation)
  const lift=smooth((beat+1.92)/1.41)*smooth((77.57-beat)/1.24)
  if(!lift)return
  const phase=Math.min(76.5,Math.max(-.5,beat))
  const open=smooth((Math.abs(phase-Math.round(phase))-.054)/.41)
  const angle=pose.twist||0,c=cos(angle),s=sin(angle)
  pose.lean=mix(pose.lean,.054+.027*(1-open),lift)
  pose.nod-=(1-open)*.063*lift
  pose.clap=lift
  hands.forEach((hand,i)=>{
    const side=i?1:-1
    const x=side*(.096+open*(.306+.035*variation))
    const y=1.704+.043*variation+side*.029+.072*open
    const z=-.684+.083*open
    hand[0]=mix(hand[0],x*c-z*s,lift)
    hand[1]=mix(hand[1],y,lift)+.48*lift*(1-lift)
    hand[2]=mix(hand[2],x*s+z*c,lift)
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
  chorus(sky,x+z,pose,hands)
}

const arrival=(sky,index)=>gathering(sky)-(index*7%22)*.097

// A small constellation marks the two ends of the passage between halls.
export function passage(g,rig,x,y,z,index,balcony=false){
  const stars=rig.joint(2)
  for(let i=0;i<6;i++){
    const u=.68*cos(i*2.4),v=i*.31-.7,w=.68*sin(i*2.4)
    g.box(u,v-.12,w,.041,.24,.041,0xffe890,stars)
    g.box(u,v-.02,w,.171,.04,.046,0xfffce0,stars)
  }
  rig.animate((t,sky)=>{
    const f=smooth((arrival(sky,index)-(balcony?.45:0))/.79)
    rig.put(stars,rig.root,x,y+1.1+f,z,4*f,0,0,4*f*(1-f))
  })
  return sky=>1-smooth((arrival(sky,index)-.14)/.42)
}

export function balcony(g,rig,cast){
  cast.forEach(({zone,role,col},i)=>{
    const side=i%2?1:-1
    const x=side*(13.54+Math.floor(i/2)*1.134)
    const size=.788+.012*(i%3)
    const y=side>0?8.708:8.63,z=11.54
    const target=faceStage(x,z)
    const pitch=-atan2(y-1.11,hypot(stageCenter[0]-x,stageCenter[1]-z))
    const node=rig.joint()
    const pose=resident(g,{...rig,zone:'balcony',origin:zone},node,[0,0,0,0],col,role)
    passage(g,rig,x,y,z,i,true)
    rig.animate((t,sky)=>{
      const age=arrival(sky,i),appear=smooth((age-.62)/.42)
      const lean=smooth((age-.94)/.61)
      const breath=sin(t*1.65+i*2.17)
      rig.put(node,rig.root,x,y+(1-appear)*1.22,z+.24*(1-lean),0,0,0,size*appear)
      const hands=[-1,1].map(s=>[s*(.343+.037*sin(i)),mix(1.07,(9.831-y)/size+.132,lean)+.331*sin(Math.PI*lean),
        mix(-.24,(10.632-z)/size-.049,lean)])
      const posture={lean:lean*(.433+.045*sin(i)+.016*breath),look:target*lean,
        nod:pitch*lean+.03*breath,tilt:.041*sin(t*.71+i),sway:.018*breath}
      chorus(sky,i,posture,hands)
      pose(t,hands,posture)
    })
  })
}
