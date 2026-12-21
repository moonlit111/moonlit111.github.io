import {keyboard,keyPose} from './keyboard.js'
import {resident,mix,smooth} from './residents.js'

// Time zero is the beginning of the MIDI timeline. The entrance counts
// up to zero on the very same audio clock as the first hammer strike.
export const entranceDuration=9.6
const {PI,sin,cos}=Math
const X=.455,Z=-1.38,A=1.09,H=.837
const walkLine=-1.625,seatLine=-2.514,bench=-2.693
const tread=.45,front=-5.552-4*tread,deck=H+.018
const level=i=>.115+i*(deck-.115)/4
const world=(x,z)=>[X+x*cos(A)-z*sin(A),Z+x*sin(A)+z*cos(A)]
export function performancePhase(time,duration){
  if(time>=duration)return '演奏结束'
  if(time>=0)return '正在演奏'
  const t=time+entranceDuration
  return t<3.71?'演奏者登台':t<5.88?'向观众鞠躬':'就座准备'
}
export function entrance(time){
  const t=time+entranceDuration
  const ease=(a,b)=>smooth((t-a)/(b-a))
  // Plant each foot on a complete tread. Lift before crossing a riser,
  // then land before the other heel leaves the previous step.
  const beat=7*ease(0,3.19)
  function landing(i){
    const z=i===0?front-.35:i>=6?-4.72:front+(i-.5)*tread
    return [z,level(Math.min(4,i))]
  }
  const feet=[0,1].map(side=>{
    const i=Math.min(6,Math.floor(beat))
    if(i%2!==side)return landing(i)
    const [z,y]=landing(Math.max(0,i-1)),[v,h]=landing(i+1)
    const f=beat-i
    return [mix(z,v,smooth((f-.17)/.66)),mix(y,h,smooth(f/.4))+.155*sin(PI*f)]
  })
  const bow=ease(3.79,4.618)-ease(5.04,5.872)
  // Turn outside the bass cheek before taking the clear aisle between
  // keyboard and bench. Turn to the keys first, then lower onto the cushion.
  const round=ease(5.88,6.91),cross=ease(6.6,8.36),turn=ease(8.198,8.63)
  const sit=ease(8.59,9.334)
  const [u,v]=world(-3.49*(1-cross),mix(walkLine,seatLine,sit))
  const x=mix(-.83,u,round)
  const z=mix((feet[0][0]+feet[1][0])*.5,v,round)
  const y=level(Math.min(4,Math.max(0,beat-.5)))
  const yaw=PI+PI*ease(3.01,3.729)+.12*ease(3.12,3.8)
    +(A-.12)*ease(5.744,6.222)+PI*.5*(ease(6.446,7.043)+turn)
  const phase=(1.34*round+3.49*cross)*PI/.545
  const walking=ease(5.94,6.3)-ease(7.823,8.125)
  const step=cos(phase)*walking,stride=.235*sin(phase)*walking
  return {x,y,z,yaw,feet:beat<7?feet.map(([v,h])=>[v-z,h-y]):null,
    stride,step,bow,sit,ready:ease(8.813,9.594)}
}

export function grandPiano(scene){
  const {box,wall,face,cone,local,cylinder,light,star,moon,rig,g,brass,gilt,milk,pale,red,oak,edge,rand}=scene
  const ebony=0x1c1731,black=0x100e21,polish=0x171532,velvet=0x70203d
  const player=rig.joint(),frame=rig.joint()
  // A shallow octagonal platform, with a carpeted four-step approach.
  const outline=[[-3.51,-5.552],[3.51,-5.552],[4.34,-4.72],[4.34,1.29],[3.48,2.27],[-3.48,2.27],[-4.34,1.29],[-4.34,-4.72]]
  for(const [y,h,k,color] of [[.051,.468,1,edge],[.518,.084,1.009,brass],[.602,.157,.999,oak],[.759,.078,1.019,brass]]){
    const pt=([x,z],dy)=>[x*k,y+dy,(z+1.57)*k-1.57]
    for(let i=0;i<8;i++){
      const a=outline[i],b=outline[(i+1)%8]
      face([pt(a,0),pt(b,0),pt(b,h),pt(a,h)],color,.88+i%3*.095)
    }
    face(outline.map(v=>pt(v,h)),iColor(color),1.16,6)
  }
  function iColor(col){return col===brass?0x8d4734:col}
  for(let i=-7;i<=7;i++){
    let w=Math.abs(i)===7?7.002:Math.abs(i)===6?7.63:8.51
    box(0,H,-1.63+i*.508,w,.018,.497,i%2?0x884235:0x74353a,6)
  }
  for(let i=0;i<4;i++){
    const z=front+(i+.5)*tread,h=level(i+1)-.067
    box(0,.036,z,4.124-i*.154,h-.036,tread,oak,6)
    box(0,h,z,4.182-i*.154,.043,tread+.008,brass)
    box(0,h+.043,z,2.964,.024,tread-.005,velvet)
    box(0,h-.12,z-tread/2-.009,2.964,.164,.018,velvet)
    for(let s of [-1,1])box(s*1.348,h+.068,z,.044,.014,.399,gilt)
  }
  for(let s of [-1,1]){
    for(let j=0;j<7;j++)star(s*(.392+j*.37),.43,-5.558,.13,gilt)
    light(s*2.893,3.469,-3.454,5.309,0xffbf6b,.64)
  }
  light(.193,4.917,-.864,6.534,0xffcf92,.459)
  local(X,Z,A,()=>{
    const p=(x,y,z,w,h,d,c,m=0)=>box(x,H+y,z,w,h,d,c,m)
    // The longer bass strings follow the straight spine. The treble rim
    // curls in toward the tail. Triangulate in strips along the keyboard.
    const rim=[[-2.69,3.516],[-2.613,3.943],[-2.323,4.256],[-1.816,4.383],[-1.092,4.394],[-.676,4.193],[-.387,3.831],[-.051,3.092],[.272,2.606],[.827,2.269],[1.617,2.196],[2.13,2.036],[2.521,1.748],[2.696,1.209]]
    const outline=[[-2.69,-.072],...rim,[2.696,-.072]]
    function board(y,slant,h,color,top,inlay){
      const pt=([x,z],b)=>[x,H+y+(x+2.69)*slant+b,z]
      for(let i=0;i<rim.length-1;i++){
        const u=rim[i],v=rim[i+1],l=[u[0],-.072],r=[v[0],-.072]
        for(let level of [0,h])face([pt(l,level),pt(r,level),pt(v,level),pt(u,level)],level?top:color,1,level&&slant?49:0)
      }
      for(let i=0;i<outline.length;i++){
        const a=outline[i],b=outline[(i+1)%outline.length]
        const strip=(v,w,c)=>face([pt(a,v),pt(b,v),pt(b,w),pt(a,w)],c,.826+.317*Math.abs(sin(i)))
        strip(0,inlay,color)
        strip(inlay,inlay+h*.081,brass)
        strip(inlay+h*.081,h,color)
        if(slant){
          const edge=([x,z],k)=>pt([x*k,1.54+(z-1.54)*k],h+.007)
          face([edge(a,.982),edge(b,.982),edge(b,.973),edge(a,.973)],brass)
        }
      }
    }
    board(1.378,0,.617,ebony,0xad6134,.518)
    for(let i=0;i<rim.length-1;i++){
      const [a,b]=rim[i],[u,v]=rim[i+1]
      for(let j=0;j<6;j++){
        const x=mix(a,u,j/6),z=mix(b,v,j/6)
        p(x,2.036,z*.5,.014,.019,z-.14,j%3?gilt:milk)
      }
    }
    for(let x of [-2.394,-1.312,-.482,.881,2.338]){
      const depth=x<-.9?4.03:x<0?3.49:x<2?1.993:1.464
      p(x,2.058,depth/2,.096,.092,depth,brass)
    }
    board(2.233,.443,.108,black,polish,.038)
    // Brass marquetry follows the tilted lid, with the same motif as the floor.
    const marquetry=(u,v)=>{
      const x=-1.082+u,z=1.876+v
      return [x,H+2.354+(x+2.69)*.443,z]
    }
    const crest=(a,r)=>marquetry(sin(a)*r,cos(a)*r)
    for(let j=0;j<48;j++){
      const a=j*PI/24,b=a+PI/24
      for(const r of [.754,.678])face([crest(a,r),crest(b,r),crest(b,r-.023),crest(a,r-.023)],gilt)
      if(j%6===0)face([crest(a-.043,.712),crest(a,.902),crest(a+.043,.712),crest(a,.539)],brass)
    }
    const crescent=(j,k)=>{
      const a=PI*(j/24-.5)
      return marquetry(cos(a)*(k?.207:.537)-.234,.419*sin(a))
    }
    for(let j=0;j<24;j++)face([crescent(j,0),crescent(j+1,0),crescent(j+1,1),crescent(j,1)],gilt)
    for(let j=0;j<8;j++){
      const tip=i=>marquetry(-.282+sin(i*PI/4)*(i%2?.052:.177),cos(i*PI/4)*(i%2?.052:.177))
      face([marquetry(-.282,0),tip(j),tip(j+1)],gilt)
    }
    for(let j=0;j<4;j++)p(-2.713,2.006,.454+j*.866,.103,.258,.246,brass)
    // A solid prop stays attached at both hinge sockets from every angle.
    const tip=(a,h)=>[1.975-.724*h+.049*cos(a),H+2.022+1.97*h,1.239+.049*sin(a)]
    for(let i=0;i<8;i++){
      const a=i*PI/4,b=a+PI/4
      face([tip(a,0),tip(a,1),tip(b,1),tip(b,0)],gilt,.79+.23*sin(a))
    }
    for(const h of [0,1]){
      const [x,y,z]=tip(0,h)
      cylinder(x-.049,y-.054,z,.108,.103,brass)
    }
    p(0,1.422,-.468,5.409,.188,.944,black)
    p(0,1.54,-.914,5.41,.046,.065,brass)
    p(0,1.694,-.025,5.313,.426,.198,ebony)
    p(0,1.774,-.139,4.939,.035,.054,red)
    for(let s of [-1,1])p(s*2.584,1.603,-.468,.224,.327,.951,ebony)
    for(const [x,z] of [[-2.456,-.496],[2.456,-.496],[-1.71,3.797]]){
      cone(x,H+.146,z,.102,1.257,.187,ebony,8)
      cylinder(x,H+.086,z,.162,.139,gilt)
      cylinder(x,H+1.18,z,.218,.207,black)
      cylinder(x,H+1.101,z,.195,.082,gilt)
      p(x,.018,z,.13,.102,.194,black)
    }
    p(0,1.986,.017,2.49,.093,.297,black)
    p(0,2.021,-.11,2.381,.973,.059,ebony)
    for(let s of [-1,1]){
      const x=s*.539
      p(x,2.056,-.156,1.041,.881,.033,milk)
      for(let j=0;j<2;j++){
        const y=H+2.233+.356*j
        for(let i=0;i<5;i++)wall(x,y+i*.052,-.18,.897,.013,edge)
        for(let i=0;i<6;i++){
          const u=x-.348+i*.124,v=y+.024*Math.floor(rand()*8)
          wall(u,v,-.19,.057,.046,black)
          wall(u+.024,v,-.201,.013,.113,black)
        }
      }
      p(s*.238,.155,-.422,.059,1.247,.08,brass)
      for(let b of [-1,1])p(s*.72,.041,bench+b*.235,.153,.781,.15,ebony)
    }
    moon(0,H+1.964,-.152,.117,false,0)
    p(0,.776,bench,1.829,.112,.699,brass)
    p(0,.884,bench,1.884,.154,.716,velvet)
    for(let j=-2;j<=2;j++)p(j*.319,1.035,bench,.043,.008,.044,gilt)
    p(0,.132,-.461,.771,.132,.334,ebony)
    for(let i of [-1,0])p(.201*i,.115,-.883,.136,.067,.623,gilt)
  })
  const keys=keyboard.map(({black:sharp})=>{
    const node=rig.joint(0,6)
    if(sharp)box(0,0,-.196,.059,.128,.42,black,node)
    else box(0,0,-.366,.089,.129,.73,milk,node)
    return node
  })
  const pedal=rig.joint(0,6)
  box(0,0,-.307,.13,.058,.694,gilt,pedal)
  const pose=resident(g,rig,player,[0,0,0,0],0x195771,8,true)
  rig.animate((t,sky)=>{
    const time=sky?.recital,active=Number.isFinite(time)
    const score=active&&time>-.4?keyPose(time):null
    rig.put(frame,rig.root,X,H,Z,A)
    keys.forEach((node,i)=>{
      const {x,black}=keyboard[i]
      rig.put(node,frame,x,black?1.74:1.61,-.134,0,-(score?.depth[i]??0)*(black?.146:.095))
    })
    const angle=.122-.108*(score?.pedal??0)
    rig.put(pedal,frame,.2,.076,-.671,0,angle)
    const p=entrance(active?time:-entranceDuration)
    rig.put(player,rig.root,p.x,p.y,p.z,p.yaw,0,0,active?1:0)
    const hands=[-1,1].map((s,i)=>{
      const goal=score?.hands[1-i]??[-s*.49,1.845,-.732]
      // Curl over the end notes instead of reaching through the cheek blocks.
      const keyX=Math.max(-2.328,Math.min(2.328,-goal[0]))
      const wrist=goal[1]+.062+.039*smooth((goal[2]+.738)/.126)
      const reach=seatLine-goal[2]+.034*(1-smooth((goal[2]+.73)/.23))
      return [mix(s*.433,keyX,p.ready),
        mix(1.063+.188*p.sit,wrist,p.ready)+.45*sin(PI*p.ready),
        mix(-.165+s*p.stride*.687-.349*p.sit-.313*p.bow,reach,p.ready)]
    })
    const playing=score?Math.max(...score.depth):0
    pose(active?time:0,hands,{
      scratch:score?.scratch,
      feet:p.feet,stride:p.stride,step:.172*p.step,sit:p.sit,pedal:angle*p.sit,
      rise:.049*Math.abs(p.step)+.10+.027*p.sit+.111*sin(PI*p.sit),lean:.04+.91*p.bow+.29*p.sit+.076*playing,
      nod:-.083-.816*p.bow-.19*p.sit,look:.081*sin((time||0)*2.2),
      sway:.047*p.step+.143*p.ready*(hands[0][0]+hands[1][0]),tilt:.061*playing
    })
  })
}
