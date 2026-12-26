// Seasonal installations sit on the model, not on the screen. Their
// silhouettes and shadows are visible both from the street and from above.
export function installSeason(s,{box,cone,local,rand,pick,face}){
  const {PI,cos,sin}=Math
  function orb(x,y,z,r,color,n=9){
    for(let i=0;i<6;i++)cone(x,y-r*cos(PI*i/6),z,r*sin(PI*i/6),r*(cos(PI*i/6)-cos(PI*(i+1)/6)),r*sin(PI*(i+1)/6),color,n)
  }
  function pumpkin(x,z,r,base=0){
    for(let i=0;i<7;i++){
      const a=i*PI*2/7
      cone(x+cos(a)*r*.52,base,z+sin(a)*r*.52,.24*r,.68*r,.54*r,i%2?0xf7750b:0xec4e0c,6)
      cone(x+cos(a)*r*.52,base+.68*r,z+sin(a)*r*.52,.54*r,.61*r,.16*r,i%2?0xfa8616:0xff9f14,6)
    }
    box(x,base+r*.84,z,.19*r,.78*r,.19*r,0x598134)
    box(x+r*.27,base+r*1.45,z,r*.55,.11*r,.28*r,0x83a635)
  }
  function flower(x,y,z,r,col){
    box(x,y,z,.086,r,.084,0x378b58)
    box(x-.13*r,y+.36*r,z,.35*r,.17*r,.12*r,0x83c643)
    for(let j=0;j<5;j++){
      const a=j*2*PI/5
      box(x+cos(a)*r*.2,y+r+sin(a)*r*.19,z,.22*r,.22*r,.21*r,col)
    }
    box(x,y+r,z-.08,.21*r,.2*r,.2*r,0xffcf3c)
  }
  function snowman(x,z,r){
    orb(x,.8*r,z,r,0xc0e1ff,12)
    orb(x,2.1*r,z,r*.68,0xf6f6ff,10)
    cone(x,1.43*r,z,r*.82,.28*r,r*.77,0xce1f39)
    box(x+.27*r,.98*r,z-.85*r,.3*r,.7*r,.12*r,0xd02241)
    box(x,2.59*r,z,1.73*r,.18*r,1.65*r,0x1e2245)
    box(x,2.77*r,z,1.06*r,.79*r,1.11*r,0x242548)
    box(x,2.8*r,z,1.09*r,.22*r,1.14*r,0xb02a4a)
    for(let e of [-1,1])box(x+e*.26*r,2.18*r,z-.65*r,.14*r,.17*r,.14*r,0x17223f)
    box(x,2.01*r,z-.82*r,.23*r,.2*r,.64*r,0xf27a18)
  }
  function parasol(x,z,r){
    box(x,0,z,.13,3.8,.13,0x703740)
    for(let i=0;i<12;i++){
      const a=i*PI/6,b=a+PI/6
      const pt=t=>[x+cos(t)*r,3.25,z+sin(t)*r]
      const c=i%2?0x24adad:0xffe6a1
      face([[x,4.32,z],pt(a),pt(b)],c)
      face([pt(a),pt(b),[x+cos((a+b)/2)*r,2.91,z+sin((a+b)/2)*r]],c,.86)
    }
    cone(x,4.3,z,.18,.38,0,0xffdb71)
    cone(x,1.13,z,1.17,.16,1.17,0x884739)
    cone(x,1.29,z,1.17,.05,0,0xd38c4b)
    for(const a of [-1,1])box(x+a*1.26,.1,z,.65,.67,.67,0x674035)
  }
  for(const a of [-1,1]){
    for(const [x,z,r] of [[5.315,5.85,.69],[5.215,14.61,.64],[4.13,7.943,.63],[24.9,6.65,1.05],[29.6,20.689,.85],[35.423,34.49,.95]]){
      if(s===0){
        box(a*x,.035,z,1.62,.47,1.03,0x8a4432)
        for(let i=0;i<10;i++)flower(a*x+1.52*(rand()-.5),.51,z+.93*(rand()-.5),r*(.8+rand()),pick([0xff72b2,0xffcfda,0xe44974,0xfff690]))
      }else if(s===1){
        if(z!==14.61 && z!==5.85)parasol(a*x,z,r*1.95)
      }else if(s===2){
        pumpkin(a*x,z,r)
        pumpkin(a*x+a*r,z-.73*r,r*.58)
        pumpkin(a*x-.2*r,z-r,r*.47)
      }else snowman(a*x,z,r)
    }
    if(s===0){
      local(a*19,14,PI/2,()=>{
        for(const e of [-1,1])box(e*1.84,0,0,.23,4,.28,0x598046)
        for(let j=0;j<21;j++){
          const t=j*PI/20
          box(1.84*cos(t),3.7+1.86*sin(t),0,.46,.54,.69,pick([0xffadaf,0xeb568d,0xc95689,0xffcece]))
        }
      })
    }else if(s===1){
      for(let j=0;j<24;j++){
        let x=19*a+(rand()-.5)*3.9,z=6+rand()*29
        const r=.31+rand()*.41
        // Keep the bridges and the oval swept by the paper boats clear.
        if(z>11.35 && z<31.65){
          if(z>19.21 && z<23.84)x=19*a+(x-19*a)*.086
          else z=j%2?5.96+z%5.29:31.72+z%3.76
        }
        cone(x,.16,z,r,.07,.02,0x589538,9)
        if(j%3===0)for(let k=0;k<6;k++)cone(x+.22*cos(k*PI/3),.2,z+.22*sin(k*PI/3),.17,.46,.06,0xff8ac8,6)
      }
    }else if(s===2){
      for(let j=0;j<4;j++){
        const u=a*(29+j%2*1.79),v=6.9+Math.floor(j/2)*1.61
        box(u,.05,v,1.73,1.27,1.51,0xd88c2e)
        for(const k of [-1,1])box(u+.47*k,.04,v,.094,1.34,1.54,0x77402c)
        pumpkin(u,v,j%2?.537:.663,1.317)
      }
    }else{
      for(let j=0;j<26;j++){
        const x=16.54+j*.2,z=27-30*Math.sqrt(1-x*x/1764)-.98
        const h=1+rand()*5.4
        cone(a*x,-h,z,.015,h+.18,.29,0xb0f2ff,6)
      }
      for(const [x,z] of [[3.17,-.47],[5.43,-.81],[36.47,19.5],[23.88,36.64],[20,53.43]]){
        const t=x===20?1+rand()*.68:.68+rand()*.315
        box(a*x,0,z,.43,t*3,.43,0x613144)
        for(let j=0;j<3;j++){
          const r=t*(1.64-j*.29)
          cone(a*x,t*(1+j*1.1),z,r,t*2.56,0,0x225b64)
          cone(a*x,t*(1.43+j*1.1),z,r*.92,t*2.34,0,0xe1ecff)
        }
      }
    }
  }
}
