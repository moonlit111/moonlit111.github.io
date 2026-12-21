import {windowDirection} from './clock.js'
import {emblems} from './ornaments.js'

const {PI,sin,cos}=Math
const ink=0x291832,wood=0x582e37,oak=0x904933,gold=0xe9973e,ivory=0xffe6aa,blue=0x69e3ff
const sides=[-1,1]

// A small enamel pennant repeats each shop's gable badge inside.
export function pennant(g,x,y,z,size,index,accent){
  const {box,wall,face}=g
  const w=size,h=size*1.35
  box(x,y,z,1.31*w,.069,.081,gold)
  for(const a of sides){
    box(x+a*w*.661,y-.053,z,.108,.166,.126,ivory)
    box(x+a*w*.446,y-h,z,.044,h,.051,gold)
  }
  wall(x,y-h,z,.916*w,h,accent)
  for(const [dy,c] of [[-.052,gold],[0,accent]])face([[x-.46*w,y-h+dy,z],[x+.46*w,y-h+dy,z],[x,y-h+dy-w*.33,z]],c)
  for(const f of [.11,1.165,1.23])wall(x,y-f*w,z-.021,.92*w,.031,gold)
  emblems[index].forEach((row,j)=>[...row].forEach((v,i)=>{
    if(v==='1')wall(x+(i-3)*w*.101,y-(j+3.45)*w*.101,z-.025,w*.103,w*.105,ivory)
  }))
}

export function windowTrim(g,accent){
  const {box,beam,wall,face,cone}=g
  // The distant roofs and lamplit windows are behind the leading.
  for(let i=-4;i<=4;i++){
    const x=i*.278,h=.46+.64*(.5+.5*cos(i*4.85+.9))
    wall(x,1.65,-.142,.293,h,0x35336f)
    face([[x-.158,1.65+h,-.142],[x,1.91+h,-.142],[x+.158,1.65+h,-.142]],0x262550)
    for(const a of sides)wall(x+a*.053,1.5+h,-.144,.046,.078,gold,1,2)
  }
  for(const a of sides){
    beam(a*1.18,3.38,a*.02,4.82,-.214,.062,gold)
    beam(a*1.21,4.11,a*.55,3.4,-.212,.047,wood)
    beam(a*.58,4.48,0,4.98,-.226,.074,wood)
    box(a*1.465,2.48,-.455,.044,.61,.039,gold)
    cone(a*1.465,2.32,-.455,.095,.237,.044,gold,8)
    for(let i=0;i<4;i++){
      box(a*(1.71-i*.137),1.283,-.354,.106,.045,.045,gold)
      box(a*(1.782-i*.163),3.239,-.343,.046,1.79,.026,accent)
    }
    for(let i=0;i<6;i++)box(a*(.156+i*.302),5.113-.178*sin((i+.5)*PI/6),-.312,.311,.177,.142,accent)
    box(a*1.41,1.135,-.226,.187,.295,.324,wood)
  }
  for(const [r,z,c] of [[.33,-.235,wood],[.284,-.246,gold],[.217,-.258,0x36ceed]]){
    face([[0,4+r,z],[r*.84,4,z],[0,4-r,z],[-r*.84,4,z]],c,1,c===gold?0:2)
  }
  box(0,1.542,-.496,3.76,.04,.039,gold)
}

export function tea(g,rig,cylinder,x,y,z,c=ivory){
  const {box}=g
  cylinder(x,y,z,.29,.035,0x4e2a38)
  cylinder(x,y+.033,z,.248,.024,gold)
  cylinder(x,y+.057,z,.168,.313,c)
  cylinder(x,y+.337,z,.175,.038,ivory)
  cylinder(x,y+.377,z,.144,.012,0x542029)
  for(const h of [.129,.282])box(x+.198,y+h,z,.133,.05,.058,c)
  box(x+.263,y+.128,z,.048,.193,.058,c)
  const steam=Array.from({length:5},()=>{
    const m=rig.joint()
    box(0,0,0,.042,.083,.045,0xffdbbf,m)
    return m
  })
  rig.animate(t=>steam.forEach((m,i)=>{
    const u=(t*.66+i*.2)%1
    rig.put(m,rig.root,x+.076*sin(u*7-t*1.16),y+.394+u*.653,z+.069*cos(6*u+t),0,0,0,sin(u*PI))
  }))
}

export function quilt(g,x,accent){
  const {box,local}=g
  box(x,.65,6.389,2.18,1.012,.11,wood)
  for(const a of sides){
    box(x+a*.882,1.082,3.734,.06,.025,3.64,gold)
    box(x+a*.945,.064,1.932,.16,.844,.174,wood)
    box(x+a*.945,.682,1.932,.196,.112,.205,gold)
    box(x+a*.673,1.189,5.94,.035,.01,.593,gold)
  }
  box(x,.324,1.78,1.72,.217,.048,oak)
  box(x,1.089,5.352,2.227,.079,.297,ivory)
  box(x,1.104,5.173,2.24,.048,.088,gold)
  for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)local(x+i*.525,2.876+.624*j,PI/4,()=>{
    const s=i===0?.241:.126
    box(0,1.084,0,s,.011,s,ivory)
    box(0,1.095,0,s*.65,.009,s*.65,accent)
  })
}

export function planetarium(g){
  const {wall,beam,face,box}=g
  function disk(x,y,z,r,c){
    face(Array.from({length:24},(_,i)=>[x+r*cos(i*PI/12),y+r*sin(i*PI/12),z]),c)
  }
  // Ringed planet on a velvet ground, little moons and gilt star charts.
  box(1.59,2.397,6.746,5.864,3.044,.117,wood)
  wall(1.59,2.45,6.679,5.72,2.929,gold)
  wall(1.59,2.55,6.658,5.56,2.73,0x262054)
  disk(1.63,3.965,6.619,1.053,0x873d92)
  disk(1.79,4.07,6.601,.905,0xe37584)
  for(let k=0;k<32;k++){
    const p=i=>{
      const a=i*PI/16
      return [1.625+1.828*cos(a),3.98+.49*cos(a)+.343*sin(a)]
    }
    beam(...p(k),...p(k+1),k<16?6.631:6.55,.082,ivory)
  }
  for(const e of sides){
    disk(1.62+e*1.98,3.948-e*.699,6.59,.197,blue)
    for(let i=0;i<6;i++){
      const x=1.6+e*(1.17+.54*(i%3)),y=3.12+1.755*Math.floor(i/3)+.212*cos(i*5)
      wall(x,y,6.545,.115,.029,ivory,1,2)
      wall(x,y-.05,6.539,.027,.143,ivory,1,2)
    }
  }
}

export function plumScrolls(g){
  const {box,wall,beam,face}=g
  for(let i=0;i<3;i++){
    const x=-.644+i*1.775
    box(x,1.822,6.754,1.424,3.066,.093,0x8e482f)
    wall(x,1.981,6.696,1.283,2.724,0xf5c585)
    wall(x,2.073,6.682,1.16,2.537,0xf8dba4)
    for(const y of [1.823,4.848])box(x,y,6.689,1.638,.072,.126,wood)
    const a=i===1?-1:1
    const u=x-a*.536
    if(i===1)face(Array.from({length:16},(_,k)=>[x-.217+.241*cos(k*PI/8),4.157+.241*sin(k*PI/8),6.674]),0xdc5232)
    beam(u,2.262,x+.091*a,3.161,6.669,.091,wood)
    beam(x+.091*a,3.149,x+.147*a,3.81,6.668,.055,wood)
    beam(x+.145*a,3.783,x+.453*a,4.378,6.667,.041,wood)
    for(let k=0;k<6;k++){
      const b=k%2?1:-1
      const start=k<2?x-a*.194:x+a*.135
      const v=2.754+k*.186,t=start+b*.292,h=v+.242
      beam(start,v,t,h,6.66,.034,wood)
      for(let j=0;j<3;j++){
        const s=t+.117*cos(j*2.7),r=h+.175*sin(j*2.7)
        wall(s,r,6.639,.109,.106,j===2?0xa82342:0xe45855)
        wall(s,r+.036,6.634,.164,.036,j===2?0xa82342:0xe45855)
        wall(s,r+.038,6.631,.044,.035,ivory)
      }
    }
    wall(x+.357,2.206,6.645,.133,.2,0xbc432b)
    wall(x+.358,2.25,6.642,.031,.127,ivory)
  }
}

// Dust in the light from the west window. The same ray direction is used
// in the shadow pass, so a change of hour also moves the lit particles.
export function sunDust(g,rig){
  const specks=Array.from({length:31},()=>{
    const m=rig.joint(2)
    g.box(0,0,0,.029,.028,.02,0xffdb9c,m)
    return m
  })
  rig.animate((t,sky,weather)=>{
    const [sx,sz]=windowDirection(sky?.shadow??[0,1])
    const scale=(1-.84*(sky?.night??0))*(1-.82*(weather?.[0]??0))
    specks.forEach((m,i)=>{
      const phase=t*.51+13.3*i,v=1.4+.84*cos(2.17*i)+.228*sin(phase)
      const x=-4.34+sx*v,y=3.302+.797*cos(i*4.3)-v+.142*cos(phase)
      const z=3.5+1.07*sin(i*1.345)+sz*v+.207*cos(phase*.82)
      rig.put(m,rig.root,x,y,z,phase,0,phase,scale*(.67+.55*sin(phase*2.39)))
    })
  })
}

export function sconce(g,rig,x,y){
  const {box,cone}=g,z=6.362
  box(x,y-.391,6.897,.324,.781,.106,wood)
  box(x,y-.274,6.836,.213,.548,.028,gold)
  box(x,y-.321,6.581,.094,.084,.56,wood)
  cone(x,y-.37,z,.091,.268,.255,gold,8)
  cone(x,y-.102,z,.264,.063,.251,ink,8)
  cone(x,y-.04,z,.134,.267,.131,ivory,9)
  cone(x,y+.221,z,.134,.012,0,ivory,9)
  box(x,y+.229,z,.027,.063,.03,ink)
  const flame=rig.joint(2)
  cone(0,0,0,.039,.127,.097,0xff9621,7,flame)
  cone(0,.127,0,.097,.192,.002,0xffdb5e,7,flame)
  const bulb=g.light(x,y+.373,z,3.54,0xff9432)
  rig.animate(t=>{
    const f=.925+.124*sin(7.7*t)+.079*sin(13.33*t)
    bulb.strength=f
    rig.put(flame,rig.root,x,y+.256,z,0,.145*cos(3.1*t),.237*sin(t*5.87),f)
  })
}


// Tabletop orrery. Three tilted brass meridians share a single axle.
export function orrery(g,rig,cylinder,x,y,z,accent){
  const {box,cone,beam}=g
  cylinder(x,y,z,.334,.07,wood)
  cylinder(x,y+.07,z,.297,.047,gold)
  cone(x,y+.117,z,.257,.293,.059,oak,10)
  cylinder(x,y+.318,z,.103,.057,gold)
  const h=y+.812
  for(const a of [-1,1]){
    beam(x+a*.246,h+.451*a,x-a*.215,h-.413*a,z,.029,gold)
    cone(x+a*.246,h+.447*a,z,.051,.054,.028,gold,6)
  }
  for(const width of [.175,.408])for(let i=0;i<20;i++){
    const p=t=>{
      const a=t*PI/10
      return [x+width*cos(a)-.202*sin(a),h+.49*sin(a)]
    }
    beam(...p(i),...p(i+1),z,.024,gold)
  }
  const orbit=rig.joint()
  cone(0,-.153,0,.026,.153,.177,accent,10,orbit)
  cone(0,0,0,.177,.153,.023,blue,10,orbit)
  for(const a of [-1,1]){
    box(a*.282,0,0,.557,.024,.021,gold,orbit)
    box(a*.51,-.059,0,.121,.121,.122,a>0?ivory:gold,orbit)
  }
  rig.animate(t=>rig.put(orbit,rig.root,x,h,z,.814*t,0,.16))
}

export function musicCase(g){
  const {box,beam,wall,cone}=g
  // Small gilt lunettes, recessed panels and the felt strip behind the keys.
  for(const a of [-1,1]){
    const x=1.799*a
    wall(x,1.951,-.111,1.103,1.206,gold)
    wall(x,1.99,-.117,1.036,1.126,ink)
    wall(x,2.042,-.121,.944,1.021,wood)
    for(const s of [-1,1]){
      beam(x+s*.36,2.53,x,2.946,-.132,.038,gold)
      beam(x+s*.36,2.53,x,2.145,-.132,.038,gold)
    }
    for(let i=0;i<5;i++){
      const u=x+(i-2)*.084,b=.13+.067*(2-Math.abs(i-2))
      wall(u,2.535-b*.5,-.137,.04,b,ivory)
    }
    box(a*2.35,.067,-.322,.204,1.391,.277,wood)
    for(let i=0;i<3;i++)box(a*2.35,.184+i*.575,-.322,.232,.054,.314,gold)
    box(a*1.126,2.031,-.162,.082,1.168,.147,oak)
    box(a*1.126,3.201,-.162,.114,.125,.184,gold)
    box(a*.809,3.162,-.348,.043,.367,.056,gold)
    box(a*.809,3.467,-.219,.043,.055,.304,gold)
  }
  box(0,1.47,-.932,5.28,.032,.048,gold)
  box(0,1.673,-.129,4.914,.087,.054,0xab2841)
  box(0,3.285,-.13,5.144,.047,.05,gold)
  box(0,3.162,-.381,1.91,.094,.132,oak)
  box(0,3.136,-.386,1.826,.029,.084,ivory,2)
  g.light(0,2.827,-.515,1.976,0xffbc66,.63)
  box(0,2.08,-.222,.018,1.088,.032,oak)
  for(const a of [-1,1])cone(a*1.09,2.093,-.388,.069,.17,.02,gold,6)
}

export function writingSet(g,cylinder,x,y,z){
  const {box,wall}=g
  box(x,y,z,.83,.038,.51,wood)
  for(const side of [-1,1])box(x,y+.037,z+side*.237,.821,.054,.032,gold)
  cylinder(x-.14,y+.045,z,.126,.163,0x243766,8)
  cylinder(x-.14,y+.205,z,.082,.047,gold)
  for(let i=0;i<7;i++){
    box(x-.126+i*.04,y+.228+i*.065,z,.029,.085,.027,ivory)
    wall(x-.111+i*.04,y+.238+i*.065,z-.018,.03+.146*sin(i*PI/6),.079,i%2?0x35b9ae:blue)
  }
  for(let i=0;i<2;i++)box(x+.198,y+.054+i*.031,z,.29,.025,.338,ivory)
  box(x+.239,y+.109,z-.042,.109,.016,.112,0xa62932)
}
