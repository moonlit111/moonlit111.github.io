import {piece} from './keyboard.js'
import {orrery,writingSet} from './interiors.js'
import {cutaway} from './castleMap.js'
import {miniatureRide} from './pelican.js'
import {grandPiano} from './grand.js'

export function hall(scene){
  const {box,cone,arch,local,face,beam,rand,pick,interactive,oak,edge,gold,milk,
    brass,cylinder,table,lamp,light,move,ring,star,moon,candle,rug,post,
    lancet,banner,rail,reading,pupil,specks,navy,jade,deep,red,stone,shadow,
    ledge,ink,gilt,pale,glow,iron,sides}=scene
  const {sin,cos,PI}=Math
  // The entire footprint is one continuous slab, with an inlaid processional
  // path. Only the perimeter has walls. Keep the sight line to the clock clear.
  for(const [y,w,h,c] of [[-1.06,52.4,.48,ink],[-.6,52.66,.13,brass],[-.47,52.83,.35,shadow],[-.12,52.61,.13,iron]]){
    box(0,y,0,w,h,w-18,c)
  }
  for(let row=0;row<34;row++){
    for(let i=0;i<52;i++){
      const x=i-26,z=row-17
      const col=pick((i+row)%2?[0x958198,0x918299,0x907d93]:[0x836f89,0x826e86,0x7b6b86])
      face([[x,.015,z],[x+.987,.015,z],[x+.987,.015,z+.987],[x,.015,z+.987]],col,1.32,1)
    }
  }
  rug(0,0,5.4,33.84,0x961d3b)
  for(let a of sides){
    for(let u of [4.12,4.33,10.28,10.47,14.28,14.48,25.74,26.12]){
      box(a*u,.019,0,.077,.012,34.16,u%1>.4?brass:ink)
    }
    for(let u of [16.48,16.68,17.1])box(0,.034,u*a,52.25,.011,.069,brass)
    for(let j=-7;j<=7;j++){
      star(a*12.36,.039,j*2,Math.abs(j)%2?.22:.35,brass,true,0)
      if(j%2===0)ring(a*12.36,.035,j*2,.64,.046,shadow,true,0,8)
    }
  }
  for(let z of [-12.05,7.16]){
    for(const [r,d,h,c] of [[3.86,3.86,.122,ink],[3.74,.12,.139,gilt],[3.48,.052,.141,brass],[3.16,3.16,.15,deep],[3.08,.06,.162,gilt],[2.27,.06,.164,gilt]]){
      ring(0,h,z,r,d,c,true,0,64)
    }
    for(let j=0;j<32;j++){
      let a=j*PI/16
      star(2.688*cos(a),.18,z+2.688*sin(a),j%4?.099:.264,j%4?brass:pale,true,0)
    }
    if(z<0)moon(0,.181,z,1.61,true,0)
    else star(0,.181,z,2.19,gilt,true,0,8)
  }

  // Stepped gables behind the rose clock and a deep, splayed portal.
  box(0,0,17.1,52.36,24.64,.94,0x625577,1)
  box(0,0,16.58,13.63,27.11,.93,0x42385a,1)
  for(const a of sides){
    for(let [x,X,y,Y] of [[0,6.91,31.93,26.92],[6.9,26,27.01,24.22]]){
      const z=x?16.55:16.08
      face([[a*x,24,z],[a*X,24,z],[a*X,Y,z],[a*x,y,z]],x?0x594865:0x463664)
      for(const [dy,d,c] of [[0,.53,shadow],[.24,.27,ledge],[.43,.115,gilt]]){
        beam(a*x,y+dy,a*X,Y+dy,z-.61-dy,d,c)
      }
    }
    for(let j=0;j<3;j++){
      const x=a*(10.01+6.34*j)
      lancet(x,15.51,16.617,4.45,9.828-.49*j,[0x3d61c0,0x6844be,0x254aaa][j])
      for(let y of [8.94,14.75,15.04])box(x,y,16.436,6.49,.168,.556,y===15.04?brass:shadow)
    }
    for(const x of [6.84,13.19,19.53,25.91]){
      const H=28.41-.147*x
      post(a*x,15.998,H,stone,.94)
      cone(a*x,H,15.998,.642,1.82,.04,navy,6)
      cone(a*x,H+1.793,15.998,.118,.39,0,gilt,6,2)
      banner(a*x,H-1.19,15.149,x<10?2.71:2.02,x<10?9.9:7.19,x===19.53?0x164d65:red,x!==13.19)
    }
    box(a*5.97,0,15.72,.56,3.22,.878,stone,1)
    for(let j=0;j<4;j++)box(a*5.972,.908+j*.737,15.609,.72,.106,1.03,gilt)
    // Wainscoting sits in front of the structural piers on the two balconies.
    box(a*18.54,8.592,15.937,13.633,6.178,1.284,edge,6)
    for(let k of [8.733,9.026,14.472,14.722]){
      box(a*18.54,k,15.26,13.742,.151,.269,k===9.026||k===14.722?brass:oak)
    }
    for(let j=0;j<3;j++)candle(a*(3.18+.41*j),.016,13.87,.794+.39*j,j===2?1.2:0)
    light(a*4.14,3.226,13.43,6.6,0xff8b42,1.11)
  }
  for(let [i,c] of [ink,ledge,brass,ink,stone,gilt,0x36317e].entries()){
    interactive(5,()=>arch(0,.101,16.054-i*.097,9.86-i*.535,11.17-i*.418,c,i===6?42:0))
  }
  for(const a of sides)post(a*4.865,15.281,5.073,stone,.741)
  for(let i=0;i<3;i++)ring(0,29.32,15.861,1.317-i*.172,.051,brass)
  moon(0,29.32,15.765,.807)

  // A succession of transverse ribs springs from the exterior buttresses.
  // Their open centres expose the full height of the nave in the cutaway.
  interactive(cutaway,()=>{for(const a of sides){
    local(a*26,0,-a*PI/2,()=>{
      for(let j=0;j<4;j++){
        const x=-12.75+j*8.5,H=21.36+2.46*a*-x/17
        box(x,0,.372,8.52,H,.76,0x625675,1)
        lancet(x,9.727,-.019,5.85,H-10.86,j%2?0x5638ac:0x2c59ad)
        for(let y of [8.857,9.16,H-.3,H])box(x,y,0,8.611,.225,1.01,y===H||y===9.16?brass:shadow)
      }
    })
    for(let j=0;j<4;j++){
      const z=-16.63+j*8.31,H=19.42+j*1.294
      post(a*25.75,z,H+.24,stone,.834)
      const points=[[25.57,H-5.24],[24.67,H-1.42],[22.97,H+1.23],[20.53,H+3.39],[16.91,H+5.39],[13.46,H+6.73]]
      for(let i=1;i<points.length;i++){
        const [x,y]=points[i-1],[u,v]=points[i]
        for(const [dy,w,c] of [[0,.799,shadow],[.13,.381,stone],[-.257,.084,gilt],[.386,.101,brass]]){
          beam(a*x,y+dy,a*u,v+dy,z-.284-dy*.023,w,c)
        }
        for(const d of [-.305,.305])face([[a*x,y+d,z-.279],[a*x,y+d,z+.33],[a*u,v+d,z+.33],[a*u,v+d,z-.279]],d>0?ledge:iron)
      }
      const y=H+6.527
      box(a*13.51,y,z,.62,.676,.677,brass)
      cone(a*13.51,y-.459,z,.037,.492,.357,gilt,6)
      if(j<3){
        // The ridge battens leave the side galleries visible from the front.
        const pt=(u,d,l=0)=>[a*(13.51+u),y+.35+d*1.294-u*.412+l,z+d*8.31]
        face([pt(0,0),pt(.808,0),pt(.808,1),pt(0,1)],navy)
        face([pt(0,0,-.527),pt(0,0),pt(0,1),pt(0,1,-.527)],edge)
        for(const u of [0,.717])face([pt(u,0,.048),pt(u+.099,0,.048),pt(u+.099,1,.048),pt(u,1,.048)],gilt)
      }else{
        // The last transverse rib makes a complete pointed arch.
        const upper=[[13.46,H+6.73],[9.07,31.657],[4.173,34.163],[0,36.852]]
        for(let i=1;i<upper.length;i++){
          const [x,u]=upper[i-1],[v,f]=upper[i]
          face([[a*x,u,z-.25],[a*v,f,z-.25],[a*v,f,z+.41],[a*x,u,z+.41]],ledge)
          for(const [dy,w,c] of [[0,.623,shadow],[.126,.273,stone],[-.234,.077,gilt],[.291,.118,brass]]){
            beam(a*x,u+dy,a*v,f+dy,z-.288-dy*.037,w,c)
          }
        }
      }
      if(j===1){
        const x=a*13.51,h=y-9.46
        cylinder(x,h,z,.056,9.514,brass,6)
        for(let v of [h-.29,h,h+1.46,h+2.612])cone(x,v,z,.341,.394,.047,gilt,8)
        cone(x,h-1.396,z,.037,1.111,.366,gilt,8)
        for(let [r,v] of [[2.058,h],[1.077,h+1.471]]){
          for(let k=0;k<12;k++){
            const pt=(i,d,dy)=>[x+cos(i*PI/6)*d,v+dy,z+sin(i*PI/6)*d]
            face([pt(k,r,0),pt(k+1,r,0),pt(k+1,r,.218),pt(k,r,.218)],k%2?gilt:brass)
            if(k%2===0){
              const [u,,w]=pt(k,r,0)
              candle(u,v+.212,w,.695,0)
              cone(u,v-.581,w,.014,.576,.159,glow,6,2)
              local(x,z,k*PI/6,()=>beam(0,v+1.891,r,v+.131,0,.079,gilt))
            }
          }
        }
        light(x,h+1.026,z,6.993,0xffb447,1.733)
      }
    }
  }})

  // Both wings terminate in the same continuous landing. The stairs pivot
  // about its front edge and never cross either the stage or the feast.
  for(let a of sides){
    const x=a*16.02
    box(x,7.949,13.67,19.94,.524,6.037,shadow,1)
    box(x,8.417,13.67,20.072,.219,6.224,ledge,1)
    for(let h of [8.075,8.473])box(x,h,10.484,20.09,.103,.213,brass)
    rail(a*19.26,8.647,10.632,13.137)
    rail(a*6.775,8.647,10.632,1.343)
    local(a*6.149,13.339,PI/2,()=>rail(0,8.649,0,5.588))
    for(const u of [6.64,13.13,19.5,25.6]){
      post(a*u,11.32,7.974,stone,.571)
      for(const s of sides){
        if((u<7&&s<0)||(u>25&&s>0))continue
        beam(a*u,5.377,a*(u+s*.836),6.966,11.189,.454,shadow)
        beam(a*(u+s*.836),6.966,a*(u+s*3.166),8.158,11.189,.454,shadow)
      }
    }
    for(const u of [10.11,16.366,22.65]){
      const door=a>0&&u===10.11
      const x=a*u
      if(!door){
        // A shallow niche with a hanging above a stone seat, never a door.
        arch(x,.571,16.57,4.93,6.419,ink)
        arch(x,.663,16.476,4.561,6.134,ledge)
        arch(x,.782,16.405,4.31,5.893,0x342540)
        banner(x,5.329,16.03,2.457,2.947,u>20?navy:a>0?red:jade,a===1)
        box(x,.018,15.75,4.36,.613,1.36,shadow,1)
        box(x,.643,15.75,4.576,.204,1.476,ledge)
        for(const s of sides)candle(x+1.749*s,.86,15.669,.861,0)
        continue
      }
      interactive(3,()=>{
        arch(x,0,16.57,4.93,7.194,ink)
        arch(x,.04,16.476,4.561,6.916,brass)
        arch(x,.04,16.405,4.34,6.71,red)
        for(let b of sides){
          box(x+b*1.89,0,16.214,.12,4.214,.115,edge)
          box(x+b*.282,1.665,16.122,.171,.42,.258,gilt)
        }
        moon(x,4.57,16.298,.914)
      })
    }

    const u=a*8.224
    local(u,-7.12,PI/2,()=>{
      table(0,0,15.04,2.246,1.35)
      for(let s of sides)table(0,s*1.933,14.74,.763,.806)
      for(let x of [-4.26,0,4.26])for(let [z,h,d] of [[0,1.13,1.648],[-1.933,.59,.56],[1.933,.59,.56]]){
        box(x,.016,z,.185,h,d,edge,6)
        box(x,.114,z,.241,.077,d+.064,brass)
        box(x,h-.16,z,.313,.165,d+.086,oak)
      }
    })
    for(let j=0;j<5;j++){
      const z=-12.94+j*2.913
      if(j%3)candle(u,1.418,z,.814,0)
      else lamp(u,1.418,z)
      for(let b of sides){
        const x=u+b*.652
        if(j%3===1)reading(x,1.435,z,-b*1.57,.781)
        else{
          cylinder(x,1.428,z,.362,.058,milk,10)
          for(let k of [-1,0,1])cone(x+.115*k,1.483,z-.103*k,.137,.138,.063,k<0?red:gold,7)
        }
        cylinder(x,1.433,z+.731,.138,.28,brass,7)
        cylinder(x,1.71,z+.731,.144,.037,milk,7)
        if(j%2 && (j===1?b===a:b!==a))continue
        const n=(j+(b>0?3:0)+(a>0?2:0))%6
        pupil(u+1.931*b,z,-b*PI/2,[8,6,3,0,7,4][n],[jade,navy,red,0x2969ab,0x7b335e,0x6e3697][n])
      }
    }
    // Clusters of floating lights frame the centre rather than filling it.
    for(let j=0;j<16;j++){
      const x=a*(6.34+rand()*4.29),z=-12.35+rand()*20.47,y=10.93+rand()*9.32
      interactive(cutaway,()=>move(x,y,z,()=>candle(x,y,z,.568+rand()*.722,0),t=>[0,.293*sin(t+j*1.64+a),0]))
    }
    for(const z of [-11,1])light(a*7.88,13.42,z,7.2,0xffb343,1.273)
    for(let j=0;j<2;j++){
      const x=a*(6.54+j*3.368),z=-15.52
      cylinder(x,.039,z,.49,.167,shadow)
      cylinder(x,.196,z,.228,1.53,brass)
      cone(x,1.694,z,.232,.518,.489,gilt)
      for(let t=-1;t<=1;t++)candle(x+t*.31,2.21,z,t===0?1.015:.575,t===0?1.22:0)
    }
  }
  for(let a of sides){
    // Pools of warm light at the bases of the stairs.
    for(let j=0;j<2;j++){
      const x=a*(5.192+j*.871),z=4.266+j*.73,h=1.67+.915*j
      move(x,0,z,()=>{
        cylinder(x,.015,z,.424,.254,shadow)
        cone(x,.243,z,.291,h-.241,.097,brass,8)
        cone(x,h-.024,z,.141,.376,.517,gilt,8)
        for(let u of [-.307,0,.307])candle(x+u,h+.331,z,u?.592:.954,0)
      },(_,sky)=>piece.motion&&Number.isFinite(sky?.recital)?[0,0,0,0,0,0,0]:[])
      if(j===1)light(x,h,z,5.705,0xff913b,1.611)
    }
  }
  interactive(6,()=>grandPiano(scene))
  specks(47,24,29,474)
}

export function library(scene){
  const {box,cone,wall,local,face,beam,rand,interactive,oak,edge,paper,milk,brass,
    trim,books,cylinder,plant,table,stool,shelf,lamp,g,move,star,candle,pave,
    rug,post,lancet,banner,rail,tome,reading,pupil,specks,navy,jade,red,gilt,
    pale,iron,sides}=scene
  const {sin,cos,PI}=Math
  rug(.77,-1.23,10.34,6.9,0x126862)
  for(let e of sides){
    for(let j=0;j<9;j++)star(-3.49+j*1.055,.13,-1.23+e*2.942,.143,pale,true,0)
  }
  const timberDark=0x593037
  function bookbay(x,z,w=3.01,lower=true){
    for(let upper of [0,1]){
      let y=.093+upper*5.53
      if(lower||upper){
        shelf(x,y+.352,z,w,6)
        box(x,y,z,w+.14,.392,.668,edge,6)
        box(x,y+.19,z-.326,w+.04,.047,.135,brass)
        for(let t of sides){
          let u=x+t*w*.5
          box(u,y,z-.37,.149,5.49,.14,timberDark,6)
          for(let v of [.11,.33,4.864,5.24])box(u,y+v,z-.372,.29,.1,.231,gilt)
          beam(u,y+4.866,u-t*.686,y+5.429,z-.446,.136,timberDark)
        }
        for(let j=0;j<2;j++){
          box(x+j*1.47-.716,y+2.004,z-.434,.626,.172,.027,brass)
          wall(x+j*1.47-.716,y+2.052,z-.453,.491,.073,creamColor)
        }
      }
    }
  }
  const creamColor=0xf6c690
  function cornice(w){
    box(0,0,.06,w,11.52,.36,0x51273a,6)
    for(let [y,t,c] of [[0,.221,edge],[.23,.06,brass],[5.312,.16,edge],[5.524,.119,brass],[11.057,.309,edge],[11.36,.066,gilt],[11.433,.205,oak]]){
      box(0,y,-.263,w+.26,t,.964,c)
    }
  }
  local(0,6.036,0,()=>{
    cornice(16)
    for(let x of [-6.1,-2.94,.22,3.38,6.54])interactive(4,()=>bookbay(x,-.468,3.039))
    for(let a of sides)post(8*a,-.523,11.68,oak,.387)
    for(let x of [-4.56,1.799])banner(x,11.218,-1.057,1.267,2.925,jade,x<0)
  })
  box(.207,5.246,4.374,15.74,.306,3.141,edge,6)
  box(.207,5.554,4.374,15.88,.093,3.22,oak,6)
  box(.207,5.329,2.729,15.92,.091,.122,gilt)
  rail(-1.74,5.643,2.836,11.54)
  rail(6.933,5.643,2.836,2.096)
  local(7.963,4.121,PI/2,()=>rail(0,5.643,0,2.48))
  for(let x of [-6.84,-2.973,1.14,7.491]){
    post(x,3.04,5.21,timberDark,.36)
    candle(x,6.977,2.847,.607,1.287)
    for(let s of sides){
      if((s<0&&x<-6)||(s>0&&x>7))continue
      beam(x,4.151,x+1.27*s,5.301,2.949,.296,oak)
      beam(x,4.002,x+1.45*s,5.234,2.916,.049,brass)
    }
  }
  for(let s of sides){
    let x=4.935+s*.858
    local(x,0,PI/2,()=>{
      for(let t of [-.089,.089]){
        beam(-.13+t,.1,3.48+t,6.902,.016,.125,oak)
        beam(-.13+t,.1,3.48+t,6.902,-.08,.04,brass)
      }
    })
    box(x,.1,-.108,.212,.294,.24,iron)
    box(x,6.703,3.401,.226,.254,.247,gilt)
  }
  for(let j=0;j<13;j++){
    let y=.42+j*.425,z=-.184+y*.531
    box(4.935,y,z,1.851,.133,.365,oak,6)
    box(4.935,y+.059,z-.183,1.851,.035,.037,gilt)
  }
  pupil(-4.32,3.754,.148,7,red,0,5.678)
  pupil(1.866,4.23,2.67,8,0x34559d,0,5.67)
  table(.39,-1.811,6.684,2.414,1.375)
  for(let s of sides){
    for(let j=0;j<3;j++){
      box(.39+(j-1)*2.236,.279,-1.812+s*1.016,2.15,.93,.132,timberDark,6)
      box(.39+(j-1)*2.236,.41,-1.812+s*1.084,1.97,.65,.044,oak,6)
      box(.39+(j-1)*2.236,.776,-1.812+s*1.116,.324,.111,.044,gilt)
    }
  }
  for(let j=-1;j<=1;j++){
    let x=.35+j*1.765
    interactive(j+2,()=>{
      tome(x,1.445,-2.21,[red,navy,jade][j+1],1.377,-.072+j*.086)
      if(j!==0)reading(x,1.451,-1.227,.154*j,.869)
    })
  }
  lamp(-2.373,1.45,-1.463)
  writingSet(g,cylinder,-.043,1.45,-1.076)
  pupil(-1.289,.224,.036,3,0x27695e,1.118)
  local(-1.289,.406,PI+.036,()=>stool(0,0,1.192,true))
  pupil(4.619,-1.834,-1.57,8,0x723060,1.118)
  local(4.804,-1.834,PI-1.57,()=>stool(0,0,1.242,true))
  local(-5.63,-1.28,PI*.5,()=>{
    table(0,0,4.855,1.886,.691)
    box(0,.72,0,4.831,.222,1.877,0x125459)
    for(let j=0;j<3;j++){
      box((j-1)*1.625,.938,0,1.558,.142,1.782,0x308774)
      box((j-1)*1.625,1.076,.794,1.567,1.092,.322,0x186357)
    }
    for(let a of sides)box(a*1.747,1.083,.37,1.011,.788,.303,a===1?gilt:red)
  })
  pupil(-5.099,-1.342,1.531,6,0x8a2e54,1.205)
  reading(-4.31,1.566,-1.375,1.571,.793)
  for(let j=0;j<5;j++)tome(-5.421,.078+j*.259,1.879,books[j],1.307,.273*j)
  candle(-5.512,1.416,1.966,.612,1.198)
  for(let j=0;j<3;j++){
    for(let i=0;i<4+j;i++)tome(6.415+(j%2)*.391,.062+i*.263,-4.754+1.086*j,books[(i+j)%7],1.227,.254*sin(j*4+i))
  }
  plant(-5.321,.046,-4.987,1.216)
  plant(7.093,.079,1.371,1.411)
  candle(6.143,1.424,-3.758,.663,1.414)
  interactive(4,()=>{
    for(let j=0;j<6;j++){
      let a=j/5,x=3.243-7.44*a,y=9.67+1.126*sin(a*PI)-4.642*a*a,z=1.116-a*4.825
      move(x,y,z,()=>{
      for(let s of sides){
          const theta=.36*cos(j*2.71),beta=.17+.375*sin(j*4+.33),psi=.74*cos(j*4)
          const point=(k,b,f)=>{
            let u=s*k, v=k*.28+f
            let v1=v*cos(beta)-b*sin(beta),b1=v*sin(beta)+b*cos(beta)
            let u1=u*cos(theta)-v1*sin(theta)
            return [x+u1*cos(psi)-b1*sin(psi),y+v1*cos(theta)+u*sin(theta),z+b1*cos(psi)+u1*sin(psi)]
          }
          let page=(u0,u1,b0,b1,f,c)=>face([point(u0,b0,f),point(u1,b0,f),point(u1,b1,f),point(u0,b1,f)],c)
          page(.0,.701,-.472,.472,0,books[j])
          for(let k=0;k<4;k++)page(0,.651-k*.02,-.424,.424,.028+k*.021,k===3?milk:paper)
          for(let k=0;k<6;k++)page(.068,k%3?.492:.318,-.35+k*.118,-.374+k*.118,.104,k===0?red:oak)
          for(let k=0;k<2;k++)page(.012,.521,-.441,.441,-.014-k*.034,books[j])
        }
      },t=>[.17*cos(t+j),.29*sin(1.7*t+j),.115*sin(t+j),.18*sin(t+j),.157*cos(2*t+j)])
      if(j%3===0)g.light(x,y+.33,z,2.645,0xffc160,.755)
      for(let k=0;k<12;k++){
        let v=a+rand()*.175
        star(3.384-7.423*v+rand()*.623,9.76+1.13*sin(v*PI)-4.644*v*v+rand()*.592,1.139-v*4.822,k===4?.161:.038)
      }
    }
  })
  for(let j=0;j<3;j++){
    let x=-5.44+j*5.682,z=2.041
    box(x,3.694,z,.058,1.693,.044,brass)
    cone(x,3.457,z,.371,.328,.055,brass,6)
    cylinder(x,2.642,z,.301,.834,0xffb94a,6,2)
    cone(x,2.422,z,.066,.237,.343,brass,6)
    for(let k of [-1,1])box(x+.244*k,2.635,z-.164,.063,.819,.051,edge)
    g.light(x,3,z,4.213,0xff8c31,1.657)
  }
  g.light(-5,4.978,-1,6.43,0x519dff,1.487)
  g.light(1.41,3.242,-2.21,4.277,0xffb352,1.192)
  g.light(-2,7.34,2.88,5.784,0xffaa59,.848)
  specks(12,10,9,132)
}

export function office(scene){
  const {box,cone,arch,wall,local,face,beam,rand,pick,interactive,oak,edge,gold,
    paper,milk,brass,trim,books,cylinder,plant,table,stool,shelf,lamp,cabinet,g,
    rig,ring,star,candle,post,banner,rail,tome,reading,specks,fireplace,telescope,dusk,
    red,shadow,ledge,ink,gilt,pale,iron,sides,tau}=scene
  const {sin,cos,PI}=Math
  const R=6.62, radius=R*cos(PI/10), W=2*R*sin(PI/10), H=8.46, royal=0x443690
  for(let [y,r,c] of [[-.756,6.44,ink],[-.65,6.586,brass],[-.55,6.719,shadow],[-.314,6.766,iron],[-.196,6.82,brass],[-.102,6.811,edge]]){
    cylinder(0,y,0,r,y===-.55?.244:.115,c,10)
  }
  for(let j=0;j<10;j++){
    let a=j*PI/5,pt=(v,u,h)=>[v*cos(a)-u*sin(a),h,v*sin(a)+u*cos(a)]
    for(let i=0;i<14;i++){
      let u=i*radius/14,v=(i+1)*radius/14,s=Math.tan(PI/10)
      const plank=[pt(u*s,u,.02),pt(v*s,v-.017,.02),pt(-v*s,v-.017,.02)]
      if(i)plank.unshift(pt(-u*s,u,.02))
      face(plank,pick([0x9b5f44,0x8a4c37,0x884437,0x733535]),1.12,6)
    }
    local(-radius*sin(a),radius*cos(a),a,()=>{
      for(let k of [.068,.129,.185])box(0,.023,k,W+k*.66,.031,.033,gilt)
      if(j>3&&j<9){
        if(j>4&&j<8)return
        rail(0,.046,.042,W)
        return
      }
      box(0,0,.17,W+.12,H,.33,0x474165,1)
      for(let [y,c] of [[.04,shadow],[.243,brass],[1.34,edge],[H-.45,shadow],[H-.148,brass]]){
        box(0,y,-.044,W+.151,.176,.428,c)
      }
      box(-W/2,.01,-.09,.4,H,.495,oak,6)
      for(let y of [.124,1.224,6.345,8.004,8.368])box(-W/2,y,-.115,.516,.136,.574,gilt)
      cone(-W/2,H,-.12,.305,.418,.026,brass,6)
      if(j===0){
        fireplace(H,radius)
      }else if(j===3||j===9){
        shelf(0,1.44,-.544,3.44,7)
        cabinet(0,-.516,3.467,3,2)
        banner(0,8.11,-1.02,1.44,2.461,royal,j===3)
        if(j===9){
          interactive(5,()=>{
    box(-.55,1.654,-.863,1.66,1.697,.116,brass)
            box(-.55,1.933,-.932,1.486,1.52,.048,0x8e2b51)
            ;['0010000000100','0111000001110','0111111111110','1111111111111','1111111111111','1110111110111','1110112110111','1111111111111','0111111111110','0011111111100'].forEach((row,j)=>{
              Array.from(row).forEach((value,i)=>{if(value!=='0')wall(-.55+(i-6)*.103,2.97-j*.109,-.976,.106,.112,value==='2'?0xee6b65:milk)})
            })
          })
          for(let i of [-1,1])candle(i*1.477,7.41,-.616,.481,.801)
          post(W/2,-.057,H,oak,.34)
        }
      }else{
        for(let [w,h,c,d,m] of [[3.593,6.165,ink,.017,0],[3.395,6.025,brass,.05,0],[3.254,5.916,dusk,.095,0],[3.083,5.815,royal,.143,42]])arch(0,1.596,-d,w,h,c,m)
        for(let u of [-.77,0,.77]){
          let h=u===0?5.832:5.11
          box(u,1.571,-.173,.071,h,.116,iron)
          wall(u,1.582,-.239,.026,h,gilt)
        }
        for(let y of [2.984,5.309])box(0,y,-.168,3.122,.085,.126,oak)
        for(let a of sides){
          beam(a*1.46,5.337,0,6.69,-.221,.089,brass)
          for(let i=0;i<3;i++){
            box(a*(1.734-i*.173),4.397-i*.287,-.288,.211,3.364+i*.282,.228,i===1?0x342764:royal)
            box(a*(1.722-i*.113),1.361,-.267,.159,2.984-.155*i,.219,i===1?0x342764:royal)
          }
          box(a*1.613,3.766,-.311,.633,.17,.312,gilt)
          star(a*.827,4.406+a*.327,-.199,.177)
        }
        for(let i=0;i<18;i++){
          let x=rand()*2.511-1.24,y=1.81+rand()*3.741,r=.025+rand()*.048
          wall(x,y,-.158,r,r,pale,1,2)
        }
        box(0,1.422,-.281,3.86,.184,.751,ledge)
        box(0,7.792,-.289,3.938,.077,.314,brass)
        star(0,6.67,-.264,.328)
        g.light(0,3.397,-1.12,4.572,0x5876ff,.974)
        if(j===1)plant(-1,1.604,-.421,.861)
        else for(let i of [-1,0,1])candle(1.057+i*.307,1.603,-.42,.831-i*.247,.926)
      }
    })
  }
  for(let [r,k,y,c] of [[4.887,4.887,.041,iron],[4.764,4.764,.047,0x4d2367],[4.614,.052,.054,gilt],[4.501,.028,.056,brass],[3.776,.032,.059,gilt],[3.676,3.676,.063,0x272c61],[2.983,.034,.069,brass]]){
    ring(0,y,0,r,k,c,true,0,64)
  }
  for(let i=0;i<40;i++){
    let a=i*tau/40
    star(4.104*cos(a),.078,4.104*sin(a),i%5?.099:.377,i%5?gilt:pale,true,0)
  }
  star(0,.072,0,3.392,brass,true,0,8)
  star(0,.074,0,3.085,royal,true,0,8)
  for(let j=0;j<3;j++)ring(0,.078+j*.004,0,2.314-j*.108,.029,gilt,true)
  interactive(1,()=>{
    local(.062,.126,-.076,()=>{
      table(0,0,5.633,2.395,1.581)
      for(let s of sides){
        box(s*1.978,.109,0,1.471,1.247,2.051,edge,6)
        for(let j=0;j<3;j++){
          box(s*1.978,.19+j*.384,-1.05,1.272,.33,.095,oak,6)
          box(s*1.978,.287+j*.384,-1.104,.337,.118,.044,brass)
        }
      }
      box(0,.643,-.784,2.651,.82,.176,trim,6)
      box(0,1.311,-1.188,5.495,.067,.111,gilt)
      box(0,1.119,-1.13,1.24,.261,.15,oak)
      box(0,1.177,-1.218,.927,.129,.03,brass)
      box(0,1.631,0,2.599,.032,1.796,brass)
      box(0,1.665,0,2.488,.02,1.693,0x286157)
      interactive(4,()=>{
    reading(.007,1.689,.03,.106,1.233)
        local(.007,.03,.106,()=>{
          for(let s of [-1,1])for(let j=0;j<12;j++){
            let u=.19+rand()*.425
            box(u*s,1.871+.125*u,-.373+j%6*.141,.051,.012,.063,ink)
          }
        })
      })
      writingSet(g,cylinder,1.25,1.695,-.447)
      for(let i=0;i<3;i++)tome(-1.84,1.647+i*.264,.243,books[i],1.229,.173*i-.24)
      orrery(g,rig,cylinder,-1.873,2.44,.325,0x2966b8)
      lamp(2.155,1.632,.448)
      for(let i=0;i<3;i++)box(-1.797+i*.051,1.633+i*.041,-.707,.781,.037,.518,paper)
      box(-1.767,1.761,-.71,.136,.014,.133,red)
      stool(0,1.951,1.838)
      box(0,.968,2.359,1.749,2.179,.286,oak,6)
      box(0,1.121,2.199,1.61,1.914,.147,red)
      for(let a of sides){
        box(a*.91,.78,2.251,.152,2.528,.211,edge)
        cone(a*.91,3.277,2.251,.15,.332,.03,gilt,6)
        box(a*.848,1.508,1.882,.19,.163,.857,oak)
      }
      star(0,2.642,2.084,.234,gilt,false,0)
    })
  })
  interactive(2,()=>{
    local(-2.109,-3.446,.04,()=>{
      cylinder(0,.068,0,1.315,.189,edge,32)
      cone(0,.245,0,.991,.766,.553,oak,24)
      cone(0,1.003,0,.557,.342,1.083,brass,24)
      cylinder(0,1.327,0,1.724,.206,edge,32)
      cylinder(0,1.521,0,1.698,.073,gold,32)
      cylinder(0,1.598,0,1.579,.064,royal,32)
      miniatureRide(scene,1.696,.291)
      g.light(0,3,-1.354,3.991,0xffc655,1.319)
    })
  })
  interactive(3,()=>telescope(4.181,-.611,.36))
  for(let i=0;i<5;i++)tome(2.871,.074+i*.262,-3.469,books[i+1],1.394,sin(i)*.411)
  plant(-4.786,.078,2.029,1.18)
  for(let j=0;j<3;j++)candle(-4.315+j*.5,.072,.42,.417+j*.243,.873)
  g.light(-.58,3.506,-.724,4.871,0xffc577,.934)
  g.light(3.252,3.032,-2.453,4.511,0xffac51,.795)
  specks(8,7,7,73)
}
