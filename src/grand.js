import {keyboard,keyPose} from './keyboard.js'
import {resident,mix,smooth} from './residents.js'

// Time zero is the beginning of the MIDI timeline. The entrance counts
// up to zero on the very same audio clock as the first hammer strike.
export const entranceDuration=9.6
const {PI,sin,cos}=Math
const X=.673,Z=-1.663,A=1.09,H=.837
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
  const approach=ease(.01,3.02),turn=ease(2.675,3.691)
  const bow=ease(3.79,4.618)-ease(5.04,5.872)
  const cross=ease(5.998,7.552),reach=ease(7.383,8.769),sit=ease(8.547,9.316)
  const [u,v]=world(-1.371,-1.364),[bx,bz]=world(0,-1.366-.554*sit)
  const x=mix(mix(-.258,u,cross),bx,reach)
  const z=mix(mix(-7.664+3.217*approach,v,cross),bz,reach)
  const y=.119+.18*[0,1,2,3].reduce((s,i)=>s+smooth((z+7.16-i*.402)/.269),0)
  const yaw=PI+PI*turn+.188*turn-(PI*.5+.646)*ease(5.897,6.678)
    -.625*ease(7.16,7.97)+1.084*ease(8.04,8.751)
  const travel=3.217*approach+1.873*cross+1.37*reach
  const phase=travel*PI/.56,walking=ease(.01,.446)-ease(2.493,3.053)+ease(6,6.45)-ease(8.281,8.768)
  const step=cos(phase)*walking,stride=.28*sin(phase)*walking
  return {x,y,z,yaw:mix(yaw,PI+A,ease(8.02,8.877)),stride,step,bow,sit,ready:ease(9.072,9.594)}
}

export function grandPiano(scene){
  const {box,beam,wall,face,cone,local,cylinder,light,star,moon,rig,g,brass,gilt,milk,pale,red,oak,edge,rand}=scene
  const ebony=0x1c1731,black=0x100e21,polish=0x171532,velvet=0x70203d
  const player=rig.joint(),frame=rig.joint()
  // A shallow octagonal platform, with a carpeted four-step approach.
  const outline=[[-2.962,-5.552],[2.96,-5.552],[3.672,-4.72],[3.672,1.29],[2.83,2.27],[-2.83,2.27],[-3.672,1.29],[-3.672,-4.72]]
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
    let w=Math.abs(i)===7?5.904:Math.abs(i)===6?6.613:7.19
    box(0,H,-1.63+i*.508,w,.018,.497,i%2?0x884235:0x74353a,6)
  }
  for(let i=0;i<4;i++){
    const z=-6.948+i*.402,h=.298+i*.18
    box(0,.036,z,4.124-i*.154,h-.036,.421,oak,6)
    box(0,h,z,4.182-i*.154,.043,.456,brass)
    box(0,h+.043,z,2.964,.024,.414,velvet)
    box(0,h-.135,z-.217,2.964,.195,.031,velvet)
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
    beam(1.975,H+2.079,1.251,H+4.053,1.239,.082,gilt)
    p(0,1.422,-.534,5.409,.188,1.078,black)
    p(0,1.54,-1.052,5.41,.046,.065,brass)
    p(0,1.694,-.025,5.313,.426,.198,ebony)
    p(0,1.774,-.139,4.939,.035,.054,red)
    for(let s of [-1,1])p(s*2.584,1.603,-.518,.224,.327,1.076,ebony)
    for(const [x,z] of [[-2.456,-.496],[2.456,-.496],[-1.71,3.797]]){
      cone(x,H+.146,z,.102,1.257,.187,ebony,8)
      cylinder(x,H+.086,z,.162,.139,gilt)
      cylinder(x,H+1.18,z,.218,.207,black)
      cylinder(x,H+1.101,z,.195,.082,gilt)
      p(x,.018,z,.13,.102,.194,black)
    }
    p(0,1.986,.017,2.49,.093,.297,black)
    p(0,2.021,.073,2.381,.973,.059,ebony)
    for(let s of [-1,1]){
      const x=s*.539
      p(x,2.056,.021,1.041,.881,.033,milk)
      for(let j=0;j<2;j++){
        const y=H+2.233+.356*j
        for(let i=0;i<5;i++)wall(x,y+i*.052,-.002,.897,.013,edge)
        for(let i=0;i<6;i++){
          const u=x-.348+i*.124,v=y+.024*Math.floor(rand()*8)
          wall(u,v,-.012,.057,.046,black)
          wall(u+.024,v,-.021,.013,.113,black)
        }
      }
      p(s*.238,.155,-.422,.059,1.247,.08,brass)
      for(let b of [-1,1])p(s*.72,.041,-1.92+b*.271,.153,.781,.15,ebony)
    }
    moon(0,H+1.964,-.152,.117,false,0)
    p(0,.776,-1.92,1.829,.112,.852,brass)
    p(0,.884,-1.92,1.884,.154,.883,velvet)
    for(let j=-2;j<=2;j++)p(j*.319,1.035,-1.92,.043,.008,.044,gilt)
    p(0,.132,-.461,.771,.132,.334,ebony)
    for(let i of [-1,0])p(.201*i,.115,-.827,.136,.067,.542,gilt)
  })
  const keys=keyboard.map(({black:sharp})=>{
    const node=rig.joint(0,6)
    if(sharp)box(0,0,-.196,.059,.128,.42,black,node)
    else box(0,0,-.366,.089,.129,.73,milk,node)
    return node
  })
  const pedal=rig.joint(0,6)
  box(0,0,-.258,.13,.058,.617,gilt,pedal)
  const pose=resident(g,rig,player,[0,0,0,0],0x195771,8,true)
  rig.animate((t,sky)=>{
    const time=sky?.recital,active=Number.isFinite(time)
    const score=active&&time>-.4?keyPose(time):null
    rig.put(frame,rig.root,X,H,Z,A)
    keys.forEach((node,i)=>{
      const {x,black}=keyboard[i]
      rig.put(node,frame,x,black?1.74:1.61,-.134,0,-(score?.depth[i]??0)*(black?.146:.095))
    })
    const angle=.221-.191*(score?.pedal??0)
    rig.put(pedal,frame,.2,.076,-.671,0,angle)
    const p=entrance(active?time:-entranceDuration)
    rig.put(player,rig.root,p.x,p.y,p.z,p.yaw,0,0,active?1:0)
    const hands=[-1,1].map((s,i)=>{
      const goal=score?.hands[1-i]??[-s*.49,1.845,-.732]
      return [mix(s*.457,-goal[0],p.ready),mix(1.011+.24*p.sit,goal[1],p.ready),
        mix(-.165+s*p.stride*.687-.349*p.sit-.313*p.bow,-goal[2]-1.92,p.ready)]
    })
    const playing=score?Math.max(...score.depth):0
    pose(active?time:0,hands,{
      scratch:score?.scratch,
      stride:p.stride,step:.172*p.step,sit:p.sit,pedal:angle*p.sit,
      rise:.078*Math.abs(p.step)+.094*(1-p.sit),lean:.046+.941*p.bow+.14*p.sit+.076*playing,
      nod:-.083-.816*p.bow-.19*p.sit,look:.081*sin((time||0)*2.2),
      sway:.047*p.step+.211*p.ready*(hands[0][0]+hands[1][0]),tilt:.061*playing
    })
  })
}
