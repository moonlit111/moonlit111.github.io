export function stairs(scene){
  const {box,cone,light,oak,edge,brass,move,pupil,red,shadow,ledge,gilt,sides}=scene
  const {cos}=Math
  for(let a of sides){
    const x=10.043*a
    move(x,8.64,10.696,()=>{
      for(let i=0;i<30;i++){
        const y=(i+1)*.288,z=1.097+i*.32
        box(x,y-.452,z,4.293,.423,.383,shadow,1)
        box(x,y-.13,z,4.39,.139,.359,ledge)
        box(x,y+.011,z,2.62,.038,.333,red)
        box(x,y-.251,z-.19,2.62,.295,.042,red)
        for(let s of sides){
          box(x+s*1.213,y+.057,z,.063,.016,.337,gilt)
          const u=x+s*2.074
          box(u,y-.27,z,.143,1.355,.119,edge)
          box(u,y+.429,z,.171,.111,.154,brass)
          box(u,y+1.014,z,.144,.153,.361,oak)
          box(u,y+1.143,z,.145,.048,.363,gilt)
          if(i%5===0||i===29){
            box(u,y,z,.25,1.28,.265,edge)
            cone(u,y+1.262,z,.229,.383,.012,gilt,4)
          }
        }
      }
    },t=>{
      const u=Math.min(1,Math.max(0,.5-.899*cos(t*.456)))
      return [0,0,0,a*.249*u*u*(3-2*u)]
    })
    pupil(a*9.042,11.886,-a*.519,a>0?3:8,a>0?0x345791:0x93235c,0,8.645)
    light(a*10.46,5.262,4.77,6.58,0xffb75c,1.149)
    light(a*8.682,10.446,10.37,5.473,0xff9837,1.14)
  }
}

export function clocktower(scene){
  const {box,cone,beam,light,interactive,oak,gold,brass,cylinder,move,ring,star,
    moon,cog,hands,dusk,ink,gilt,pale,sides,tau}=scene
  const {sin,cos,PI}=Math
  const h=9.263,z=4.34
  for(let a of sides){
    for(let j=0;j<3;j++){
      let x=a*(3.082+j*.286),y=1.733+j*.742
      cylinder(x,y,4.087,.044,11-y,brass,8)
      cylinder(x,y-.851,4.087,.158,.94,j%2?oak:brass)
      for(let d of [0,.84])cylinder(x,y-.846+d,4.087,.168,.089,gold)
    }
    light(a*2.728,9.356,2.074,6.344,0xffad46,.847)
    interactive(a<0?2:3,()=>{
      const x=3.21*a
      cog(x,5.514,z-.205,1.031,18,brass)
      cog(x,12.617,z-.187,.807,12,gilt)
      ring(x,3.544,z-.48,.776,.776,dusk)
      ring(x,3.544,z-.501,.781,.057,gilt)
      if(a<0)star(x,3.544,z-.512,.552,pale,false,2,9)
      else moon(x,3.544,z-.531,.495)
    })
  }
  interactive(4,()=>star(0,13.594,z,.414))
  interactive(1,()=>{
    ring(0,h,z+.12,3.921,3.921,ink)
    cog(0,h,z,3.751,48,brass)
    ring(0,h,z-.072,3.39,3.39,0x131b46)
    for(let r of [3.289,2.646,2.535])ring(0,h,z-.124,r,.065,gilt,false,2)
    for(let i=0;i<60;i++){
      const a=i*tau/60,pt=r=>[r*sin(a),h+r*cos(a)]
      if(i%5===0)star(...pt(2.928),z-.19,i%15?.146:.236)
      else beam(...pt(2.941),...pt(3.155),z-.177,.045,gilt)
    }
    cog(-.614,h+.731,z-.214,1.159,24,brass,-.17)
    cog(.978,h-.137,z-.241,.704,12,gold,.34)
    cog(-.548,h-1.283,z-.215,.829,18,brass,.228)
    hands(0,h,z-.327,3.121)
    ring(0,h,z-.462,.399,.399,ink)
    star(0,h,z-.473,.396)
    move(0,6,4.344,()=>{
      box(0,1.892,4.345,.191,4.147,.143,brass)
      ring(0,1.784,4.308,1.209,1.209,brass)
      ring(0,1.784,4.233,1.107,1.107,dusk)
      ring(0,1.784,4.154,1.028,.039,gold)
      moon(0,1.784,4.141,.74)
    },t=>[0,0,0,0,0,.372*sin(PI*t)])
  })
}

export function observatory(scene){
  const {cone,light,interactive,brass,cylinder,table,lamp,move,ring,star,reading,wall,beam,moon,rand,
    pupil,specks,telescope,navy,jade,deep,shadow,ink,gilt,pale,glow}=scene
  const {sin,cos,PI}=Math
  // A chart engraved into the back of the balcony behind the working orrery.
  wall(0,.64,2.94,23.91,9.74,0x151a4a)
  for(let j=0;j<180;j++){
    const x=rand()*23.47-11.734,y=rand()*9.066+.89
    star(x,y,2.921,j%11?.038:.117,j%4?pale:0x67a2ff)
  }
  for(let s of [-1,1]){
    const pts=[[1.907,7.13],[3.227,8.674],[4.831,7.66],[6.372,7.972],[7.37,5.564],[8.394,6.191],[9.944,4.313]]
    for(let i=0;i<pts.length;i++){
      const [u,v]=pts[i]
      if(i)beam(s*pts[i-1][0],pts[i-1][1],s*u,v,2.892,.024,0x569ce9)
      star(s*u,v,2.866,i%3?.107:.242)
    }
    for(let x of [3.503,10.94])wall(s*x,.764,2.848,.059,9.6,brass)
    ring(s*7.366,5.562,2.84,3.572,.065,brass)
    ring(s*7.366,5.562,2.839,3.417,.023,gilt)
    if(s<0)moon(-7.51,4.491,2.763,1.065)
    else star(7.51,4.491,2.763,1.082,gilt,false,2,10)
  }
  ring(0,5.343,2.809,4.507,.047,gilt)
  for(let R of [5.07,4.949,4.56,4.359,2.662])ring(0,.026,0,R,.044,gilt,true,0,72)
  for(let j=0;j<24;j++){
    const x=sin(j*PI/12),z=cos(j*PI/12)
    star(x*4.775,.041,z*4.775,j%3?.152:.411,pale,true,0)
  }
  star(0,.044,0,4.417,brass,true,0,12)
  star(0,.047,0,3.816,deep,true,0,12)
  interactive(1,()=>{
    cylinder(0,.059,.948,1.654,.256,shadow,24)
    cylinder(0,.31,.948,1.401,.132,brass,24)
    cone(0,.438,.948,.971,1.836,.412,navy,16)
    cone(0,2.264,.948,.427,.51,1.06,gilt,20)
    cylinder(0,2.752,.948,1.182,.175,ink,20)
    const y=5.891,z=.946
    for(let j=0;j<3;j++)move(0,y,z,()=>{
      ring(0,y,z,3.096-j*.163,.089,j===1?gilt:brass)
      for(let i=0;i<12;i++)star(2.966*cos(i*PI/6),y+2.966*sin(i*PI/6),z-.021,.094)
    },t=>[0,0,0,t*(j-1)*.224+j,.426*j,.211*j])
    for(let i=0;i<12;i++){
      const pt=k=>k*PI/12
      cone(0,y-1.02*cos(pt(i)),z,1.02*sin(pt(i)),1.02*(cos(pt(i))-cos(pt(i+1))),1.02*sin(pt(i+1)),i<6?glow:pale,24,2)
    }
    light(0,y,z,7.63,0xffb34c,1.984)
    for(let i=0;i<4;i++)move(0,y,z,()=>{
      const x=1.656+i*.653,s=.192+i*.05,c=[0x3b9efb,0xd7574f,jade,0xb15fb9][i]
      cone(x,y-s,z,0,s,s,c,12)
      cone(x,y,z,s,s,0,c,12)
      ring(x,y,z,s*1.551,.049,gilt,true)
    },t=>[0,0,0,t*(.246+i*.102)+i*1.879,.32*i,.208*i])
  })
  interactive(2,()=>telescope(4.095,-2.654,.737))
  interactive(3,()=>{
    table(-3.439,-2.605,3.71,1.827,1.37)
    reading(-3.568,1.444,-2.704,.07,1.32)
    lamp(-4.591,1.433,-2.51)
  })
  interactive(4,()=>telescope(-4.692,2.488,2.588))
  pupil(-2.71,-.982,.116,0,0x5a3b9a,0)
  pupil(2.74,-3.55,1.981,6,0x136986,0)
  light(3.521,3.556,-3.412,5.25,0x779dff,1.4)
  specks(10,10,8,123)
}
