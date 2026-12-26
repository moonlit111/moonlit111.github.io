// Ice is solid geometry. The cracks and trapped bubbles lie just beneath
// the snow rims, entirely in world coordinates so they survive close orbits.
export function frozenCanal(x,{box,cone,face}){
  const {cos,sin,PI}=Math
  let seed=x<0?7241:1982
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  const ice=0x77cdef,slush=0xd4edff
  box(x,-.11,21,5,.27,31,ice,36)
  for(let i=0;i<23;i++){
    const u=x+(i-11)*.22,z=27-30*Math.sqrt(1-u*u/1764)-.49
    const length=4.3+6.3*rnd()+1.8*cos(i*1.3),r=.24+rnd()*.13
    box(u,-.14,(z+6)/2,.24,.3,6-z+.18,ice,36)
    // Faceted columns narrow into uneven spikes instead of drops of water.
    cone(u,-length,z,.014,length*.48,r*.86,0x7ecaff,7,37)
    cone(u,-length*.52,z,r*.86,length*.52+.24,r,0xb6ecff,7,37)
    cone(u,.22,z,r,.12+rnd()*.26,.056,slush,7,38)
    const tip=.68+2.5*rnd()
    cone(u-.08,-tip,z-.31,.008,tip+.27,r*.49,0xc7f6ff,5,37)
    if(i%4===1)cone(u,-.12,z+.57,.73,.42,.3,slush,9,38)
  }
  function crack(u,v,angle,len,width){
    const a=u+len*cos(angle),b=v+len*sin(angle)
    if(Math.abs(a-x)>2.46 || b<4 || b>36.4)return
    const dx=width*sin(angle),dz=-width*cos(angle)
    face([[u-dx,.169,v-dz],[u+dx,.169,v+dz],[a+dx*.55,.169,b+dz*.55],[a-dx*.55,.169,b-dz*.55]],0xd5fcff,1,38)
    if(len>.22){
      if(rnd()<.46)crack(a,b,angle+(rnd()>.5?.93:-.93),len*.53,width*.6)
      crack(a,b,angle+rnd()-.5,len*.71,width*.72)
    }
  }
  for(let j=0;j<18;j++){
    const u=x+4.3*(rnd()-.5),v=5+rnd()*29
    for(let k=0;k<3;k++)crack(u,v,k*2*PI/3+rnd(),.45+.55*rnd(),.031)
    for(let k=0;k<4;k++)cone(u+rnd()-.5,.166,v+rnd()-.5,.025+.055*rnd(),.01,0,0xbdeaff,6,38)
  }
  for(const side of [-1,1])for(let j=0;j<38;j++){
    const v=5+j*.8
    if(Math.abs(v-14)<2||Math.abs(v-29)<2)continue
    const r=.26+.31*rnd()
    const h=.14+rnd()*.24
    if(side*x<0&&v>32)continue // the inner bank ends at the turret
    cone(x+side*2.38,.16,v,r,h,r*.38,slush,8,38)
    cone(x+side*2.38,.16+h,v,r*.38,.04,0,slush,8,38)
  }
}

export function frozenJet({cone,box}){
  // A glassy arc with hanging drips, ending in a mound in the frozen basin.
  for(let i=0;i<=16;i++){
    const t=i/16,y=1.89+1.76*t-2.85*t*t,z=-1.02-1.42*t
    box(0,y,z,.148,.25,.176,0xc4ecff,37)
    if(i%3===1){
      const depth=.29+.47*Math.sin(t*3.14)
      cone(.036,y-depth,z,.006,depth+.09,.095,0x9fdfff,6,37)
    }
  }
  cone(0,.74,-2.47,.46,.33,.12,0xc5eeff,9,38)
  for(const side of [-1,1])cone(side*.24,.78,-2.37,.12,.46,.02,0xa3d8ff,5,37)
}
