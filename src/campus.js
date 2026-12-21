const {sin,cos,PI}=Math
const sides=[-1,1],ink=0x342145,brass=0xc47837,gold=0xffc15a,stone=0xb48ba0
const pane=0x65dffa,burgundy=0x96294c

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
      const z=5.56+j*16.31
      box(a*4.476,.023,z,.102,4.728,.107,ink)
      box(a*4.476,.074,z,.373,.661,.35,brass)
      box(a*4.476,4.612,z,.254,.177,.247,gold)
      cone(a*4.476,4.782,z,.166,.449,.011,gold,6,2)
      for(let i=0;i<8;i++){
        const d=.56*i,y=u=>3.663+.0467*u*u
        beam(a*d,y(d),a*(d+.56),y(d+.56),z,.038,ink)
        const x=a*(d+.282)
        if(i%2===0){
          wall(x,y(d)-.231,z,.042,.301,ink)
          box(x,y(d)-.363,z,.147,.219,.146,0xffd26c,2)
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
      put(body,0,r*cos(u),16.52+2.693*sin(2*u)+.539*i+26*climb*climb,23+r*.73*sin(u),
        Math.atan2(-sin(u),-.73*cos(u)),.081*cos(u*2),-.221,.787+i*.061)
      const beat=.21+.608*sin(8*t+i*2.172)*Math.max(.059,cos(u*5))
      wings.forEach((wing,j)=>put(wing,body,sides[j]*.07,.041,0,0,0,sides[j]*beat))
    })
  }
}
