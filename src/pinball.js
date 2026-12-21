import {bag,sequence} from './activity.js'
import {arc,clamp,mix,resident,smooth} from './residents.js'

const {sin,cos,hypot,PI}=Math
const center=-.165,ballRadius=.126,blade=.749,hinge=-1.17
const sides=[-1,1]
const bumpers=[[-.811,.76,0xff3d6c],[.48,.76,0xffb52b],[center,-.066,0x32e6f8]]
// Cushion endpoints are shared by the collision solver and the woodwork.
const rails=[
  [-1.57,-.72,-1.57,1.26],[-1.57,1.26,-1.08,1.765],
  [-1.08,1.765,.938,1.765],[.938,1.765,1.586,1.117],
  [1.586,1.117,1.586,-1.96],[1.185,-1.96,1.185,.68],
  [-1.57,-.72,-1.09,hinge],[1.185,-.72,.76,hinge]
]
const pivot=e=>center+e*.925
const angle=v=>-.46+v*1.04
const rate=180
// Bake short games at a fixed timestep. Seeking, pausing and rendering on
// slower devices all sample the same contacts, button presses and scores.
export function simulateBall(speed,contact){
  let x=1.386,z=-1.81,vx=0,vz=speed,score=0,flips=0
  const hits=[-1,-1,-1],pressed=[-1,-1],struck=[-1,-1],frames=[]
  for(let n=0;n<rate*20;n++){
    const t=n/rate
    vz-=3.84/rate
    x+=vx/rate;z+=vz/rate
    // Resolve the normal velocity relative to a moving contact point.
    function bounce(ax,az,bx,bz,r,restitution,omega=0){
      const dx=bx-ax,dz=bz-az
      const u=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))
      const qx=x-ax-u*dx,qz=z-az-u*dz,d=hypot(qx,qz)
      if(!d || d>=ballRadius+r)return false
      const nx=qx/d,nz=qz/d,push=ballRadius+r-d
      x+=nx*push;z+=nz*push
      const v=(vx+omega*u*dz)*nx+(vz-omega*u*dx)*nz
      if(v>=0)return false
      vx-=(1+restitution)*v*nx;vz-=(1+restitution)*v*nz
      return true
    }
    for(const [a,b,c,d] of rails)if(bounce(a,b,c,d,.041,.86))contact?.(t,'rail',x)
    bumpers.forEach(([a,b],i)=>{
      if(bounce(a,b,a,b,.316,.94) && t-hits[i]>.14){
        const k=2.84/hypot(x-a,z-b)
        vx+=k*(x-a);vz+=k*(z-b)
        score+=[100,150,250][i]
        hits[i]=t
        contact?.(t,'bumper',x,i)
      }
    })
    const paddles=sides.map((e,i)=>{
      if(z<-.945 && z>-1.42 && vz<0 && e*(x-center)>0 && x<1.17 && t-pressed[i]>.39 && t<15)pressed[i]=t
      const u=t-pressed[i]
      const v=smooth(u/.102)*(1-smooth((u-.16)/.134))
      const a=angle(v),omega=u<.102?-e*1.04*6*u*(.102-u)/(.102**3):0
      const px=pivot(e)
      if(bounce(px,hinge,px-e*blade*cos(a),hinge+blade*sin(a),.081,.72,omega) && omega && struck[i]!==pressed[i]){
        struck[i]=pressed[i]
        score+=25;flips++
        contact?.(t,'flipper',x)
      }
      return v
    })
    const k=Math.min(1,7.3/hypot(vx,vz))
    vx*=k;vz*=k
    frames.push({x,z,score,paddles,lights:hits.map(h=>clamp(1-(t-h)/.32)),flips})
    if(z< -2.13)break
  }
  return frames
}


const speedAt=bag([5.52,6.26,6.72,5.4,5.5,5.6,5.7,5.82,5.88,6.04,6.22,6.38,6.56,6.64,6.8,6.96,7.04],48)
// Long visits may skip many rounds before someone enters the arcade.
// The same launch speed always produces the same physical contacts.
const trajectories=new Map()
function trajectory(speed){
  if(!trajectories.has(speed)){
    const hits=[]
    const frames=simulateBall(speed,(time,type,x,i)=>hits.push({time,type,x,i}))
    trajectories.set(speed,{frames,hits})
  }
  return trajectories.get(speed)
}
export const pinGames=sequence(50,(roll,round)=>{
  const events=[]
  let duration=0
  const games=Array.from({length:3},(_,i)=>{
    const speed=speedAt(round*3+i),pause=.97+.59*roll()
    const log=(time,type,x,i=0)=>events.push({time:time+duration,type,x,i})
    log(0,'launch',1.386)
    const {frames,hits}=trajectory(speed)
    for(const hit of hits)log(hit.time,hit.type,hit.x,hit.i)
    log(frames.length/rate,'drain',frames.at(-1).x)
    duration+=frames.length/rate+pause
    return {frames,speed,pause}
  })
  return {games,duration,events}
})

const pilot=t=>.535*sin(2*t)+.15*sin(3.7*t)
export const volleys=sequence(52,roll=>{
  const delay=.25+roll()*.23,hit=roll()<.76
  const events=[{time:delay,type:'laser'}]
  if(hit)events.push({time:delay+.46,type:'burst'})
  return {delay,hit,events,duration:delay+.73+roll()*.4}
})

const navy=0x211c42,gold=0xffac37,cyan=0x47eaf9,rose=0xff4160,cream=0xffefbf

function scoreboard(g,rig,frame){
  const {box,wall}=g
  box(0,1.58,2.127,3.56,2.55,.46,navy)
  box(0,4.096,2.12,3.64,.089,.51,gold)
  wall(0,2.16,1.888,3.27,1.72,0x100e2e)
  const digits=Array.from({length:5},(_,i)=>{
    const x=(i-2)*.541
    const bars=[]
    for(const [j,[dx,dy]] of [[0,1],[-1,.5],[1,.5],[0,0],[-1,-.5],[1,-.5],[0,-1]].entries()){
      const m=rig.joint(2)
      const w=dx?.07:.32,h=dx?.296:.07
      const u=x+dx*.184,v=3.074+dy*.354
      wall(u,v-h*.5,1.878,w,h,0x45264c)
      wall(0,-h*.5,0,w,h,gold,1,m)
      bars.push({m,u,v,j})
    }
    return bars
  })
  for(const a of sides){
    for(let i=0;i<8;i++)box(a*1.516,2.48+i*.148,1.858,.1,.079,.084,i<4?rose:cyan,2)
    for(let i=0;i<5;i++)wall(a*(.77+i*.151),2.29,1.869,.074,.086,cyan,1,2)
  }
  const bulbs=Array.from({length:3},(_,i)=>{
    const m=rig.joint(2)
    wall(0,0,0,.172,.12,cream,1,m)
    wall((i-1)*.285,2.29,1.865,.172,.12,0x613766)
    return m
  })
  // Horizontal bars are 0,3,6. The four vertical bars are 1,2,4,5.
  const segments=['012456','25','02346','02356','1235','01356','013456','025','0123456','012356']
  return (score,round)=>{
    const text=String(score).padStart(5,'0')
    digits.forEach((bars,i)=>{
      for(const {m,u,v,j} of bars)rig.put(m,frame,u,v,1.86,0,0,0,+segments[text[i]].includes(j))
    })
    bulbs.forEach((m,i)=>rig.put(m,frame,(i-1)*.285,2.29,1.85,0,0,0,+(i>=round)))
  }
}

export function pinball(g,rig,table,cylinder){
  const {local,box,cone}=g,{joint,put}=rig
  const frame=rig.frame(.51,3.42,-.22)
  const platform=joint(),rise=.24
  const player=resident(g,rig,platform,[0,-2.84,PI,0],0x963c8c,5)
  const score=scoreboard(g,rig,frame)
  table(0,0,3.54,4.43,1.37)
  box(0,1.38,0,3.6,.47,4.54,navy)
  box(0,1.85,0,3.32,.09,4.44,0x382373)
  box(0,1.86,-2.094,3.43,.144,.391,0x7d325b)
  box(0,1.71,-2.274,3.51,.086,.055,gold)
  box(0,.026,-2.867,1.78,rise-.026,1.035,navy)
  box(0,rise,-2.867,1.805,.048,1.064,0x753661)
  for(const a of sides)box(a*.771,rise+.048,-2.867,.067,.017,.922,gold)
  const launcher=joint()
  box(0,0,-.038,.276,.193,.103,rose,launcher)
  box(0,.059,-.372,.086,.074,.667,gold,launcher)
  box(0,-.026,-.713,.214,.24,.14,rose,launcher)
  for(let i=0;i<4;i++)box(1.386,1.947,-1.34+.523*i,.167,.009,.038,gold,2)
  for(const [a,b,c,d] of rails)local((a+c)/2,(b+d)/2,Math.atan2(d-b,c-a),()=>{
    box(0,1.94,0,hypot(c-a,d-b)+.047,.18,.079,0x3965ad)
    box(0,2.12,0,hypot(c-a,d-b)+.053,.04,.084,cyan,2)
  })
  for(let i=0;i<39;i++){
    const x=(g.rand()-.5)*2.58+center,z=(g.rand()-.5)*3.2
    box(x,1.941,z,.049,.004,.046,cream,2)
    if(i%4===0)box(x,1.942,z,.019,.004,.135,cyan,2)
  }
  // The brass button plungers and the flippers share the same stroke.
  const controls=sides.map(e=>{
    box(e*1.743,1.61,0,.174,.47,4.56,0x973b87)
    box(e*1.743,2.08,0,.18,.072,4.56,gold)
    cylinder(e*.679,2.006,-2.078,.192,.047,navy)
    const paddle=joint(),button=joint(2)
    cylinder(0,0,0,.142,.118,rose,12,button)
    box(-e*blade/2,0,0,blade,.143,.162,gold,paddle)
    box(-e*blade/2,.143,0,blade*.82,.019,.066,cream,paddle)
    cylinder(0,0,0,.105,.17,0xe64242,10,paddle)
    cylinder(-e*blade,0,0,.081,.144,gold,10,paddle)
    return {paddle,button}
  })
  const lights=bumpers.map(([x,z,c])=>{
    const bulb=g.light(x,2.32,z,1.49,c)
    cylinder(x,1.943,z,.322,.082,cream,16)
    cylinder(x,2.026,z,.309,.139,c,16,2)
    cylinder(x,2.164,z,.255,.041,navy,16)
    const m=joint(2)
    cylinder(0,0,0,.219,.034,c,12,m)
    for(const a of sides)box(0,.034,0,a>0?.068:.26,.018,a>0?.26:.068,cream,m)
    return {m,bulb}
  })
  const ball=joint(2)
  for(let i=0;i<6;i++){
    const a=i*PI/6,b=(i+1)*PI/6
    cone(0,-ballRadius*cos(a),0,ballRadius*sin(a),ballRadius*(cos(a)-cos(b)),ballRadius*sin(b),
      [navy,0x4573b1,0x77c8ea,0xe2fcff,0xffffff,cream][i],12,ball)
  }
  rig.animate(t=>{
    const {elapsed,item:{games}}=pinGames(t)
    let time=elapsed,round=0,points=0
    while(round<2 && time>=games[round].frames.length/rate+games[round].pause){
      time-=games[round].frames.length/rate+games[round].pause
      points+=games[round++].frames.at(-1).score
    }
    const {frames:game,pause}=games[round],n=Math.min(time*rate,game.length-1)
    const a=game[Math.floor(n)],b=game[Math.ceil(n)]
    const reset=(time-game.length/rate)/pause
    const next=reset>.25
    const pull=smooth((reset-.35)/.54)+1-smooth(time/.072)
    const x=next?1.386:mix(a.x,b.x,n%1)
    const z=next?-1.553-.257*pull:mix(a.z,b.z,n%1)
    put(ball,frame,x,1.946+ballRadius,z,0,0,0,next?smooth((reset-.25)/.15):smooth((z+2.106)*5))
    put(launcher,frame,1.386,2.01,-1.702-.257*pull)
    score(points+a.score,round)
    lights.forEach(({m,bulb},i)=>{
      bulb.strength=.13+.87*a.lights[i]
      put(m,frame,bumpers[i][0],2.21+.068*a.lights[i],bumpers[i][1],0,0,0,.59+1.01*a.lights[i])
    })
    const hands=sides.map((e,i)=>{
      const {paddle,button}=controls[i],p=a.paddles[i]
      put(paddle,frame,pivot(e),1.955,hinge,-e*angle(p))
      put(button,frame,e*.679,2.05-p*.089,-2.078)
      return [e*.679,2.256-p*.089-rise,-2.078]
    })
    put(platform,frame,0,rise,0)
    const pullHand=smooth((reset-.06)/.32)+1-smooth(time/.283)
    const flip=Math.max(...a.paddles)
    hands[1]=arc(hands[1],[1.386,2.152-rise,-2.416-.257*pull],pullHand,.121)
    const hit=Math.max(...a.lights),miss=smooth(reset*5)*(1-smooth((reset-.31)*3))
    const track=smooth((reset-.04)/.39)
    const gaze=mix(a.x,1.386,track),depth=mix(a.z,z,track)
    player(t,hands,{lean:.17+.13*flip+.14*pullHand-.088*hit+.08*miss,look:-.315*gaze-.229*pullHand,
      nod:-.18+.126*depth-.12*pullHand-.21*miss+.12*hit,sway:-.19*gaze-.179*pullHand,
      rise:.075*flip-.076*pullHand+.093*hit,tilt:-.115*gaze})
  })
}


// A second player steers a little starship. Each shot starts at the
// ship's actual muzzle and bursts at the target, on the same clock as the pad.
export function arcade(g,rig,stool,cylinder){
  const {box,wall,local}=g,{joint,put}=rig
  const x=5.46,z=.016,yaw=-.282,frame=rig.frame(x,z,yaw)
  const player=resident(g,rig,frame,[0,-1.69,PI,1],0x269ea0,9)
  let display
  local(x,z,yaw,()=>{
    display=g.light(0,2.48,-.732,2.628,0x44d9ff)
    stool(0,-1.69,1.14)
    box(0,.034,0,2.095,3.55,1.04,navy)
    box(0,.19,-.46,2.16,1.28,.35,0x354066)
    box(0,1.451,-.618,2.246,.188,.77,0x4253a0)
    box(0,1.486,-1.015,2.3,.113,.08,gold)
    box(0,3.435,-.133,2.32,.418,1.413,0x4f287a)
    wall(0,3.54,-.85,1.97,.196,cyan,1,2)
    for(let i=-2;i<=2;i++)wall(.326*i,3.494,-.861,.143,.286,rose)
    wall(0,1.809,-.532,1.882,1.532,0x0d0a31)
    for(const a of sides){
      box(a*1.061,.093,0,.131,3.387,1.217,0x93386c)
      box(a*1.061,1.605,-.635,.135,1.82,.06,cyan,2)
      box(a*1.136,1.79,0,.025,1.41,.148,gold)
      box(a*1.139,2.43,0,.025,.13,.835,gold)
      cylinder(a*.478,1.643,-.822,.151,.046,navy)
      box(a*.25,.73,-.658,.23,.42,.092,navy)
      wall(a*.25,.873,-.71,.045,.211,gold)
    }
  })
  const stick=joint(),button=joint(2),ship=joint(2),shot=joint(2),enemy=joint(2)
  box(0,0,0,.07,.29,.068,navy,stick)
  cylinder(0,.205,0,.121,.156,rose,8,stick)
  cylinder(0,0,0,.117,.094,rose,10,button)
  for(const a of sides){
    wall(a*.1,-.04,0,.12,.064,cyan,1,ship)
    wall(a*.086,0,0,.081,.069,gold,1,enemy)
    wall(a*.143,.047,0,.054,.096,rose,1,enemy)
  }
  wall(0,-.074,.003,.085,.23,cream,1,ship)
  wall(0,-.016,0,.128,.097,rose,1,enemy)
  wall(0,0,0,.045,.124,gold,1,shot)
  const stars=Array.from({length:24},()=>{
    const m=joint(2)
    wall(0,0,0,.024,.044,cyan,1,m)
    return m
  })
  rig.animate(t=>{
    const {start,elapsed,item:{delay,duration,hit}}=volleys(t)
    const u=elapsed-delay,x=pilot(t),aim=pilot(start+delay)
    const dodge=hit?0:(aim>0?-.44:.44)*smooth((u-.09)*3.4)
    const flash=hit?smooth(1-Math.abs(u-.5)*6):0
    display.strength=.447+.394*flash
    const roll=-.34*cos(2*t)-.14*cos(3.7*t)
    const push=smooth(1-Math.abs(u)*6)
    put(stick,frame,-.478,1.677,-.822,0,0,roll)
    put(button,frame,.478,1.685-.063*push,-.822)
    put(ship,frame,x,2.016,-.555)
    put(shot,frame,aim,2.132+2*u,-.556,0,0,0,+(u>=0 && u<(hit?.46:.56)))
    put(enemy,frame,aim+dodge,3.058,-.553,0,0,0,
      smooth(elapsed*6)*(hit?1-smooth((u-.46)*9):smooth((duration-elapsed)*6)))
    stars.forEach((m,i)=>{
      const burst=i<7
      const a=i*PI/3.5,r=(u-.46)*1.13
      put(m,frame,burst?aim+r*cos(a):1.76*(i*.618%1-.5),
        burst?3.07+r*sin(a):3.27-(i*.377+t*.52)%1.39,-.54,
        0,0,0,burst?(hit && u>.46?1.88*(1-smooth((u-.47)*4)):0):.88)
    })
    const miss=dodge*smooth((duration-elapsed)*4)
    player(t,[[-.478-.284*sin(roll),1.966,-.82],[.478,1.857-.063*push,-.82]],
      {look:-x*.35-.38*miss,lean:.126+.136*push,nod:.191+.06*sin(t*4)+.09*flash,
        sway:-.248*x,tilt:.28*roll-.19*miss,rise:.112*flash})
  })
}
