const {sin,cos,PI}=Math
const sides=[-1,1],ink=0x342145,brass=0xc47837,gold=0xffc15a,stone=0xb48ba0
const pane=0x65dffa,burgundy=0x96294c

// Hang each set from the same fixing points. The clearance above the
// stairway includes the students' open umbrellas, even at the lowest swag.
export function festival({local,box,spar,face,cone},theme,season){
  if(!theme)return
  const bloom=[0xfa93b8,0xffca38,0xff7855,0x7acfff][season]
  function pendant(x,y,z,size,n){
    const point=(a,b,d=0)=>[x+size*a,y+size*b,z+d*size]
    const shade=n%2?0xffdf86:pane
    if(theme===1){
      const count=n%2?4:5
      for(let k=0;k<count*2;k++){
        const pt=(u,d=0)=>{
          const r=u%2?.202:.509,a=PI*u/count
          return point(r*sin(a),r*cos(a),d)
        }
        for(const e of sides)face([point(0,0,e*.176),pt(k),pt(k+1)],shade,k%2?1:.887,2)
      }
      box(x,y-.71*size,z,.064,.366*size,.066,brass)
      cone(x,y-.773*size,z,.012,.231*size,.134*size,shade,5,2)
    }else if(theme===2){
      for(let j=0;j<6;j++){
        const a=j*PI/3,f=j%2?bloom:0xffe4ba
        const petal=(u,r,d)=>point(sin(u)*r,cos(u)*r,d)
        face([point(0,0),petal(a-.62,.387,-.136),petal(a,.608,.041),petal(a+.62,.387,-.136)],f)
        face([point(0,0),petal(a-.62,.387,.136),petal(a,.608,.041),petal(a+.62,.387,.136)],f)
      }
      box(x,y-size*.131,z,size*.327,size*.328,size*.304,gold,2)
    }else{
      const c=[0xcd324f,0x22a995,0xffbd59,0x9255bf][n%4]
      for(const e of sides){
        face([point(-.415,.41),point(.415,.41),point(.318,-.327,.087*e),point(0,-.603,.13*e),point(-.318,-.327,.087*e)],c)
        face([point(0,.256,.125*e),point(.17,.062,.125*e),point(0,-.216,.125*e),point(-.17,.062,.125*e)],0xffeaaf)
      }
      box(x,y+.343*size,z,.883*size,.071,.136,brass)
    }
  }
  function garland(x,z,y,yaw,w,sag,n,size,poles=0){
    local(x,z,yaw,()=>{
      const knot=i=>[w*(i/n-.5),y-sag*(1-(2*i/n-1)**2),0]
      for(let i=0;i<n;i++){
        const left=knot(i),right=knot(i+1)
        spar(left,right,.059,theme===2?0x287752:ink)
        const u=(left[0]+right[0])*.5,h=(left[1]+right[1])*.5
        const d=.648*size
        box(u,h-d,0,.054,d+.046,.054,brass)
        pendant(u,h-d,0,size,i)
      }
      if(poles)for(const e of sides){
        const u=e*w/2
        box(u,y-poles,0,.152,poles+.256,.153,ink)
        box(u,y-poles,0,.323,.49,.324,brass)
        cone(u,y+.188,0,.212,.462,.014,gold,6,2)
      }
    })
  }
  for(const e of sides){
    // Between the turrets and on the outer parapets, clear of the side doors.
    garland(7.81*e,36.681,12.53,e*.119,5.75,1.296,5,1.064)
    for(const z of [14,29])garland(19*e,z-1.91,4.887,0,6,.48,5,.637)
    garland(e*37.918,25.4,4.713,PI/2,9.38,1.02,7,1.083,4.78)
  }
  garland(0,25.184,6.426,0,9.193,1.11,7,.91,6.407)
  garland(0,-1.716,3.896,0,3.61,.362,3,.618,3.864)
  return pendant
}

export function outpost({box,local,cone,face},x,y,z,r,season){
  const cap=season===3?0xd5eeff:gold,crown=r>5
  const radius=r*(crown?.724:.619)
  if(!crown){
    cone(x,y,z,r*.69,.231,r*.627,stone,12,1)
    cone(x,y+.229,z,r*.636,.079,r*.6,brass,12)
    cone(x,y+.308,z,r*.602,.012,0,ink,12)
    cone(x,y+.325,z,r*.442,.118,r*.403,0x289aa4,12)
    cone(x,y+.443,z,r*.405,.01,0,pane,12,2)
  }
  const n=crown?22:8
  for(let j=0;j<n;j++)local(x,z,j*PI*2/n,()=>{
    if(crown){
      if(j>=14&&j<19) return
      box(0,y,-radius,.315,.656,.31,stone,1)
      box(0,y+.654,-radius,.431,.115,.414,cap)
      if(j%4===0)cone(0,y+.749,-radius,.191,.497,0,0xffdf8a,6,2)
      if(j!==13)face([[-.04,y+.487,-radius],[.292*radius,y+.487,-radius*.958],
        [.292*radius,y+.331,-radius*.958],[-.04,y+.331,-radius]],brass)
    }else{
      const z=-radius*.963
      box(0,y+.14,z,.113,.694,.13,gold)
      cone(0,y+.792,z,.172,.441,0,j%2?0xffe89d:pane,5,2)
    }
  })
}

export function hallTrim({beam,box,wall,face}){
  // The gable, clock and inner arch share the centreline of the great hall.
  for(const a of sides){
    beam(a*4.25,21.26,0,27.18,69.16,.19,gold)
    beam(a*3.22,21.63,0,26.094,69.155,.274,ink)
    beam(a*2.675,21.85,0,25.64,69.12,.129,brass)
    const x=a*10.386
    box(x,13.775,72.147,3.349,.15,.235,gold)
    for(const [w,z,c] of [[1.322,72.004,gold],[1.194,71.942,burgundy]]){
      const y=6.113-w*.94
      face([[x-w,13.76,z],[x+w,13.76,z],[x+w,y+1.444,z],[x,y,z],[x-w,y+1.444,z]],c)
    }
    for(const y of [6.695,7.045,12.919])wall(x,y,71.896,2.38,.108,gold)
    for(const b of sides){
      beam(x+b*.873,9.451,x,11.774,71.875,.151,gold)
      beam(x+b*.873,9.451,x,7.921,71.87,.151,gold)
      box(a*(8.88+b*3.546),1.46,72.356,.482,12.269,.62,stone,1)
    }
    wall(x,8.925,71.838,.226,1.926,0xffdb94,1,2)
    wall(x,9.423,71.83,1.208,.182,gold)
    for(let i=0;i<5;i++){
      const u=a*(8.412+i*1.638)
      box(u,5.86,72.132,1.138,.29,.715,stone,1)
      box(u,5.321,72.233,.346,.58,.551,ink)
    }
  }
  for(const [r,z,c,m] of [[1.506,69.117,ink,0],[1.216,69.074,gold,0],[.972,69.029,pane,2]]){
    face([[0,23.811+r,z],[.633*r,23.811,z],[0,23.811-r,z],[-.633*r,23.811,z]],c,1,m)
  }
  wall(0,23.318,68.989,.126,1.037,0xfffbe6,1,2)
  wall(0,23.721,68.981,.808,.165,0xfffbe6,1,2)
}

export function roofTrim({local,box,face,beam,cone},w,h,b,snow,id){
  const r=w*.5+.56,light=snow?0xecf6ff:gold
  for(const e of sides){
    // Gilt verge clips and two narrow leaded roof lights in the front bay.
    for(const u of [.139,.66,.932]){
      const x=e*r*u,y=b+.378-u*(b+.58-h)
      box(x,y,-.854,.186,.121,.309,light)
    }
    const p=(u,v,lift)=>[e*r*u,b+.359-u*(b+.58-h)+lift,v]
    function panel(left,right,z1,z2,lift,c,m=0){
      face([p(left,z1,lift),p(right,z1,lift),p(right,z2,lift),p(left,z2,lift)],c,1,m)
    }
    const u=.49+(id%2)*.123
    panel(u-.137,u+.137,-.047,1.193,.106,ink)
    panel(u-.114,u+.114,.024,1.12,.118,light)
    panel(u-.101,u+.101,.091,1.053,.135,id%2?0xffab5b:0x68d4ed,2)
    panel(u-.108,u+.108,.538,.627,.14,ink)
    panel(u-.009,u+.009,.05,1.084,.144,ink)
    // Rear gables are visible from the other side of Project Street.
    local(0,6,PI,()=>{
      beam(0,b+.225,e*r,h-.234,-.679,.283,ink)
      beam(0,b+.312,e*r,h-.141,-.692,.071,light)
      beam(e*w*.359,h+.133,0,b-.482,-.419,.121,ink)
      box(e*w*.237,h,-.411,.124,w*.282,.149,ink)
    })
  }
  for(const z of [-.792,6.665]){
    box(0,b+.412,z,.121,.652,.122,brass)
    cone(0,b+.803,z,.19,.441,.017,light,6)
    box(0,b+.897,z,.556,.071,.074,light)
  }
}

export function avenue({local,box,face,wall,cone,beam},season){
  const snow=season===3
  const colors=[0xea7a9a,0x39b6aa,0xda5439,0x6399f5]
  for(const a of sides){
    for(let i=0;i<20;i++){
      const y=1+.16*i,z=26+.38*i
      box(a*5,y,z,.653,.103,.38,snow?0xdaeeff:stone)
      box(a*4.61,.161*(i+1),z,.134,.012,.39,brass)
      if(i%5===2){
        box(a*5,y+.11,z,.416,.611,.431,ink)
        cone(a*5,y+.711,z,.32,.539,.028,gold,6,2)
      }
    }
    for(let j=0;j<2;j++){
      const z=5.86+j*16.01
      box(a*4.476,.023,z,.102,5.248,.107,ink)
      box(a*4.476,.074,z,.373,.661,.35,brass)
      box(a*4.476,5.132,z,.254,.177,.247,gold)
      cone(a*4.476,5.302,z,.166,.449,.011,gold,6,2)
      for(let i=0;i<8;i++){
        const d=.56*i,y=u=>4.183+.0467*u*u
        beam(a*d,y(d),a*(d+.56),y(d+.56),z,.038,ink)
        const x=a*(d+.282)
        if(i%2===0){
          wall(x,y(x)-.231,z,.042,.301,ink)
          box(x,y(x)-.363,z,.147,.219,.146,0xffd26c,2)
        }else{
          face([[x-.272,y(x-.272),z],[x+.272,y(x+.272),z],[x,y(x)-.663,z]],i===3?0xffc573:colors[season])
        }
      }
    }
    for(let i=0;i<5;i++){
      const x=a*(6.62+1.585*i)
      box(x,3.28,33.231,1.466,.172,.31,ink)
      box(x,3.451,33.231,1.294,.088,.373,brass)
      box(x,2.18,33.306,.33,1.101,.291,ink)
    }
  }
  // An eight-point compass rose inlaid in the cobbles.
  for(let i=0;i<32;i++)local(0,20.129,PI*i/16,()=>{
    box(0,.044,-2.14,.426,.012,.076,brass)
    if(i%4)return
    const l=i%8?1.49:2.315
    for(const e of sides)face([[0,.062,-.344],[e*.312,.062,-.792],[0,.062,-l]],e>0?0xc38f61:0x705065)
  })
  // Central fountain rings and polished brass studs.
  for(let i=0;i<24;i++)local(0,13,PI*i/12,()=>{
    box(0,.398,-2.982,.761,.077,.124,brass)
    if(i%3)box(0,.652,-3.092,.147,.141,.064,gold)
  })
}

// Folded paper boats drift between bridges. The birds bank on the turn,
// and the wing joints flap independently of the circular flight path.
export function campusLife({box,face},season,joint){
  const boats=season===3?[]:sides.map(a=>{
    const m=joint()
    for(const e of sides){
      face([[0,.266,-.781],[e*.354,.283,0],[e*.176,.012,.414],[e*.176,.012,-.414]],0xffe6bc,.96,m)
      face([[e*.176,.012,.414],[e*.354,.283,0],[0,.277,.786]],0xffd57a,.94,m)
      face([[0,.193,e*.482],[0,.87,-.123],[e*.077,.196,0]],a>0?0xfa7251:pane,1,m)
    }
    box(0,.05,0,.423,.172,.889,0xb45344,m)
    return {m,a}
  })
  const birds=Array.from({length:5},()=>{
    const body=joint()
    box(0,-.071,0,.186,.163,.526,0xffe7c2,body)
    box(0,.024,-.196,.186,.159,.178,0xfff5de,body)
    box(0,.071,-.313,.103,.046,.138,gold,body)
    const wings=sides.map(e=>{
      const wing=joint()
      face([[0,0,-.198],[e*.517,.142,-.101],[e*.903,.024,.195],[e*.446,.037,.176],[0,0,.133]],0xffead1,1,wing)
      face([[e*.6,.103,-.041],[e*1.023,-.082,.27],[e*.612,.04,.16]],0x684568,1,wing)
      return wing
    })
    return {body,wings}
  })
  return (t,put)=>{
    for(const {m,a} of boats){
      const u=t*.339+a*1.46
      put(m,0,a*19+1.114*cos(u),.167+.037*sin(t*4.1),21.539+4.338*sin(u),
        Math.atan2(-1.114*sin(u),-4.338*cos(u)),.065*cos(t*3),.065*sin(t*2.29))
    }
    birds.forEach(({body,wings},i)=>{
      const u=t*.158-i*.051
      const r=31+sin(2.43*i)*2.277
      const climb=Math.max(0,sin(u))
      // Climb early enough to clear the flagstaff on the west watchtower.
      put(body,0,r*cos(u),16.52+2.693*sin(2*u)+.539*i+15*climb+11*climb*climb,23+r*.73*sin(u),
        Math.atan2(-sin(u),-.73*cos(u)),.081*cos(u*2),-.221,.787+i*.061)
      const beat=.21+.608*sin(8*t+i*2.172)*Math.max(.059,cos(u*5))
      wings.forEach((wing,j)=>put(wing,body,sides[j]*.07,.041,0,0,0,sides[j]*beat))
    })
  }
}

// Narrow alleys between the shop lots turn onto the two canal paths.
// Each bridge has level landings and three risers clear of the rear walls.
export function towpaths({box,local,face},snow){
  for(const a of sides){
    for(const [z,d] of [[15.815,1.116],[23.923,1.037]]){
      box(a*10.48,-.04,z,9.544,.073,d,stone,4)
      for(const e of sides)box(a*10.533,.031,z+e*d*.473,9.31,.026,.057,brass)
    }
    for(const [start,end] of [[-1,15.16],[16.47,23.27],[24.57,25.72]]){
      box(a*5.58,.05,(start+end)*.5,.22,.1,end-start,stone,1)
    }
    box(a*15.51,-.04,20.75,1.327,.079,20.85,stone,4)
    box(a*22.48,-.04,21.5,1.407,.079,19.28,stone,4)
    for(const z of [14,29]){
      for(const e of sides)for(let i=1;i<=3;i++){
        const x=19*a+e*(3.073+i*.277)
        box(x,0,z,.283,.584-i*.139,3.396,stone,1)
        box(x,.584-i*.139,z,.284,.028,3.397,snow?0xdef0ff:0xc4917a)
      }
      local(a*19,z,0,()=>{
        for(const e of sides){
          // Inlaid curb, quatrefoil rosettes and shallow voussoirs.
          box(0,.569,e*1.683,6.32,.031,.087,ink)
          box(0,.562,e*1.57,6.33,.034,.054,brass)
          box(0,.745,e*2.045,6.263,.047,.021,brass)
          for(let j=-2;j<3;j++){
            const x=j*1.066
            for(const [r,d,col] of [[.171,2.067,ink],[.126,2.075,gold],[.068,2.081,pane]]){
              face([[x,.933+r,e*d],[x+r,.933,e*d],[x,.933-r,e*d],[x-r,.933,e*d]],col)
            }
          }
          for(let i=0;i<12;i++){
            const end=(u,h)=>[u,.112+.198*(1-u*u/6.25)+h,e*2.016]
            const x=(i-6)*.416,v=x+.408
            face([end(x,0),end(v,0),end(v,.168),end(x,.168)],i%2?stone:0x916984)
          }
          box(e*2.66,.568,0,.087,.018,3.066,brass)
          for(let j=0;j<7;j++)box(e*(.213+.34*j),.57,0,.032,.011,3.072,0x67445d)
        }
        local(0,0,PI/4,()=>{
          for(const [r,y,col] of [[.941,.57,ink],[.816,.584,brass],[.653,.598,ink],[.212,.612,pane]]){
            box(0,y,0,r,.014,r,col)
          }
        })
      })
    }
  }
}

export function bayTrim({box,beam,wall,local,light},w,h,id){
  const r=w*.5,accent=[0xa2444e,0x247573,0x594595,0x773f7c][(id-1)%4]
  // A shaded lamp over each threshold throws light onto the steps.
  light(0,2.073,-1.23,2.878,0xff983b,.789)
  box(0,2.627,-.962,.083,.46,.085,ink)
  box(0,2.399,-.962,.284,.286,.232,0xffda73,2)
  for(const y of [2.351,2.659])box(0,y,-.962,.349,.064,.276,brass)
  for(const e of sides){
    box(e*(r-.11),.01,-1.34,.286,.263,.261,stone,1)
    for(const y of [.264,2.214])box(e*(r-.11),y,-1.34,.214,.087,.206,brass)
    beam(e*(r-.116),2.02,e*(r-.64),2.59,-1.352,.083,ink)
  }
  local(0,6,PI,()=>{
    // Canal-facing flower ledges project less than the roof overhang.
    box(0,3.443,-.452,w+.232,.054,.076,brass)
    for(const e of sides){
      const x=e*w*.28
      box(x,3.754,-.481,1.565,.219,.467,0x733945,6)
      box(x,3.897,-.695,1.622,.064,.062,brass)
      for(let j=0;j<5;j++){
        const u=x+(j-2)*.267,y=3.958+.051*(j%2)
        box(u,y,-.536,.206,.189,.178,0x398265,5)
        box(u+.028,y+.143,-.559,.137,.134,.15,j%2?0xffb03f:0xf07186,5)
      }
      box(e*w*.388,.127,-.117,.135,3.1,.207,ink,6)
      beam(e*w*.388,2.473,e*w*.321,3.174,-.234,.117,ink)
      for(const i of [-1,1]){
        const u=x+i*w*.107
        box(u,4.117,-.389,.268,h-4.659,.12,accent,6)
        for(const y of [4.261,h-.729])box(u,y,-.461,.268,.048,.077,gold)
      }
      beam(0,h+2.298,e*.616,h+1.844,-.573,.089,brass)
    }
    light(0,2.116,-.474,2.56,0xffb453,.46)
    for(const [y,c] of [[h+2.75,ink],[h+2.757,brass],[h+2.766,accent]]){
      const r=c===ink?.476:c===brass?.39:.289
      const z=c===ink?-.479:c===brass?-.501:-.522
      for(const d of sides)for(const e of sides)beam(0,y+d*r,e*r,y,z,.082,c)
    }
    wall(0,h+2.681,-.524,.13,.166,pane,1,2)
  })
}
