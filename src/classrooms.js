import {pennant,writingSet} from './interiors.js'

// The same little reading stand marks the way back to the moving stairs.
function portal({cylinder,cone,reading,light,brass,edge},x,z){
  cylinder(x,.052,z,.69,.189,edge)
  cone(x,.237,z,.46,1.257,.23,brass,8)
  cylinder(x,1.472,z,.783,.173,edge)
  reading(x,1.661,z,-.146,1.016)
  light(x,2.5,z,3.467,0xffc05a,.851)
}

export function classroom(scene){
  const {box,cone,local,beam,light,interactive,oak,edge,gold,paper,brass,books,cylinder,
    plant,table,stool,shelf,g,move,ring,star,candle,rug,banner,tome,reading,
    pupil,specks,jade,gilt,pale,sides,tau}=scene
  const {sin,cos,PI}=Math
  rug(.35,-.389,10.53,8.477,0x1d615c)
  for(const s of sides){
    banner(s*6.756,8.528,4.939,1.416,3.889,jade)
    shelf(6.456*s,0,4.922,2.212,5)
    plant(s*6.34,4.39,4.799,1.121)
  }
  box(0,0,4.241,10.131,.391,2.393,oak,6)
  for(let j=0;j<2;j++)box(0,0,2.704+j*.254,4.41,.189+j*.142,.391,oak)
  box(0,3.018,5.187,10.424,4.831,.32,oak,6)
  box(0,3.123,4.995,10.147,4.611,.137,brass)
  box(0,3.21,4.91,9.978,4.453,.071,0x123e44)
  box(0,3.061,4.76,10.381,.15,.56,oak)
  for(let j=0;j<6;j++)box(-4.318+j*.452,3.218,4.756,.351,.087,.092,j%2?paper:pale)
  for(let j=0;j<3;j++){
    const x=(j-1)*3.174,h=5.78,c=[0xffb15d,0xf79cca,0x76edff][j]
    interactive(j+1,()=>{
      for(let r of [.949,1.191,1.262])ring(x,h,4.841,r,.026,c)
      for(let i=0;i<6+j;i++){
        const pt=k=>[x+cos(tau*k/(6+j))*.935,h+sin(tau*k/(6+j))*.935]
        beam(...pt(i),...pt(i+2),4.811,.028,c)
        star(...pt(i),4.798,.136,c)
      }
      star(x,h,4.811,.366,c,false,2,4+j)
      for(let i=0;i<6;i++){
        const u=x-1.191+i*.422
        beam(u,3.941,u+.169,4.233,4.777,.042,paper)
        beam(u+.169,4.233,u+.323,3.971+i%3*.082,4.777,.042,paper)
      }
      const z=2.396
      cylinder(x,.035,z,.723,.15,edge)
      cone(x,.183,z,.548,1.053,.329,oak,8)
      cylinder(x,1.173,z,.643,.17,gilt)
      move(x,2.185,z,()=>{
        cone(x,1.598,z,.004,.593,.442,c,6,2)
        cone(x,2.191,z,.442,.682,.002,c,6,2)
        ring(x,2.155,z,.623,.045,gold,true)
      },t=>[0,.169*sin(2*t+j),0,t*.933,0,.15*cos(t+j)])
      light(x,2.191,z,3.809,c,1.414)
    })
  }
  move(0,4.061,4.633,()=>{
    beam(0,4.041,.372,3.856,4.677,.082,pale)
  },t=>[3.976*sin(.658*t),.104*cos(t*8)])
  for(let i=0;i<2;i++)for(let s of sides){
    const x=s*3.121,z=-3.57+i*3.123
    table(x,z,4.647,1.53)
    for(let b of sides){
      let u=x+1.141*b
      local(u,z-1.811,0,()=>stool(0,0,1.15,true))
      const a=(s>0?1:0)+2*i+(b>0?4:0)
      if(a!==4&&a!==3)pupil(u,z-1.625,PI-.043*b,[8,3,7,6,8,0,4,7][a],books[a%6],1.118)
      reading(u,1.425,z-.137,.094*s,.764)
      if(b===s)writingSet(g,cylinder,u+.495,1.45,z+.456)
      else tome(u+.211,1.421,z+.421,books[a%6],.729,.18)
    }
    candle(x,1.442,z+.253,.522,1.023)
  }
  pupil(-1.63,3.883,.124,8,0x642b6c,0,.426)
  interactive(6,()=>portal(scene,6.827,-2.865))
  for(let i=0;i<4;i++){
    const x=(i-1.5)*3.227
    move(x,6.028,-1.811,()=>candle(x,6.028,-1.811,.652),t=>[0,.385*sin(t+x)])
  }
  specks(14,8.514,9,114)
}


export function gallery(scene){
  const {box,cone,arch,wall,local,face,beam,rand,light,interactive,oak,edge,paper,
    milk,brass,books,cylinder,g,move,ring,star,moon,candle,rug,post,tome,
    reading,pupil,specks,jade,red,fog,stone,shadow,ink,gilt,pale,sides}=scene
  const {sin,cos}=Math
  rug(0,-1.222,18.616,3.822,0x902440)
  for(let j=0;j<3;j++){
    const x=(j-1)*6.291,c=[0x322a64,0x135a64,0x562746][j]
    interactive(j+1,()=>{
      local(x,4.18,0,()=>{
        for(let i=0;i<5;i++){
          let w=5.528-i*.24
          box(0,2.197+i*.12,-i*.07,w,6.787-.24*i,.153,[ink,brass,oak,gilt,c][i])
        }
        for(let a of sides){
          for(let b of sides)star(a*2.301,5.58+b*2.887,-.396,.222,gilt)
          box(a*1.871,2.871,-.42,.067,5.362,.077,brass)
          beam(a*1.865,7.383,0,8.153,-.425,.073,brass)
          candle(a*2.42,1.643,-1.184,.874,1.14)
        }
        for(let i=0;i<45;i++){
          let u=rand()*3.289-1.637,v=3.11+rand()*4.234
          wall(u,v,-.461,.044,.048,pale,1,2)
        }
        if(j===0){
          // The dean in his violet robes. His glasses move with his head.
          arch(0,2.852,-.48,2.84,2.774,0x6c39a4)
          wall(0,2.985,-.511,.158,1.291,gilt)
          move(x,5.445,3.591,()=>{
            wall(0,4.776,-.521,1.797,1.792,0xffb77e)
            for(let a of sides){
              wall(a*.831,4.837,-.572,.299,1.65,milk)
              ring(a*.393,5.672,-.589,.313,.064,ink)
              wall(a*.378,5.59,-.621,.101,.169,ink)
            }
            face([[-.872,5.198,-.583],[.872,5.198,-.583],[.651,4.465,-.583],[0,3.794,-.583],[-.63,4.453,-.583]],milk)
            wall(0,5.208,-.635,.351,.153,0xe38b66)
            face([[-1.119,6.17,-.566],[1.131,6.17,-.566],[.6,7.231,-.566],[.021,7.705,-.566]],0x8b46bd)
            box(0,6.122,-.578,2.513,.174,.104,0x974bc6)
            wall(0,6.433,-.593,1.769,.166,gilt)
            star(.053,6.991,-.614,.243)
          },t=>[0,.055*sin(t),0,0,0,.048*sin(1.87*t)])
        }else if(j===1){
          for(let i=0;i<8;i++){
            const u=(i%3-1)*1.115,v=6.837-Math.floor(i/3)*1.409
            pennant(g,u,v+.497,-.546,.853,i,books[i%7])
          }
          move(x+1.11,4.144,3.632,()=>moon(1.117,4.113,-.588,.469),t=>[0,.109*sin(2*t)])
        }else{
          for(let i=0;i<4;i++){
            const h=3.627+i*.938
            box(0,h,-.541,3.438,.099,.23,brass)
            move(x,h+.353,3.539,()=>{
              for(let a of sides)for(let k=0;k<3;k++)wall(a*(.35+k*.461),h+.239,-.633,.236,.132+k*.112,paper)
              star(0,h+.476,-.661,.184)
            },t=>[.213*sin(t*1.611+i),.061*cos(t+i)])
          }
        }
        box(0,2.618,-.571,2.148,.264,.056,gilt)
        for(let i=-2;i<=2;i++)wall(i*.33,2.688,-.61,.233,.108,edge)
        light(0,4.589,-2.331,6.679,0xffbb63,1.305)
        box(0,0,-1.056,5.643,.222,1.749,shadow)
        box(0,1.411,-1.056,5.482,.219,1.544,oak)
        for(let a of sides)post(a*2.445,-1.117,1.376,oak,.31)
        if(j===0)writingSet(g,cylinder,0,1.641,-1.203)
        if(j===1)for(let i=0;i<4;i++)tome(-1.482+i,1.649,-1.126,books[i],.786,.12*i)
        if(j===2)reading(0,1.664,-1.137,0,1.217)
      })
    })
  }
  for(let a of sides){
    const x=a*7.826,z=-.373
    cylinder(x,0,z,.879,.27,stone)
    for(let b of sides){
      box(x+b*.276,.26,z,.39,1.328,.449,0x494059)
      box(x+b*.285,.268,z-.12,.446,.31,.763,0x8d809e)
      box(x+b*.644,1.276,z,.301,1.482,.471,0x646583)
      box(x+b*.661,2.531,z,.44,.419,.628,fog)
    }
    cone(x,1.422,z,.556,1.341,.704,0x8c8ba7,8)
    cylinder(x,2.73,z,.519,.946,0x898aa4,8)
    box(x,3.054,z-.497,.847,.241,.112,ink)
    for(let j=-2;j<=2;j++)box(x+.152*j,2.954,z-.537,.064,.418,.067,gilt)
    cone(x,3.638,z,.562,.519,.098,stone,8)
    cone(x,4.111,z,.139,.828,.026,red,6)
    move(x+.822,1.961,z-.378,()=>{
      box(x+.811,.267,z-.422,.091,3.938,.086,oak)
      cone(x+.811,4.119,z-.423,.222,.717,.005,pale,4)
    },t=>[0,0,0,0,0,.087*sin(1.72*t+a)])
  }
  pupil(-2.631,-1.339,2.754,3,0x4c3883,0)
  pupil(3.207,-1.386,-2.572,6,jade,0)
  interactive(4,()=>portal(scene,.26,-1.019))
  specks(17,9,7,98)
}


export function lounge(scene){
  const {box,cone,wall,local,face,light,interactive,oak,edge,paper,milk,brass,books,
    cylinder,plant,table,shelf,cabinet,move,ring,star,candle,rug,banner,tome,reading,
    pupil,specks,fireplace,dusk,jade,red,stone,ink,gilt,pale,sides,tau}=scene
  const {sin,cos,PI}=Math
  rug(.142,-.753,9.19,7.351,red)
  local(0,5.412,0,()=>fireplace(8.631,5.412))
  for(let a of sides){
    shelf(4.45*a,.198,4.958,4.012,8)
    banner(a*4.691,8.129,4.221,1.62,2.892,a>0?jade:red)
    if(a>0)plant(5.367,.019,3.29,1.42)
  }
  function sofa(x,z,a,col){
    local(x,z,a,()=>{
      box(0,.127,0,4.816,.683,1.817,edge,6)
      box(0,.79,0,4.846,.201,1.822,brass)
      box(0,.98,.761,4.726,1.331,.473,col)
      for(let i=-1;i<=1;i++){
        box(i*1.31,.82,-.168,1.279,.275,1.416,col)
        box(i*1.306,1.117,.514,1.268,1.279,.406,col)
        for(let s of sides)box(i*1.31+s*.319,1.781,.291,.091,.084,.101,gilt)
      }
      for(let s of sides){
        box(s*2.153,.978,-.126,.449,.753,1.641,col)
        box(s*2.14,1.731,-.126,.511,.122,1.66,oak)
        box(s*1.411,1.091,.192,.912,.773,.236,s>0?0xcf7540:0xdfab65)
      }
    })
  }
  sofa(-3.247,-1.048,PI/2,0x106364)
  sofa(.163,1.673,0,0x92253c)
  pupil(.294,1.179,-.094,0,0x264388,1.221)
  pupil(-2.713,-1.199,1.503,8,0x934166,1.221)
  interactive(2,()=>{
    table(.106,-1.216,3.567,2.718,1.308)
    box(.135,1.365,-1.189,2.421,.193,2.418,0xbc7138)
    for(let i=-7;i<=7;i++){
      box(.135+i*.151,1.569,-1.189,.015,.015,2.166,ink)
      box(.135,1.569,-1.189+i*.151,2.166,.015,.015,ink)
    }
    let j=0
    for(let [u,v] of [[0,0],[1,1],[0,-1],[1,-1],[0,1],[0,-2],[-1,2],[2,-2],[-2,2],[1,2],[2,3],[-2,-1],[0,3],[1,3]]){
      cylinder(.135+.151*u,1.578,-1.189+.151*v,.073,.063,j++%2?milk:ink)
    }
    candle(-1.312,1.377,-.683,.716,1.235)
    cylinder(1.634,1.376,-1.518,.15,.352,jade)
  })
  interactive(1,()=>{
    const x=4.508,z=-1.846
    cabinet(x,z,3.011,2,3)
    box(x,1.869,z,3.09,.218,1.716,oak)
    cylinder(x-.503,2.097,z,.814,.058,dusk,32)
    for(let r of [.271,.43,.613,.717])ring(x-.503,2.166,z,r,.014,stone,true)
    cylinder(x-.503,2.154,z,.238,.062,red)
    move(x-.503,2.217,z,()=>star(x-.503,2.227,z,.192,pale,true,0),t=>[0,0,0,t*2.146])
    cylinder(x+.728,2.059,z+.463,.141,1.454,brass)
    box(x+.354,2.487,z,.906,.094,.105,gilt)
    cylinder(x-.085,2.205,z,.063,.283,brass)
    // Flared, fluted horn pointing out across the room.
    for(let i=0;i<20;i++)for(let j=0;j<8;j++){
      const p=(k,l)=>{
        let u=l/8,r=.163+1.114*u**2+(k%2)*.077,a=tau*k/20
        return [x+.728-u*.55+r*cos(a),3.37+.974*u+.836*r*sin(a),z+.452-1.388*u+.55*r*sin(a)]
      }
      face([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],j===7?gilt:i%2?0xbc692f:0xf8aa42)
    }
    for(let i=0;i<4;i++)move(x,4.613,z,()=>{
      box(x,4.613,z,.277,.196,.139,gilt,2)
      box(x+.119,4.639,z,.044,.503,.056,pale,2)
      box(x+.218,5.104,z,.217,.073,.059,gilt,2)
    },t=>{
      const u=(t*.316+i*.25)%1
      return [-1.019+sin(u*9)*.402,2.164*u,-1.236,0,0,.23,sin(u*PI)]
    })
    light(x,4.337,z,4.991,0xff9d32,1.14)
  })
  // A curled-up tabby with a breathing ribcage and a twitching tail.
  const x=-1.661,z=-3.734
  cylinder(x,.116,z,1.064,.233,0xad4d31,20)
  move(x,.36,z,()=>{
    cone(x,.349,z,.762,.391,.536,0xe57b37,12)
    cone(x,.738,z,.536,.111,.276,0xffac61,12)
    for(let i=-1;i<=1;i++)box(x+.282*i,.785,z,.124,.082,.454,0x994723)
  },t=>[0,.033*sin(2.88*t)])
  box(x+.432,.449,z-.449,.704,.596,.616,0xf6a555)
  for(let a of sides){
    cone(x+.435+.224*a,1.028,z-.447,.19,.27,0,0xff9543,4)
    wall(x+.43+.164*a,.685,z-.762,.116,.029,ink)
  }
  wall(x+.43,.591,z-.766,.056,.045,red)
  move(x-.54,.385,z,()=>{
    for(let i=0;i<9;i++)box(x-.693+.63*(1-cos(i*.183)),.361,z-.761*sin(i*.183),.218,.186,.204,i%3?0xda7339:paper)
  },t=>[0,0,0,.121*sin(2.659*t)])
  interactive(3,()=>{
    for(let j=0;j<4;j++)tome(2.095,.127+.269*j,-3.754,books[j],1.461,.077*j)
    reading(2.136,1.193,-3.751,-.183,.944)
  })
  interactive(4,()=>portal(scene,-5.37,2.817))
  light(-.826,2.822,-2.827,5.817,0xffa052,1.045)
  specks(11,7,8,74)
}


export function alchemy(scene){
  const {box,cone,wall,beam,rand,pick,light,interactive,oak,paper,brass,books,cylinder,
    plant,table,lamp,cabinet,move,ring,star,rug,post,lancet,tome,pupil,specks,
    dusk,navy,ink,gilt,pale,iron,sides,tau}=scene
  const {sin,cos,PI}=Math
  rug(.41,-1.609,8.321,7.581,0x252655)
  for(let i=0;i<5;i++)ring(0,.122+i*.002,-1.714,3.446-i*.156,.043,i%2?brass:0x29b895,true)
  star(0,.139,-1.716,2.821,gilt,true,0,6)
  star(0,.142,-1.716,2.771,navy,true,0,6)
  const colors=[0xffbb34,0x439dff,0xa96bff,0x91ffff]
  function flask(x,y,z,s,c,shape){
    let r=.391*s
    cylinder(x,y,z,r,.056*s,brass)
    cone(x,y+.053*s,z,r,.455*s,r*(shape?1.23:.671),c,8,2)
    cone(x,y+.51*s,z,r*(shape?1.23:.671),.279*s,r*.386,c,8,2)
    cylinder(x,y+.775*s,z,.15*s,.337*s,0x91bbba)
    cylinder(x,y+1.034*s,z,.199*s,.088*s,brass)
    cylinder(x,y+1.11*s,z,.154*s,.145*s,oak)
    box(x-.186*s,y+.143*s,z-r,.081*s,.238*s,.064*s,pale,2)
    wall(x,y+.143*s,z-r-.036,.253*s,.202*s,paper)
  }
  for(let s of sides){
    let x=4.741*s
    cabinet(x,5.248,5.346,4,3)
    box(x,1.83,5.873,5.355,6.687,.17,dusk)
    for(let i of sides)post(x+i*2.653,5.601,8.687,oak,.329)
    for(let j=0;j<5;j++){
      const h=1.91+j*1.366
      box(x,h,5.432,5.271,.137,.989,oak,6)
      box(x,h+.013,4.956,5.283,.052,.116,brass)
      for(let i=-3;i<=3;i++){
        const u=x+i*.684
        if(rand()>.22)flask(u,h+.152,5.383,.489+rand()*.343,pick([...colors,0x47cf88,0xe54873]),j%2)
        else for(let k=0;k<3;k++)tome(u,h+.155+k*.235,5.388,pick(books),.571,.16*k)
      }
    }
    light(x,4.733,3.721,4.913,s>0?0x8354ef:0x41daa2,1.17)
    plant(6.531*s,.047,3.522,1.386)
    for(let j=0;j<3;j++){
      const u=s*(1.56+j*.522)
      cylinder(u,1.37,4.741,.124,6.79-j*1.137,brass)
      for(let k=0;k<=3;k++)cylinder(u,1.78+k*1.31,4.741,.163,.183,oak)
    }
  }
  lancet(0,2.597,5.964,2.97,5.721,0x116764)
  table(0,2.311,9.748,2.059,1.515)
  for(let j=0;j<4;j++){
    const x=(j-1.5)*2.298,c=colors[j]
    interactive(j+1,()=>{
      cylinder(x,1.579,2.123,.851,.195,iron)
      cylinder(x,1.758,2.123,.751,.085,gilt)
      flask(x,1.848,2.123,1.442,c,j%2)
      light(x,2.472,1.43,3.867,c,1.372)
    })
  }
  interactive(5,()=>{
    const z=-1.721
    for(let i=0;i<9;i++){
      let a=i*tau/9
      cone(1.167*sin(a),.176,z+1.166*cos(a),.316,.857,.019,0xff7626,6,2)
    }
    for(let a of sides){
      box(a*1.024,.118,z,.393,1.206,.427,ink)
      ring(a*1.594,2.128,z,.534,.134,brass)
    }
    for(let [y,r,h,b,c] of [[.626,.92,.55,1.522,ink],[1.174,1.52,.814,1.696,0x413056],[1.986,1.699,.526,1.333,dusk],[2.512,1.473,.21,1.478,brass]]){
      cone(0,y,z,r,h,b,c,20)
    }
    cylinder(0,2.602,z,1.355,.124,0x3aff94,20,2)
    for(let i=0;i<22;i++){
      let x=(rand()-.5)*1.736,u=z+rand()*1.33-.614
      move(x,2.728,u,()=>{
        cone(x,2.692,u,0,.101,.129,0x6affa2,7,2)
        cone(x,2.793,u,.132,.123,0,0xd0ffd4,7,2)
      },t=>{
        const p=(t*(.216+.026*(i%9))+i*.619)%1
        return [.162*sin(6*p+i),p*3.507,.19*cos(7*p+i),0,0,0,1.248*sin(p*PI)]
      })
    }
    move(0,2.762,z,()=>beam(.716,2.592,1.254,4.527,z,.139,oak),t=>[0,0,0,t*1.699])
    light(0,3.214,z,6.123,0x3eff86,1.528)
    light(0,.813,z,4.548,0xff6632,1.315)
  })
  pupil(-2.898,-1.474,1.236,0,0x285455,0)
  pupil(2.753,-1.196,-1.021,3,0x81255b,0)
  for(let s of sides){
    let x=s*5.784
    cabinet(x,-3.494,2.744,2,2)
    for(let j=-1;j<=1;j++)flask(x+.759*j,1.315,-3.413,.762+.32*rand(),colors[j+(s<0?1:2)],j!==0)
    lamp(x,1.329,-2.954)
  }
  specks(14,8,10,112)
}
