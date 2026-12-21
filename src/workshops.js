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
    const marker=joint(2)
    box(0,.068,black?-.329:-.632,black?.057:.083,.017,.155,black?gold:blue,marker)
    return {m,marker}
  })
  const pools=Array.from({length:5},(_,i)=>g.light((i-2)*.972,1.967,-.863,1.286,i<2?0x55ccff:0xffbd66,0))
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
    const beat=scoreTime/.319,{depth,hands,pedal:hold}=keyPose(scoreTime)
    for(const light of pools)light.strength=0
    keys.forEach(({m,marker},i)=>{
      const {x,black}=keyboard[i]
      put(m,frame,x,black?1.74:1.61,-.134,0,-depth[i]*(black?.146:.095))
      put(marker,m,0,0,0,0,0,0,depth[i])
      const light=pools[Math.max(0,Math.min(4,Math.round(x/.974)+2))]
      light.strength=Math.max(light.strength,depth[i]*.742)
    })
    const pedal=.245-.205*hold
    const down=Math.max(...depth)
    put(damper,frame,.2,.042,-.709,0,pedal)
    const phrase=beat*PI/4
    play(t,hands,{pedal,sway:-.113*sin(phrase)-.21*(hands[0][0]+hands[1][0]),lean:.171+.073*down+.097*cos(phrase),
      tilt:.104*sin(phrase),nod:-.144+.21*cos(t*1.7),look:-hands[1][0]*.31})
    put(pendulum,frame,1.13,3.736,.116,0,0,.48*cos(beat*PI*.5))
  })
}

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
  const lines=[[13,31,17,43,4,22,25,32,16,34,26,19],[38,20,27,34,5,21,29,46,15,32,3,44]]
  rig.animate(t=>{
    const time=(t*4.68+role*3)%23,n=Math.floor(time),u=time%1
    const typing=n<12,line=lines[role%2]
    const scroll=smooth((time-12)/2)*(1-smooth((time-20)/3))
    const down=typing?pulse(u):0
    const mx=1.576+.109*sin(1.77*t)*scroll,mz=3.018+.099*cos(3*t)*scroll
    for(const [i,{m,x,z}] of keys.entries())put(m,root,x,1.488-(i===line[n]?.031*down:0),z)
    put(mouse,root,mx,1.439,mz)
    const hands=[0,1].map(i=>{
      const idx=typing?(n+i)%2===0?n:(n+1)%12:i
      const key=keys[line[idx]],next=keys[line[(idx+2)%12]]
      const f=idx===n?smooth((u-.59)/.41):0
      return [mix(key.x,next.x,f),1.687-(idx===n?.077*down:0),mix(key.z,next.z,f)]
    })
    const study=smooth((time-13)/3)*(1-smooth((time-18)/3))
    // Check a handwritten note, adjust spectacles or rest the chin while
    // examining the query results. The other hand still moves the pointer.
    const gesture=role===2?[-1.28,1.6,3.124]:role===3?[.178,2.139,2.565]:[.276,1.844,2.525]
    hands[0]=arc(hands[0],gesture,study,.158)
    hands[1]=arc(hands[1],[mx,1.64,mz],scroll,.23)
    play(t,hands,{lean:.166+.067*sin(t*.96)-.102*study,
      sway:-.183*scroll+(role===2?.598:.13)*study,tilt:.121*study,
      look:-.22*scroll+(role===2?.85:.19)*study,nod:-.22*(1-scroll)+.157*scroll-(role===2?.499:0)*study})
    put(cursor,root,.31+scroll*(mx-1.56)*7,2.654+scroll*(mz-3)*4,4.214)
    pulseBars.forEach((m,i)=>{
      if(role===4){
        put(m,root,1.006+i*.115,2.1,4.239)
        rig.stretch(m,1,2+scroll*(7+5*sin(t+i*4)))
      }else if(role===3){
        put(m,root,2.148+i%3*.55,.31+.293*((Math.floor(4*t)+i*4)%11),5.429)
      }else put(m,root,-.998+i*.12,3.225,4.23,0,0,0,+(time>i*3))
    })
  })
}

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
  const holder=[.372,1.681,3.407],seal=[-.018,1.792,2.673]
  const dock=[-.924,1.686,3.039],first=[-.566,1.792,3.247]
  const done=[-.042,1.792,2.836]
  g.cone(dock[0],1.68,dock[2],.137,.163,.099,ink,10)
  rig.animate(t=>{
    const v=t%7.25,n=Math.floor(v),u=v%1,rest=clamp((v-4)/3.25)
    const start=[first[0],first[1],first[2]-.137*n]
    const end=[done[0],first[1],start[2]]
    const tip=n>=4?v<5?arc(done,dock,(v-4)/.68,.22):
      arc(dock,first,(v-6.57)/.68,.22):
      u<.81?[mix(start[0],end[0],smooth(u/.81)),1.792+.017*sin(35*t)**2,start[2]+.032*sin(51*t)]:
      arc(end,n===3?done:[...start.slice(0,2),start[2]-.137],(u-.81)/.19,.113)
    put(pen,root,...tip,0,.33,-.27)
    lines.forEach((m,i)=>{
      put(m,root,first[0],1.789,first[2]-.137*i)
      rig.stretch(m,0,smooth((v-i)/.81)*(1-smooth((v-6.39)/.33)))
    })
    const press=v<5.68?arc(holder,seal,(v-5.06)/.62,.31):arc(seal,holder,(v-5.87)/.44,.22)
    put(stamp,root,...press)
    put(imprint,root,...seal,0,0,0,smooth((v-5.65)/.04)*(1-smooth((v-6.39)/.33)))
    const transfer=smooth((v-4.68)/.38)*(1-smooth((v-6.31)/.26))
    const grip=arc([tip[0]+.053,tip[1]+.201,tip[2]+.067],[press[0],press[1]+.213,press[2]],transfer,.27)
    const force=smooth((v-5.49)/.19)*(1-smooth((v-5.86)/.17))
    const left=arc([-.749,1.79,3.363],[-.562,1.895,2.931],transfer,.133)
    write(t,[left,grip],{look:(grip[0]+.39)*.58,lean:.19+.199*force-.087*sin(PI*rest),
      sway:.284*(grip[0]+.27),shift:.189+.106*force,rise:-force*.061,
      nod:-.31+.154*sin(PI*rest)-force*.181,tilt:.076*cos(t*4)})
  })
}
