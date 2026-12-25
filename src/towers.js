import {pickId,roofHeight} from './castleMap.js'
import {miniatureRide} from './pelican.js'
import {piece} from './keyboard.js'
import {mix,smooth} from './residents.js'

// The procession uses these same tread edges and the top of the carpet.
export const hallFlight={x:10.043,start:2.04,end:10.63,count:30,rise:.288,carpet:.046,open:.218}

export function stairs(scene){
  const {box,cone,face,light,oak,edge,brass,move,pupil,red,shadow,ledge,gilt,sides,interactive,arch,ring,star,moon,banner}=scene
  const {cos}=Math
  // Landing extended under the two pivot stones. Leave the aisle between
  // the first tread and the benches free even at maximum swing.
  const {start,end,count,rise,carpet,open}=hallFlight,run=(end-start)/count
  function stringer(x,y,w,h,c){
    const p=(s,d,v)=>[x+w*s/2,y+rise*(.5+count*d)+h*v,start+d*(end-start)]
    for(const s of sides){
      face([p(s,0,0),p(s,1,0),p(s,1,1),p(s,0,1)],c,s>0?.83:.66)
      const d=(s+1)/2
      face([p(-1,d,0),p(1,d,0),p(1,d,1),p(-1,d,1)],c,.84)
      face([p(-1,0,d),p(1,0,d),p(1,1,d),p(-1,1,d)],c,d?1.09:.63)
    }
  }
  for(const a of sides){
    const x=hallFlight.x*a
    move(x,count*rise,end,()=>{
      // Keep the support under the pivot tread as the flight swings.
      box(x,7.931,end+.19,4.293,.418,.776,shadow,1)
      box(x,8.331,11.02,4.26,.299,.91,ledge)
      for(let i=0;i<count;i++){
        const y=(i+1)*rise,z=start+(i+.5)*run
        box(x,y-.492,z,4.293,.415,run+.009,shadow,1)
        box(x,y-.132,z,4.39,.139,run+.023,ledge)
        box(x,y+.008,z,2.62,carpet-.008,run+.009,red)
        box(x,y-.25,z-run/2-.012,2.62,.293,.036,red)
        for(let s of sides){
          box(x+s*1.213,y+.047,z,.063,.016,run,gilt)
          const u=x+s*2.074
          box(u,y-.27,z,.143,1.365,.119,edge)
          box(u,y+.429,z,.171,.111,.154,brass)
          if(i%5===0||i===count-1){
            box(u,y,z,.25,1.28,.222,edge)
            cone(u,y+1.262,z,.229,.383,.012,gilt,4)
          }
        }
      }
      for(const s of sides){
        stringer(x+s*2.074,1.013,.181,.14,oak)
        stringer(x+s*2.074,1.152,.188,.053,gilt)
        stringer(x+s*2.118,-.472,.119,.431,edge)
        stringer(x+s*2.118,-.339,.13,.062,brass)
      }
    },(t,sky)=>{
      // Dock both flights outboard while the band passes the lower posts.
      const s=sky?.recital
      const dock=piece.motion&&Number.isFinite(s)?smooth((s+20)/3)*smooth(-s/2):0
      return [0,0,0,a*open*mix(smooth(.5-.899*cos(t*.456)),1,dock)]
    })
    pupil(a*9.042,12.436,-a*.519,a>0?3:8,a>0?0x345791:0x93235c,0,8.645)
    light(a*10.46,5.262,4.77,6.58,0xffb75c,1.149)
    light(a*8.682,10.446,10.37,5.473,0xff9837,1.14)
  }
  // The western landing leads up through a matching moon gate.
  interactive(5,()=>{
    const x=-18.54
    for(const [i,c] of [shadow,brass,edge,gilt,0x272455].entries())
      arch(x,8.645,15.038-i*.042,5.02-i*.26,5.959-i*.186,c)
    for(const s of sides){
      banner(x+4.011*s,14.219,14.68,1.485,3.737,0x265188,s<0)
      for(let j=0;j<3;j++)star(x+1.35*s,9.42+j*1.021,14.8,.12)
    }
    for(let i=0;i<3;i++)box(x,8.64+i*.143,14.026+i*.38,5.33-i*.34,.154,.414,ledge)
    ring(x,11.58,14.74,1.083,.062,gilt)
    moon(x,11.58,14.71,.749)
    light(x,11.58,14.27,5.12,0x7669ff,1.69)
  })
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

// The teaching gallery and the open summit are one cutaway. A real opening
// in the terrace follows the stairwell, including its stone inner reveal.
const wellZ=5.56,wellRadius=2.04,radius=8.67
export function tower(scene){
  const {box,cone,face,light,local,interactive,arch,ring,star,moon,post,lancet,banner,rail,
    cylinder,oak,edge,brass,ink,stone,shadow,ledge,gilt,navy,sides,tau}=scene
  const {cos,sin,PI}=Math
  for(const [y,h,w,c] of [[-1.11,.36,44.22,ink],[-.75,.11,44.48,brass],[-.64,.52,44.24,shadow],[-.12,.126,44,edge]]){
    box(0,y,.7,w,h,16.56,c,1)
  }
  for(let i=0;i<44;i++)for(let j=0;j<16;j++){
    const x=i-22,z=j-7.3
    face([[x,.013,z],[x+.982,.013,z],[x+.982,.013,z+.982],[x,.013,z+.982]],(i+j)%2?0x80718b:0x736582,1,1)
  }
  box(0,0,8.398,44,11.67,.88,shadow,1)
  for(const s of sides){
    const id=s<0?'classroom':'alchemy'
    interactive(pickId(id),()=>{
      for(let j=0;j<3;j++){
        const x=s*(7+j*6.06)
        lancet(x,2.025,7.927,4.355,9.28,j%2?0x575ec6:0x356fa2)
        post(x+s*2.997,7.51,11.847,stone,.68)
      }
      for(const h of [.07,.416,1.411,11.4,11.7])box(12.88*s,h,7.927,18,.182,.726,h>11.5?gilt:edge)
      local(s*21.815,.638,-s*PI/2,()=>{
        box(0,0,.4,16.247,10.14,.783,shadow,1)
        for(let x of [-4,4])lancet(x,2.089,-.025,5.19,7.14)
        for(let x of [-7.92,0,7.92])post(x,0,10.47,stone,.71)
        for(const y of [.331,1.603,9.91])box(0,y,0,16.32,.19,.861,brass)
      })
      for(let x of [4.71,21.214])box(s*x,.022,.442,.113,.016,15.46,gilt)
      for(let z of [-6.923,7.034])box(12.964*s,.021,z,16.469,.018,.099,brass)
      rail(13.357*s,.017,-7.428,16.551)
      // Slim pinnacles flank the tower below the observation deck.
      for(let x of [9.965,16.04,22.083]){
        cone(s*x,11.84,7.51,.882,2.77,.013,navy,8)
        cone(s*x,14.206,7.51,.186,.817,.012,gilt,8,2)
      }
    })
    for(let z of [-3.526,1.921,7.6])post(3.774*s,z,roofHeight-.72,stone,.726)
    for(let j=0;j<3;j++){
      const z=1.927-j*2.16
      box(s*(3.92+j*.23),10.624+j*.386,z,.643+j*.517,.493,9.614-2.33*j,shadow,1)
    }
    banner(3.767*s,10.91,1.449,1.55,3.719,s<0?navy:0x1e675f,s<0)
  }
  interactive(pickId('stairs'),()=>{
    for(const [i,c] of [shadow,brass,edge,gilt,navy].entries())
      arch(0,.026,7.836-i*.042,5.02-i*.26,5.959-i*.186,c)
    moon(0,2.96,7.56,.75)
    for(const r of [2.67,2.532,1.81])ring(0,.048,-3.563,r,.063,gilt,true)
    star(0,.05,-3.563,1.619,gilt,true,0,8)
  })
  interactive(pickId('observatory'),()=>{
    const H=roofHeight
    cylinder(0,0,wellZ,.413,H+1.065,edge,16)
    for(let j=0;j<=8;j++)cylinder(0,j*H/8,wellZ,.466,.137,brass,16)
    cone(0,H+1.06,wellZ,.44,.667,.012,gilt,8)
    const n=48
    for(let j=0;j<n;j++){
      const a=j*tau/24-PI/2,y=(j+1)*H/n
      const pt=(d,r,h)=>[r*cos(a+d*tau/24),y+h,wellZ+r*sin(a+d*tau/24)]
      for(let [h,t,c] of [[-.316,-.057,shadow],[-.057,0,ledge]]){
        const poly=v=>[pt(0,.39,v),pt(0,1.996,v),pt(1,1.996,v),pt(1,.39,v)]
        const lo=poly(h),hi=poly(t)
        face(lo,ink)
        face(hi,c)
        for(let k=0;k<4;k++)face([lo[k],lo[(k+1)%4],hi[(k+1)%4],hi[k]],k===1?edge:c)
      }
      face([pt(0,.61,.006),pt(0,1.66,.006),pt(1,1.66,.006),pt(1,.61,.006)],0x8e2647)
      // Leave both landings open on the outer edge.
      if(j<3||j>=n-3)continue
      const [x,,z]=pt(0,1.888,0)
      box(x,y-.22,z,.112,1.268,.112,brass)
      for(const r of [1.817,1.958]){
        face([pt(0,r,.882),pt(1,r,.882+H/n),pt(1,r,1.028+H/n),pt(0,r,1.028)],oak)
        face([pt(0,r,1.028),pt(1,r,1.028+H/n),pt(1,1.888,1.028+H/n),pt(0,1.888,1.028)],gilt)
      }
      if(j%8===0)light(x,y+.93,z,3.71,0xff9637,.95)
    }
    for(const s of sides)post(2.84*s,-.477,11.346,stone,.615)
    for(const h of [9,9.32,10.441])box(0,h,-.477,6.6,.264,1.14,h===9.32?gilt:edge)
    moon(0,9.863,-1.092,.68)
    box(0,9.569,-.472,6.027,.861,.948,navy)
    for(const [y,r,h,u,c] of [[-1.056,7.671,.193,7.96,brass],[-.881,7.96,.598,radius,stone],[-.291,radius,.089,radius+.071,gilt],[-.202,radius,.2,radius,navy]]){
      // The well reaches through the flared cornice.
      for(let j=0;j<96;j++){
        const a=j*tau/96,b=(j+1)*tau/96
        const pt=(t,d,v)=>[d*cos(t),H+v,d*sin(t)]
        face([pt(a,r,y),pt(b,r,y),pt(b,u,y+h),pt(a,u,y+h)],c,.83+.27*cos(a+1.6))
      }
    }
    // Fan the annulus from the off-centre well to the exact outer rim.
    const inner=a=>[wellRadius*cos(a),H,wellZ+wellRadius*sin(a)]
    const outer=(a,r=radius)=>{
      const d=Math.sqrt(r**2-(wellZ*cos(a))**2)-wellZ*sin(a)
      return [d*cos(a),H,wellZ+d*sin(a)]
    }
    for(let i=0;i<144;i++){
      const a=i*tau/144,b=(i+1)*tau/144
      face([inner(a),outer(a),outer(b),inner(b)],0x302756)
      const low=p=>[p[0],H-1.056,p[2]]
      face([low(inner(a)),low(outer(a,7.67)),low(outer(b,7.67)),low(inner(b))],shadow)
      face([inner(a),inner(b),low(inner(b)),low(inner(a))],edge)
    }
    for(let r of [8.606,8.415,7.94])ring(0,H+.019,0,r,.058,gilt,true,0,96)
    ring(0,H+.019,wellZ,2.194,.153,gilt,true)
    for(let i=0;i<24;i++){
      const a=i*tau/24
      const x=8.355*cos(a),z=8.355*sin(a)
      const h=z< -3?.374:1.021
      local(x,z,a+PI/2,()=>{
        box(0,H,0,.225,h+.236,.233,edge)
        cone(0,H+h+.231,0,.199,.316,.012,gilt,6)
      })
      const next=a+tau/24,mid=(next+a)/2
      local(8.285*cos(mid),8.285*sin(mid),mid+PI/2,()=>{
        for(let j=-2;j<=2;j++)box(j*.406,H,0,.082,h,.081,brass)
        box(0,H+h,0,2.22,.13,.177,brass)
      })
    }
  })
}

export function observatory(scene){
  const {box,cone,local,light,interactive,brass,cylinder,table,lamp,move,ring,star,reading,beam,moon,
    guest,specks,telescope,navy,jade,deep,shadow,ink,gilt,pale,glow,edge}=scene
  const {sin,cos,PI}=Math
  // Open sky behind the orrery. Twin constellation frames repeat the
  // clock's moon and star, leaving the skyline visible between the ribs.
  for(const s of [-1,1]){
    const x=5.484*s
    local(x,5.714,-s*.77,()=>{
      for(let a of [-1,1]){
        const u=a*1.418
        box(u,.006,0,.183,6.959,.234,edge)
        for(let v of [1.209,3.966,6.641])box(u,v,0,.319,.228,.33,gilt)
        cone(u,6.938,0,.267,.913,.017,gilt,6)
        beam(u,6.91,0,8.345,0,.133,brass)
      }
      star(0,8.35,0,.358)
      for(const r of [1.437,1.321])ring(0,5.662,0,r,.067,gilt)
      if(s===1)moon(0,5.662,-.07,.878)
      else star(0,5.662,-.07,.993,pale,false,2,8)
      for(let i=0;i<5;i++){
        const u=(i-2)*.515,h=1.89+(.43*i)%1.37
        star(u,h,0,.109)
        if(i)beam(u-.515,1.89+(.43*(i-1))%1.37,u,h,0,.027,brass)
      }
    })
  }
  for(const r of [4.575,4.421,4.031,3.894,2.369])ring(0,.026,-.883,r,.044,gilt,true,0,72)
  for(let j=0;j<24;j++){
    const x=sin(j*PI/12),z=cos(j*PI/12)
    star(x*4.232,.041,z*4.232-.883,j%3?.152:.33,pale,true,0)
  }
  star(0,.044,-.883,3.866,brass,true,0,12)
  star(0,.047,-.883,3.336,deep,true,0,12)
  interactive(1,()=>{
    cylinder(0,.059,.064,1.654,.256,shadow,24)
    cylinder(0,.31,.064,1.401,.132,brass,24)
    cone(0,.438,.064,.971,1.836,.412,navy,16)
    cone(0,2.264,.064,.427,.51,1.06,gilt,20)
    cylinder(0,2.752,.064,1.182,.175,ink,20)
    const y=6.055,z=.064
    for(let j=0;j<3;j++)move(0,y,z,()=>{
      const r=3.096-j*.163
      ring(0,y,z,r,.089,j===1?gilt:brass)
      for(let i=0;i<12;i++)star((r-.048)*cos(i*PI/6),y+(r-.048)*sin(i*PI/6),z-.021,.094)
    },t=>[0,0,0,t*(j-1)*.224+j,.426*j,.211*j])
    for(let i=0;i<12;i++){
      const pt=k=>k*PI/12
      cone(0,y-1.02*cos(pt(i)),z,1.02*sin(pt(i)),1.02*(cos(pt(i))-cos(pt(i+1))),1.02*sin(pt(i+1)),i<6?glow:pale,24,2)
    }
    light(0,y,z,7.63,0xffb34c,1.984)
    for(let i=0;i<4;i++)move(0,y,z,()=>{
      const x=1.312+i*.346,s=.091+i*.032,c=[0x3b9efb,0xd7574f,jade,0xb15fb9][i]
      cone(x,y-s,z,0,s,s,c,12)
      cone(x,y,z,s,s,0,c,12)
      ring(x,y,z,s*1.551,.049,gilt,true)
    },t=>[0,0,0,t*(.246+i*.102)+i*1.879,.32*i,.208*i])
  })
  interactive(2,()=>telescope(3.701,-3.762,.592))
  interactive(3,()=>{
    table(-3.439,-2.605,3.71,1.827,1.37)
    reading(-3.568,1.444,-2.704,.07,1.32)
    lamp(-4.591,1.433,-2.51)
  })
  interactive(4,()=>telescope(-5.814,2.788,2.588))
  guest(-2.79,-.652,.116)
  guest(1.812,-5.074,2.139)
  interactive(5,()=>{
    local(5.156,1.816,-.24,()=>{
      cylinder(0,.01,0,1.968,.182,edge,24)
      cone(0,.185,0,1.864,.683,1.434,navy,24)
      cylinder(0,.837,0,1.952,.153,gilt,24)
      cylinder(0,.979,0,1.868,.075,ink,24)
      miniatureRide(scene,1.087,.338)
      light(0,2.109,-1.147,4.156,0xffac41,1.262)
    })
  })
  interactive(6,()=>{
    ring(0,.036,wellZ,2.257,.064,pale,true,2)
    for(let i=0;i<16;i++){
      const a=i*PI/12,r=2.132
      const x=-r*cos(a),z=wellZ+r*sin(a)
      box(x,.015,z,.108,1.033,.101,brass)
      if(i<15)local(-2.11*cos(a+PI/24),wellZ+2.11*sin(a+PI/24),PI/2-a-PI/24,()=>{
        box(0,.984,0,.598,.132,.153,gilt)
      })
    }
  })
  light(3.521,3.556,-3.412,5.25,0x779dff,1.4)
  specks(10,10,8,123)
}
