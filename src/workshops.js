import {sequence} from './activity.js'
import {keyboard,keyPose} from './keyboard.js'
import {arc,clamp,mix,resident,smooth} from './residents.js'

const {PI,sin,cos}=Math
const gold=0xffb54a,ink=0x291832,blue=0x56e5ff,paper=0xffefcf,red=0xe34c49
const pulse=u=>smooth(u/.18)*(1-smooth((u-.56)/.24))

export function pianoKeys(g,rig,accent){
  const {box,wall}=g,{joint,put}=rig
  const frame=rig.frame(.7,4.76,-.07)
  const play=resident(g,rig,frame,[0,-1.92,PI,1],accent,1)
  const keys=keyboard.map(({black})=>{
    const m=joint()
    if(black)box(0,0,-.196,.059,.128,.42,0x1b1129,m)
    else box(0,0,-.366,.089,.129,.73,paper,m)
    return m
  })
  // A floor hinge under the right shoe operates the sustain pedal.
  const damper=joint()
  for(let i=-1;i<=1;i++){
    box(i*.2,.069,-.378,.094,.084,.783,ink)
    if(i===1)box(0,0,-.238,.131,.051,.568,gold,damper)
    else box(i*.2,.09,-.976,.131,.052,.551,gold)
  }
  // Pendulum metronome in a stepped mahogany case.
  for(let i=0;i<5;i++)box(1.13,3.64+i*.158,.38,.55-.072*i,.162,.433,0x78394a)
  wall(1.13,3.683,.157,.129,.653,gold)
  const pendulum=joint()
  box(0,0,0,.033,.704,.056,ink,pendulum)
  box(0,.485,0,.114,.11,.08,gold,pendulum)
  rig.animate((t,sky)=>{
    const scoreTime=sky?.recital??t
    const beat=scoreTime/.319,{depth,hands,pedal:hold,scratch}=keyPose(scoreTime)
    keys.forEach((m,i)=>{
      const {x,black}=keyboard[i]
      put(m,frame,x,black?1.74:1.61,-.134,0,-depth[i]*(black?.146:.095))
    })
    const pedal=.245-.205*hold
    const down=Math.max(...depth)
    put(damper,frame,.2,.042,-.709,0,pedal)
    // The player's attention moves between the score and each hand.
    // The key and pedal tracks always stay on the audio clock.
    const phrase=beat*PI/4
    const {elapsed,item:{direction,duration}}=phrases(t)
    const glance=sin(PI*elapsed/duration)**2
    const reading=direction===0?glance:0
    const focus=hands[direction===1?0:1][0]*glance
    const stretch=Math.min(1,(hands[1][0]-hands[0][0])*.42)
    play(t,hands,{pedal,scratch,sway:-.082*sin(phrase)-.199*(hands[0][0]+hands[1][0])-.103*focus,
      lean:.147+.077*down+.065*cos(phrase)+.093*stretch-.143*reading,
      tilt:.091*sin(phrase)-.06*focus,nod:-.233+.082*cos(t*1.7)+.32*reading,
      look:-.234*focus-.061*hands[1][0],rise:.062*reading+.036*down})
    put(pendulum,frame,1.13,3.736,.116,0,0,.48*cos(beat*PI*.5))
  })
}

const phrases=sequence(30,roll=>({direction:Math.floor(roll()*3),duration:1.76+roll()*2.13}))

// Keep the hands in their halves of the keyboard. A work session can
// contain a short correction, a longer line or a break to read the result.
function deskPlan(role){
  return sequence(31+role,(roll,round)=>{
    const count=6+Math.floor(roll()*11),keys=[],events=[]
    const start=.31,pace=.136+.086*roll()
    let time=start
    for(let i=0;i<count;i++){
      const span=pace*(.79+.58*roll())+(i>1 && roll()<.18?.256+roll()*.36:0)
      const row=Math.floor(roll()*4)
      const key=row*12+(i%2?6:0)+Math.floor(roll()*6)
      keys.push({start:time,span,key})
      events.push({time:time+.09*span,type:'key',side:i%2,pitch:.86+.27*roll()})
      time+=span
    }
    const review=1.92+1.86*roll()
    const clicks=[.24,.59+roll()*.15]
    if(roll()<.38)clicks.splice(1,0,.34)
    for(const point of clicks)events.push({time:time+point*review,type:'click'})
    if(role!==2)events.push({time:time+.52*review,type:'result'})
    return {keys,events,clicks,review,read:time,duration:time+review,
      gesture:(round+Math.floor(roll()*2))%3,dy:roll()-.5,dx:roll()-.5,
      bars:Array.from({length:6},()=>2+roll()*10)}
  })
}
export const desks={deskmate:deskPlan(2),aegis:deskPlan(3),sql:deskPlan(4)}

export function workstation(g,rig,accent,role){
  const {box,wall}=g,{joint,put,root}=rig
  const play=resident(g,rig,root,[.42,1.79,PI,1],accent,role)
  const keys=[],mouse=joint(),cursor=joint(2)
  box(.31,1.41,3.06,1.93,.074,.62,ink)
  for(let j=0;j<4;j++)for(let i=0;i<12;i++){
    const m=joint(),x=.31+(i-5.5)*.15,z=3.06+(j-1.5)*.142
    box(0,0,0,.126,.037,.118,i===0?accent:paper,m)
    keys.push({m,x,z})
  }
  box(1.667,1.413,3.02,.649,.025,.79,0x382a53)
  box(0,0,0,.224,.114,.338,ink,mouse)
  box(0,.087,.094,.048,.045,.086,gold,mouse)
  for(let i=0;i<4;i++)wall(.012*i,-i*.027,0,.031+i*.023,.029,paper,1,cursor)
  const pulseBars=Array.from({length:6},()=>{
    const m=joint(2)
    wall(0,0,0,.094,.048,role===3?blue:0x50e1a1,1,m)
    return m
  })
  // Study cards, a server scan and an animated query result.
  if(role===4){
    wall(1.302,1.934,4.26,.89,1.274,0x20244c)
    wall(1.292,2.067,4.25,.774,.025,paper)
  }
  const plan=[desks.deskmate,desks.aegis,desks.sql][role-2]
  const wheel=joint()
  box(0,0,0,.057,.051,.1,gold,wheel)
  rig.animate(t=>{
    const {item,elapsed}=plan(t)
    const {keys:line,read,review,clicks,gesture,dx,dy,bars}=item
    const n=line.findLastIndex(k=>k.start<=elapsed)
    const stroke=line[n]
    const u=stroke?clamp((elapsed-stroke.start)/stroke.span):0
    const down=stroke?pulse(u):0
    for(const [i,{m,x,z}] of keys.entries())put(m,root,x,1.488-(i===stroke?.key ? .031*down : 0),z)
    const v=clamp((elapsed-read)/review)
    const scroll=smooth(v/.24)*(1-smooth((v-.8)/.2))
    const press=Math.max(...clicks.map(at=>smooth(1-Math.abs(v-at)*review/.094)))
    const mx=1.625+scroll*(.265*dx+.074*sin(t*3.17)),mz=3.018+scroll*(.24*dy+.074*cos(3*t))
    put(mouse,root,mx,1.439,mz)
    put(wheel,root,mx,1.547-.024*press,mz+.022*sin(v*22))
    const hands=[0,1].map(i=>{
      const idle=[.31+(i?1:-1)*.37,1.734,3.06]
      const current=n<0?-1:n-(n+i)%2
      const from=keys[line[current]?.key],to=keys[line[current<0?i:current+2]?.key]
      const prev=line[current]
      const start=from?[from.x,1.687-(current===n?.077*down:0),from.z]:idle
      const end=to?[to.x,1.687,to.z]:idle
      const a=prev?prev.start+prev.span*.58:0
      const b=line[current<0?i:current+2]?.start??read+.16
      const f=clamp((elapsed-a)/(b-a))
      const typing=arc(start,end,f,.056)
      return arc(typing,idle,(v-.8)/.2,.046)
    })
    const study=smooth((v-.09)/.22)*(1-smooth((v-.63)/.27))
    const task=role===2?[-1.28,1.6,3.124]:role===3?[.178,2.139,2.565]:[.276,1.844,2.525]
    const target=[task,[.154,2.132,2.566],[-.292,1.604,2.759]][gesture]
    hands[0]=arc(hands[0],target,study,.159)
    hands[1]=arc(hands[1],[mx,1.64-.043*press,mz],scroll,.23)
    const note=role===2 && gesture===0
    const track=scroll*(mx-1.625)
    play(t,hands,{lean:.166+.067*sin(t*.96)+study*(gesture===2?-.258:.066),
      sway:-.173*scroll+(note?.591:.106)*study,tilt:(.115+.167*dy)*study,
      look:-track*1.26+(note?.689:role===3?-.346:.165)*study,
      nod:-.22*(1-scroll)+.093*scroll+study*(note?-.43:gesture===1?-.15:.113),rise:study*dy*.143})
    put(cursor,root,.31+track*5.28,2.654+scroll*(mz-3)*3.84,4.214,0,0,0,1-.35*press)
    pulseBars.forEach((m,i)=>{
      if(role===4){
        put(m,root,1.006+i*.115,2.1,4.239)
        rig.stretch(m,1,2+study*bars[i])
      }else if(role===3){
        put(m,root,2.148+i%3*.55,.31+.293*((Math.floor(v*20+elapsed*2)+i*4)%11),5.429)
      }else put(m,root,-.998+i*.12,3.225,4.23,0,0,0,+(elapsed>read*(i+1)/7))
    })
  })
}

export const orders=sequence(40,roll=>{
  const count=2+Math.floor(roll()*3),events=[],lines=[]
  let time=0
  for(let i=0;i<count;i++){
    const span=.66+.53*roll()
    const pause=i && roll()<.42?.28+.47*roll():0
    events.push({time:time+pause,type:'write',pitch:.92+roll()*.21})
    lines.push({start:time,pause,span,width:.56+.44*roll()})
    time+=pause+span
  }
  const stamp=2.89+roll()*1.048
  for(const [type,u] of [['stick',.68],['stamp',1.68],['hit',2.31]])
    events.push({time:time+stamp*u/3.25,type})
  return {lines,events,time,stamp,duration:time+stamp,margin:roll()*.075,tilt:roll()-.5}
})

export function stationer(g,rig,accent){
  const {box}=g,{joint,put,root}=rig
  const write=resident(g,rig,root,[-.51,4.69,.048,0],accent,7)
  const pen=joint()
  box(0,0,0,.043,.698,.047,ink,pen)
  box(0,.122,0,.059,.102,.056,gold,pen)
  for(let i=0;i<5;i++)box(i*.042,.45+.074*i,0,.134,.18-.014*i,.042,i%2?0x57cccb:0x3886a6,pen)
  const lines=Array.from({length:4},()=>{
    const m=joint()
    box(.28,0,0,.56,.012,.024,ink,m)
    return m
  })
  // A carved seal leaves its impression only once the foot touches paper.
  const stamp=joint(),imprint=joint()
  g.cone(0,0,0,.129,.15,.087,gold,10,stamp)
  g.cone(0,.15,0,.052,.231,.107,red,10,stamp)
  g.cone(0,.381,0,.107,.081,0,ink,10,stamp)
  box(0,0,0,.185,.009,.185,red,imprint)
  for(const a of [-1,1])box(a*.039,.009,0,.025,.004,.119,paper,imprint)
  const holder=[.372,1.681,3.407]
  const dock=[-.924,1.686,3.039],first=[-.566,1.792,3.247]
  g.cone(dock[0],1.68,dock[2],.137,.163,.099,ink,10)
  rig.animate(t=>{
    const {elapsed,item}=orders(t)
    const {lines:rows,time,stamp:span,margin}=item
    const n=rows.findLastIndex(l=>l.start<=elapsed),row=rows[n]
    const u=clamp((elapsed-row.start-row.pause)/row.span)
    const v=4+(elapsed-time)/span*3.25,rest=clamp((v-4)/3.25)
    const start=[first[0],first[1],first[2]-.137*n]
    const end=[first[0]+.56*row.width,1.792,start[2]]
    const read=row.pause && elapsed<row.start+row.pause?sin(PI*(elapsed-row.start)/row.pause)**2:0
    const tip=elapsed>=time?v<5?arc(end,dock,(v-4)/.68,.22):
      arc(dock,first,(v-6.57)/.68,.22):
      u<.81?[mix(start[0],end[0],smooth(u/.81)),1.792+.017*sin(35*t)**2+.182*read,start[2]+.032*sin(51*t)]:
      arc(end,n===rows.length-1?end:[...start.slice(0,2),start[2]-.137],(u-.81)/.19,.113)
    put(pen,root,...tip,0,.33+.156*read,-.27-.063*sin(t*8)*(1-rest))
    lines.forEach((m,i)=>{
      const size=i>n?0:rows[i].width*(i===n?smooth(u/.81):1)*(1-smooth((v-6.39)/.33))
      put(m,root,first[0],1.789,first[2]-.137*i)
      rig.stretch(m,0,size)
    })
    const seal=[-.018-margin,1.792,2.673+margin*.54]
    const press=v<5.68?arc(holder,seal,(v-5.06)/.62,.31):arc(seal,holder,(v-5.87)/.44,.22)
    const twist=item.tilt*.483*smooth((v-5)/.61)*(1-smooth((v-5.87)/.44))
    put(stamp,root,...press,twist)
    put(imprint,root,...seal,item.tilt*.483,0,0,smooth((v-5.65)/.04)*(1-smooth((v-6.39)/.26)))
    const transfer=smooth((v-4.68)/.38)*(1-smooth((v-6.31)/.26))
    const grip=arc([tip[0]+.053,tip[1]+.201,tip[2]+.067],[press[0],press[1]+.213,press[2]],transfer,.27)
    const force=smooth((v-5.49)/.19)*(1-smooth((v-5.86)/.17))
    const left=arc([-.749,1.79,3.363],[-.562,1.895,2.931],transfer,.133)
    write(t,[left,grip],{look:(grip[0]+.39)*.58,lean:.19+.199*force-.087*sin(PI*rest),
      sway:.284*(grip[0]+.27),shift:.189+.106*force,rise:-force*.061,
      nod:-.31+.154*sin(PI*rest)-force*.181+.269*read,tilt:.076*cos(t*4)+.13*read})
  })
}
