// The dean's carriage. Model in the bicycle's frame, with +X forward.
// Crank, pedals and spokes share the wheel phase; the trailer lags the climb.
export function makeRide({t,lift},g){
  const {box,cone,beam,face,local}=g
  const {PI,cos,sin}=Math
  const ink=0x211c38,blue=0x246ca5,red=0xe13948,wood=0x6d343d,cream=0xffeed1
  const yellow=0xffcb2a,orange=0xff8024,white=0xfff8ea,purple=0x592f94,gold=0xfebf39
  const spin=t*6.4
  function ball(x,y,z,rx,ry,rz,col){
    const point=(i,j)=>{
      const a=i*PI/6,b=j*PI/7
      return [x+rx*cos(a)*sin(b),y+ry*cos(b),z+rz*sin(a)*sin(b)]
    }
    for(let i=0;i<12;i++)for(let j=0;j<7;j++){
      const next=(i+1)%12
      const band=j===0?[[x,y+ry,z],point(next,1),point(i,1)]:
        j===6?[point(i,6),point(next,6),[x,y-ry,z]]:
        [point(i,j),point(next,j),point(next,j+1),point(i,j+1)]
      face(band,col,.87+.23*cos(j*.45)+.09*cos(i*.53+1))
    }
  }
  function ring(x,y,z,r,w,color,phase=0){
    for(let j=0;j<24;j++){
      const p=a=>[x+cos(a*PI/12+phase)*r,y+sin(a*PI/12+phase)*r]
      beam(...p(j),...p(j+1),z,w,color)
    }
  }
  function wheel(x,y,z,r){
    ring(x,y,z+.09,r,.166,ink)
    ring(x,y,z,r,.154,ink)
    ring(x,y,z-.03,r-.1,.059,gold)
    for(let j=0;j<10;j++){
      let a=j*PI/5-spin/r
      beam(x,y,x+(r-.12)*cos(a),y+(r-.12)*sin(a),z,.029,cream)
    }
    ball(x,y,z,.17,.17,.19,gold)
  }
  for(const a of [-1,1]){
    wheel(1.63*a,1,0,1)
    for(let j=0;j<14;j++){
      const p=i=>[1.63*a+1.138*cos(.43+i*.157),1+1.138*sin(.43+i*.157)]
      beam(...p(j),...p(j+1),-.11,.083,red)
    }
    for(const d of [-1,1])beam(1.63*a,1,1.63*a+d*.88,1.78,-.12,.045,gold)
    box(a*1.63,.93,-.2,.18,.15,.09,cream)
  }
  ball(1.56,2.57,0,.275,.224,.202,wood)
  ball(1.74,2.58,-.03,.138,.176,.168,0xffeb68)
  for(let i=0;i<12;i++){
    const a=i*PI/6+spin
    box(.388*cos(a),1.057+.388*sin(a),-.254,.072,.073,.076,gold)
  }
  for(const [x,y,u,v] of [[-1.63,1,0,1.08],[-1.63,1,-.53,2.52],[0,1.08,-.53,2.52],[0,1.08,1.19,2.36],[1.19,2.36,-.53,2.52],[1.63,1,1.12,2.75]]){
    beam(x,y,u,v,-.13,.185,ink)
    beam(x,y,u,v,-.16,.11,red)
  }
  beam(-.53,2.52,-.65,2.87,0,.14,cream)
  box(-.65,2.81,0,.99,.18,.6,ink)
  beam(1.1,2.6,.95,3.29,-.13,.122,cream)
  box(1,3.23,0,.15,.13,1.31,ink)
  ball(1.18,3.31,-.42,.156,.12,.16,yellow)
  ring(0,1.08,-.23,.37,.09,cream)
  for(let dy of [-1,1])beam(-1.63,1+dy*.12,0,1.08+dy*.37,-.24,.058,ink)
  // Two articulated legs pedal half a revolution apart.
  for(const a of [-1,1]){
    let z=a*.48,x=a*.51*sin(spin),y=1.08+a*.51*cos(spin)
    const knee=.59+.19*a*cos(spin),ky=2.15+.22*a*cos(spin)
    beam(0,1.08,x,y,z*.76,.11,ink)
    box(x,y,z,.46,.115,.39,ink)
    beam(-.55,3.39,knee,ky,z,.22,orange)
    beam(knee,ky,x-.17,y+.22,z,.185,orange)
    ball(x+.075,y+.195,z,.42,.13,.245,yellow)
  }
  const bob=.075*sin(spin*2)
  ball(-.55,3.73+bob,0,1.53,1.04,.924,white)
  for(let i=0;i<3;i++)beam(-1.24,3.57+bob,-2.61+i*.12,4.27-i*.34+bob,0,.42,i===0?ink:cream)
  ball(.58,4.44+bob,0,.72,1.39,.66,cream)
  ball(.87,5.48+bob,0,.91,.85,.82,white)
  // Joined cross-sections give the pouch its curved underside and tapered tip.
  const profile=[[1.22,5.39,4.86,.38],[1.55,5.37,4.5,.54],[1.96,5.32,4.12,.601],
    [2.45,5.26,3.98,.62],[2.91,5.19,4.03,.57],[3.36,5.13,4.19,.49],
    [3.84,5.08,4.49,.37],[4.24,5.04,4.81,.24],[4.46,5.01,4.93,.115]]
  function throat(i,j){
    const [x,y,low,width]=profile[i],a=j*PI/12
    return [x,bob+y-.072-(y-.072-low)*sin(a),width*cos(a)]
  }
  for(let i=0;i<profile.length-1;i++){
    for(let j=0;j<12;j++){
      const col=j===0||j===11?0xa54537:j===2||j===9?0xffb744:orange
      face([throat(i,j),throat(i+1,j),throat(i+1,j+1),throat(i,j+1)],col,1.13-.39*sin(j*PI/12))
    }
    function upper(u,l){
      const [x,y,,width]=profile[u]
      return [x,y+bob-.08+.227*sin(l*PI/8),width*cos(l*PI/8)]
    }
    for(let j=0;j<8;j++)face([upper(i,j),upper(i+1,j),upper(i+1,j+1),upper(i,j+1)],j===3?0xffe580:yellow,.86+.22*sin(j*PI/8))
  }
  ball(4.425,4.946+bob,0,.126,.196,.14,0xdf6320)
  for(const a of [-1,1]){
    ball(1.8,5.344+bob,a*.498,.118,.029,.039,wood)
    ball(1.19,5.68+bob,a*.681,.286,.327,.109,0xffc64c)
    ball(1.23,5.69+bob,a*.764,.215,.249,.101,ink)
    ball(1.293,5.791+bob,a*.861,.07,.069,.03,white)
    ball(1.161,5.64+bob,a*.856,.031,.036,.028,0x72f2ff)
    ball(.756,5.318+bob,a*.794,.192,.088,.032,0xf59c83)
    for(let i=0;i<4;i++)beam(.56-i*.16,5.01+bob,.31-i*.11,4.64+bob,a*.447,.12,0xeee3cc)
  }
  // Wind goggles, buckle and braided head strap.
  for(const a of [-1,1]){
    beam(.09,5.86+bob,.87,6.01+bob,a*.622,.14,wood)
    ball(.94,6.124+bob,a*.557,.321,.295,.119,0xc46c29)
    ball(.94,6.124+bob,a*.622,.254,.221,.099,blue)
    ball(1.023,6.203+bob,a*.711,.093,.051,.026,0xb7f8ff)
    ring(.94,6.124+bob,a*.675,.26,.043,gold)
    box(.27,5.783+bob,a*.67,.14,.18,.079,gold)
  }
  beam(.9,6.207+bob,.92,6.282+bob,0,.58,wood)
  for(let i=0;i<3;i++)beam(.4,5.85+bob,.21-i*.22,6.51+bob-i*.17,0,.19,cream)
  cone(.55,4.61+bob,0,.79,.31,.79,red)
  for(let i=0;i<10;i++){
    const u=.47-i*.34
    beam(u,4.79+.16*sin(i*.88-t*5),u-.355,4.79+.16*sin((i+1)*.88-t*5),-.68,.257,i===8?yellow:red)
  }
  // Wing spars and layered primary feathers are animated in depth.
  for(const a of [-1,1]){
    const angle=.13+lift*(.41+.84*sin(t*6.6))
    const feather=(u,i)=>[-.71-u*(.54+i*.061),4.09+bob+u*sin(angle)-i*.105,a*(.64+u*cos(angle))]
    ball(-.73,3.982+bob,a*.736,1.09,.64,.29,0xe4e3ef)
    for(let i=0;i<10;i++){
      const span=.92+lift*(3.04-.208*i)
      for(let j=0;j<5;j++){
        const s0=j*span/5,s1=(j+1)*span/5
        face([feather(s0,i),feather(s1,i),feather(s1,i+1.6),feather(s0,i+1.6)],
          j===4?(i>3?ink:0x5a6081):j===3?0x8f97b8:i%2?0xe3e6fa:0xfffdf4)
      }
    }
  }
  for(const a of [-1,1]){
    for(let j=0;j<3;j++)for(let i=0;i<4-j;i++)
      ball(-.16-.37*i-.18*j,4.25-.26*j+bob,a*(.92+.06*j),.34,.163,.103,(i+j)%2?0xd3d9ee:white)
    for(let i=0;i<3;i++){
      const x=-4.86+(i-1)*.74
      box(x,1.34,a*.79,.073,.67,.05,0x9e66c7)
    }
  }
  // Hitch, copper-bound carriage and the dean.
  const v=.12*sin(t*8.2)*lift
  beam(-1.6,1,-3.69,1.47+v,-.15,.167,gold)
  for(let a of [-1,1]){
    wheel(-4.83,.72+v,a*.76,.702)
    box(-4.86,1.19+v,a*.68,2.51,.94,.13,purple)
    for(let h of [1.19,2.13])box(-4.86,h+v,a*.68,2.72,.123,.16,gold)
    for(let x of [-5.98,-3.74])box(x,1.22+v,a*.69,.104,.89,.16,0xce7030)
    for(let i=0;i<4;i++){
      const aa=i*PI/2
      beam(-4.86,1.69+v,-4.86+.32*cos(aa),1.69+v+.32*sin(aa),a*.79,.133,yellow)
    }
  }

  box(-4.83,1.15+v,0,2.49,.24,1.52,wood)
  for(let x of [-6.01,-3.66])box(x,1.19+v,0,.12,1.06,1.43,wood)
  cone(-4.89,1.71+v,0,.88,1.48,.46,purple,10)
  ball(-4.79,3.46+v,0,.73,.756,.693,0xffbb84)
  ball(-5.09,3.43+v,.07,.63,.77,.71,white)
  cone(-4.62,2.24+v,-.423,.04,1.078,.61,white)
  for(let x of [-4.94,-4.38]){
    ball(x,3.57+v,-.665,.057,.086,.036,ink)
    ring(x,3.56+v,-.721,.219,.044,ink)
  }
  beam(-4.75,3.54+v,-4.59,3.54+v,-.74,.045,ink)
  ball(-4.61,3.37+v,-.722,.105,.093,.092,0xf28c64)
  ball(-4.81,3.94+v,0,.994,.12,.986,purple)
  cone(-4.81,3.97+v,0,.71,1.47,.03,purple,12)
  cone(-4.81,4.02+v,0,.736,.19,.61,gold,12)
  ball(-4.81,5.42+v,0,.137,.137,.137,gold)
  for(let j=0;j<7;j++){
    const x=-5.04+.134*j
    ball(x,3.15+v-.09*cos(j*.94),-.643,.141,.211,.114,cream)
    if(j%2===0)box(-4.81+.262*cos(j),4.36+v+.09*j,-.47,.084,.09,.082,gold)
  }
  for(let i=0;i<5;i++){
    box(-5.95+i*.54,1.42+v,-.81,.075,.074,.08,gold)
    box(-5.95+i*.54,1.96+v,-.81,.075,.074,.08,gold)
  }
  const hand=-3.76+.22*sin(t*5)
  beam(-4.56,2.62+v,hand,3.02+v,-.51,.34,purple)
  ball(hand,3.02+v,-.51,.152,.173,.16,0xffbe86)
  beam(hand,3+v,hand+.28,3.98+v,-.52,.083,wood)
  ball(hand+.28,3.98+v,-.52,.19,.19,.195,blue)
}

// A tabletop version of the same bicycle that takes off from the spire.
export function miniatureRide({box,cone,face,beam},height,k){
  const pt=([x,y,z])=>[(x+.829)*k,height+y*k,z*k]
  makeRide({t:.466,lift:0},{
    box:(x,y,z,w,h,d,c)=>box(...pt([x,y,z]),w*k,h*k,d*k,c),
    cone:(x,y,z,r,h,s,c,n)=>cone(...pt([x,y,z]),r*k,h*k,s*k,c,n),
    face:(p,c,b)=>face(p.map(pt),c,b),
    beam:(x,y,u,v,z,w,c)=>beam((x+.829)*k,height+y*k,(u+.829)*k,height+v*k,z*k,w*k,c)
  })
}
