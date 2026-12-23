import {sequence} from './activity.js'
import {actorBase,place} from './actors.js'

const {sin,cos,hypot}=Math
export const speakerBase=100
export const clamp=x=>Math.min(1,Math.max(0,x))
export const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export const mix=(a,b,u)=>a+(b-a)*u
export function arc(a,b,t,h){
  const u=smooth(t)
  return [mix(a[0],b[0],u),mix(a[1],b[1],u)+4*h*u*(1-u),mix(a[2],b[2],u)]
}

// A room, its work surfaces and their occupants share one hierarchy.
// Animated geometry is authored at the joint origin in unscaled room units.
export function roomRig(scale,offset){
  const nodes=[],steps=[],picks=[],speakers=[]
  let data
  function joint(material=0,pick=0){
    picks.push(pick)
    return actorBase+nodes.push(material)-1
  }
  // Assign the whole figure, including articulated fingers, one pick target.
  function speaker(base,head,role,zone,origin){
    const id=speakerBase+speakers.length
    speakers.push({id,head,role,zone,origin})
    picks.fill(id,base-actorBase)
  }
  const root=joint()
  const put=(...args)=>place(data,...args)
  function stretch(node,axis,length,skewX=0){
    const i=(node-actorBase)*16+axis
    for(let k=i;k<i+12;k+=4)data[k]=data[k]*length+data[k-axis]*skewX
  }
  function frame(x,z,yaw=0){
    const node=joint()
    steps.push(()=>put(node,root,x,0,z,yaw))
    return node
  }
  function finish(){
    data=new Float32Array(nodes.length*16)
    nodes.forEach((v,i)=>{data[i*16+12]=picks[i];data[i*16+13]=v})
    function update(t,sky,weather){
      put(root,0,0,0,offset,0,0,0,scale)
      for(const run of steps)run(t,sky,weather)
      return data
    }
    return {data,update,speakers}
  }
  return {root,frame,joint,speaker,put,stretch,animate:fn=>steps.push(fn),finish}
}

const ink=0x221829,cream=0xffefcf,brass=0xffb14e
// Two articulated sleeves meet at an outward-pointing elbow. Fingers stay
// registered to the work surface while the shoulders follow the torso.
function arm(g,rig,side,skin,tint,mobile,seated){
  const {box}=g,{joint,put,stretch}=rig
  const upper=joint(),fore=joint(),hand=joint()
  box(0,-.139,-.5,.28,.278,1.15,tint,upper)
  box(0,-.115,-.45,.232,.23,1.1,tint,fore)
  box(0,-.126,-.72,.25,.252,.07,brass,fore)
  box(0,-.121,-.86,.24,.242,.18,cream,fore)
  box(0,-.077,0,.194,.164,.217,skin,hand)
  box(-side*.097,-.02,-.018,.079,.094,.133,skin,hand)
  const finger=mobile?joint():null
  for(const i of [-1,0,1]){
    if(mobile&&!i)box(0,-1,0,.042,1,.051,skin,finger)
    else box(i*.063,-.096,-.091,.055,.107,.099,skin,hand)
  }
  function segment(id,parent,a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
    put(id,parent,...a,Math.atan2(dx,-dz),Math.atan2(dy,hypot(dx,dz)))
    stretch(id,2,hypot(dx,dy,dz))
  }
  return (parent,start,end,lift=0,clap=0,twist=0)=>{
    const [x,y,z]=end
    const d=hypot(x-start[0],y-start[1],z-start[2])
    const bend=Math.sqrt(Math.max(.004,.56**2-(d/2)**2))
    const elbow=[mix(start[0],x,.47)+side*bend*((mobile?.105:.45)+.39*lift),
      rig.zone==='balcony'?y:seated?1.586:Math.max(Math.min(y,start[1])-.23,mix(start[1],y,.45)-bend*.83),
      mix(start[2],z,.47)+bend*.28-.31*lift]
    const reach=mobile?smooth((-z-.72)/.55):0
    // Drop the elbows below the wrist when reaching across the keyboard.
    elbow[1]-=reach*(.104+.054*smooth((1.91-y)/.066))
    if(clap){
      elbow[0]=mix(elbow[0],side*.535*cos(twist)+.29*sin(twist),clap)
      elbow[1]=mix(elbow[1],start[1]-.17,clap)
      elbow[2]=mix(elbow[2],side*.535*sin(twist)-.29*cos(twist),clap)
    }
    segment(upper,parent,start,elbow)
    const wrist=clap?[x+clap*(side*.077*cos(twist)-.106*sin(twist)),y-.045*clap,
      z+clap*(side*.077*sin(twist)+.106*cos(twist))]:[x,y+.067*reach,z+.114*reach]
    segment(fore,parent,elbow,wrist)
    const yaw=(1-reach)*Math.atan2(x-elbow[0],elbow[2]-z)
    put(hand,parent,x,y,z,mix(yaw,twist,clap),.13*(1-reach)*(1-clap),-side*clap*Math.PI/2)
    if(finger){
      const [length=.096,offset=0]=end[3]??[]
      put(finger,hand,offset,0,-.116)
      stretch(finger,1,length)
    }
  }
}

export function resident(g,rig,frame,[x,z,yaw,seat],tint,role,mobile=false){
  const {box,cone}=g,{joint,put,stretch}=rig
  const base=joint(),body=joint(),head=joint(),eyes=joint()
  const hip=seat||1.02
  const skin=[0xffb47f,0xf6a074,0xe89a63,0xffcb96][role%4]
  const hair=[0x963c2b,0x372343,0x69364c,0x3e497c,0x85402b,0x974378,0x553233,0x51304c,0xb7bec9,0x265871][role]
  const cap=(y,r,h,rt,col,m=head)=>cone(0,y,.01,r,h,rt,col,10,m)
  const sides=[-1,1]
  const shoe=role===1?joint():0
  const arms=sides.map(a=>arm(g,rig,a,skin,tint,mobile,rig.zone&&seat))
  const legs=[]
  for(const a of sides){
    if(mobile||rig.zone==='hall'){
      const thigh=joint(),shin=joint(),boot=joint()
      box(0,-1,0,.267,1.035,.162,0x31244b,thigh)
      box(0,-1,0,.212,1.09,.227,0x263050,shin)
      box(0,-.205,-.018,.303,.214,.374,ink,boot)
      box(0,-.055,-.089,.316,.065,.215,brass,boot)
      legs.push((waist,stride,lift,sit,pedal,foot)=>{
        const weight=a===foot.side?foot.weight:0
        const seated=!mobile&&rig.zone==='hall'
        const u=a*.2,forward=stride+(seated?.619:.829+.205*weight)*sit
        const angle=weight*pedal
        const ankle=.205+lift+sit*(weight*.056+.81*sin(angle)+.154*sin(Math.PI*weight))
        const kneeZ=-.5*stride-(seated?.619:.814)*sit-.42*Math.max(0,lift)
        const kneeY=mix((waist+ankle)*.5,waist+.078,sit)
        const dx=foot.offset*weight*sit,dy=kneeY-ankle,dz=forward+kneeZ
        put(thigh,base,u,waist,0,0,Math.atan2(-kneeZ,waist-kneeY))
        stretch(thigh,1,hypot(kneeY-waist,kneeZ))
        put(shin,base,u,kneeY,kneeZ,0,Math.atan2(dz,hypot(dx,dy)),Math.atan2(dx,dy))
        stretch(shin,1,hypot(dx,dy,dz))
        put(boot,base,u+dx,ankle,-forward,0,angle)
      })
      continue
    }
    const u=a*.2,bend=seat?(rig.zone?-.619:-.46):0
    const foot=shoe && a===-1?shoe:base
    const heel=foot===base?0:bend+.164
    const rug=rig.zone==='alchemy'||seat&&['classroom','lounge','library'].includes(rig.zone)
    const sole=rig.zone?(rug?.092:.013):.08
    box(u,sole,bend-.08-heel,.31,.31-sole,.49,ink,foot)
    box(u,.21,bend-.15-heel,.32,.081,.23,brass,foot)
    box(u,.28,bend,.23,Math.max(.09,hip-.19),.25,0x303052,base)
    if(seat)box(u,hip-.04,rig.zone?bend/2:-.24,.26,rig.zone?.206:.23,rig.zone?-bend+.211:.73,0x412b50,base)
  }
  cap(-.08,.54,.73,.375,tint,body)
  cap(.035,.536,.058,.523,brass,body)
  box(0,.08,-.401,.41,.54,.16,role%2?ink:cream,body)
  for(let i=0;i<3;i++)box(.04,.18+.135*i,-.493,.062,.054,.062,brass,body)
  // Scalloped cape, double piping and a four-point academy brooch.
  for(let i=-2;i<=2;i++){
    const y=.12+Math.abs(i)*.055
    box(i*.155,y,.423-Math.abs(i)*.05,.159,.52-y,.104,0x382541,body)
    box(i*.155,y,.481-Math.abs(i)*.05,.156,.044,.026,brass,body)
  }
  for(const a of sides)box(0,.297-a*.034,.489,a>0?.058:.18,a>0?.205:.062,.027,cream,body)
  cap(.59,.48,.19,.334,cream,body)
  box(0,.65,-.44,.15,.15,.105,brass,body)
  box(0,0,0,.81,.76,.72,skin,head)
  box(0,.32,.1,.94,.46,.74,hair,head)
  box(0,.68,.018,.82,.16,.68,hair,head)
  box(0,.04,.29,.88,.51,.28,hair,head)
  box(0,.122,-.372,.125,.035,.038,0xa44851,head)
  box(-.05,.49,-.367,.21,.23,.17,hair,head)
  for(const a of sides){
    box(a*.4,.11,-.18,.105,.52,.33,hair,head)
    box(a*.436,.21,-.055,.084,.144,.146,skin,head)
    box(a*.175,-.06,-.382,.102,.127,.056,ink,eyes)
    box(a*.175,.02,-.418,.043,.037,.018,cream,eyes)
    box(a*.184,.441,-.38,.16,.031,.059,hair,head)
    box(a*.24,.17,-.378,.12,.065,.028,0xec6c57,head)
    box(a*.26,.52,-.334,.26,.19,.17,hair,head)
    if(role>=2 && role<=4){
      for(const d of sides){
        box(a*.179,.29+d*.104,-.434,.267,.034,.04,ink,head)
        box(a*.179+d*.124,.203,-.434,.034,.19,.04,ink,head)
      }
      box(0,.314,-.436,.12,.034,.04,brass,head)
    }
  }
  if(role===1||role===5||role===9){
    for(const a of sides){
      box(a*.495,.27,0,.157,.41,.42,ink,head)
      box(a*.573,.32,0,.048,.264,.28,brass,head)
      box(a*.61,.39,0,.031,.122,.136,tint,head)
      box(a*.445,.51,.05,.115,.39,.15,tint,head)
    }
    box(0,.851,.05,.88,.095,.15,tint,head)
  }else if(role===6||role===8){
    box(0,.757,.13,.43,.32,.35,hair,head)
    box(0,.85,.13,.48,.09,.38,brass,head)
    box(0,.91,.14,.83,.056,.067,brass,head)
    box(.415,.886,.14,.12,.13,.12,tint,head)
    for(let i=0;i<3;i++)box(.455,.805-i*.125,.14,.064,.11,.07,i%2?cream:tint,head)
  }else{
    cap(.64,.66,.085,.67,tint)
    cap(.721,.672,.012,.006,tint)
    cap(.72,.48,.28,.36,tint)
    cap(.77,.487,.088,.45,brass)
    cap(.99,.37,.45,.04,tint)
    box(0,1.377,0,.117,.133,.119,brass,head)
    for(const a of sides)box(0,1.14-a*.036,.245,a>0?.047:.15,a>0?.18:.054,.09,cream,head)
  }

  rig.speaker(base,head,role,mobile&&rig.zone!=='balcony'?'stage':rig.zone,rig.origin)
  // Hands are specified from left to right in the work surface's X axis.
  const c=cos(yaw),s=sin(yaw)
  const templeSide=role===8?1:-1
  const blinks=sequence(60+role,roll=>({duration:2.16+roll()*3.64,double:roll()<.19}))
  return (time,hands,{lean=.09,look=0,nod=-.12,sway=0,shift=0,rise=0,pedal=0,tilt=0,feet,stride=0,step=0,sit=0,scratch=0,foot,twist=0,stand=0,clap=0}={})=>{
    // Recoil, rub the temple twice, then reach back for the missed chord.
    const lift=smooth((scratch-.13)/.24)*smooth((.95-scratch)/.22)
    const rub=sin((scratch-.38)*32)*smooth((scratch-.35)/.09)*smooth((.78-scratch)/.09)
    if(scratch){
      const recoil=smooth(scratch/.09)*smooth((.36-scratch)/.22)
      rise+=.099*recoil
      lean=mix(lean,.02,lift)-.135*recoil
      sway*=1-lift
      tilt=mix(tilt,-templeSide*(.23+.034*rub),lift)
      look=mix(look,-templeSide*.14,lift)
      nod=mix(nod,-.046+.041*rub,lift)+.21*recoil
    }
    const t=time+role*1.61,up=hip+rise+.014*sin(t*2.55+.48*sin(t*.77))
    if(!mobile&&rig.zone==='hall'){
      sit=1-stand
      stride=0
    }
    put(base,frame,x,0,z-.56*stand,yaw)
    legs.forEach((pose,i)=>{
      const [forward,height]=feet?.[i]??[sides[i]*stride,Math.max(0,sides[i]*step)]
      pose(up,forward,height,sit,pedal,foot??{weight:0,offset:0})
    })
    if(shoe)put(shoe,base,0,0,-.296,0,pedal)
    put(body,base,sway,up,-shift,twist,-lean)
    put(head,body,0,.785,0,look+.047*sin(t*1.13),lean+nod+.027*cos(t*2),tilt+.034*sin(t*1.7))
    put(eyes,head,0,.323,0)
    const {item,elapsed}=blinks(time)
    const d=Math.min(Math.abs(elapsed-.31),item.double?Math.abs(elapsed-.59):1)
    stretch(eyes,1,1-.94*Math.max(lift,smooth((.105-d)/.076)))
    arms.forEach((reach,i)=>{
      const [u,v,w,tip]=hands[c<0?1-i:i],dx=u-x,dz=w-z
      const shoulder=sides[i]*.404,front=-.55*sin(lean)-.065*cos(lean)
      const start=[sway+shoulder*cos(twist)-front*sin(twist),up+.55*cos(lean)-.065*sin(lean),-shift+front*cos(twist)+shoulder*sin(twist)]
      const end=[c*dx+s*dz,v,c*dz-s*dx,tip]
      if(lift && sides[i]===templeSide){
        const temple=[sway+templeSide*(role===1?.758:.671),up+1.442+.083*rub,-.045+.058*rub]
        const hand=arc(end,temple,lift,.12)
        hand[0]+=templeSide*.85*lift*(1-lift)
        reach(base,start,hand,lift)
      }else reach(base,start,lift?arc(end,[sides[i]*.42,up+.59,-.76],lift,.08):end,0,clap,twist)
    })
  }
}
