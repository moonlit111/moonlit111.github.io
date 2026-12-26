// The four ports share the outdoor mesh, lighting, weather and picking pass.
// Angles are measured about Y. The camera looks down the avenue, along +Z.
export const islands=[
  {id:40,key:'mill',name:'麦风岛',icon:'mill',x:-53,z:9,y:2.8,r:7.3,yaw:.32,tilt:.38,aim:4.2,span:26},
  {id:41,key:'tree',name:'星愿树庭',icon:'spring',x:-31,z:65,y:8.5,r:7.2,yaw:-.42,tilt:.51,aim:3.1,span:24},
  {id:42,key:'post',name:'云端邮局',icon:'balloon',x:29,z:70,y:9,r:6.7,yaw:.32,tilt:.49,aim:6.4,span:30},
  {id:43,key:'port',name:'潮汐灯塔',icon:'beacon',x:55,z:9.5,y:1.9,r:7.1,yaw:-.37,tilt:.43,aim:4.5,span:28}
]

const {PI,sin,cos}=Math,tau=PI*2
const sides=[-1,1]
const ink=0x302041,wood=0x633442,oak=0x975037,brass=0xc77a36,gold=0xffbf54
const cream=0xffe2aa,pearl=0xfff5d4,lamp=0xffda72,blue=0x294480,teal=0x1b938c
const jade=0x16646b,red=0xc7304d,slate=0x525583,stone=0x967993,ice=0xe6f6ff

// Dress the edges with trails of leaves and berries attached at the actual
// shoreline. No random calls here, so the other lots keep their seed.
export function tendrils({box,spar},x,y,z,season,index){
  const leaves=[0x8dc653,0x299169,0xbf4541,0x44799c][season]
  const tip=[0xff90c0,0xd8ed65,0xffc537,0xb6f5ff][season]
  const length=4+index%5,dx=.12*sin(index),dz=.15*cos(index)
  for(let j=0;j<length;j++){
    const u=x+dx*sin(j),v=z+dz*sin(j),h=y+.21-.45*j,side=j%2?-1:1
    spar([u,h,v],[x+dx*sin(j+1),h-.45,z+dz*sin(j+1)],.085,jade)
    box(u+side*.15,h-.36,v,.38,.35,.36,j%3===1?tip:leaves,5)
  }
}

export function archipelago(g,season){
  const {local,island,level,box,cone,face,beam,light,spar,interactive,arch,wall,pendant}=g
  const snow=season===3
  // Polygonal terraces use the exact rim of the cylinder beneath them.
  function base(x,y,z,r,h,c,n=12,trim=c,m=0){
    cone(x,y,z,r,h,r,c,n,m)
    cone(x,y+h,z,r,0,0,trim,n,m)
  }
  function rail(radius,y,a,b,n,tall=.95){
    let last
    for(let i=0;i<=n;i++){
      const t=a+(b-a)*i/n,x=radius*sin(t),z=-radius*cos(t)
      if(i!==n || b-a!==tau){
        box(x,y,z,.135,tall,.135,wood,6)
        box(x,y+tall,z,.212,.102,.212,snow?ice:gold)
        // Mount the selected school decorations on the outward face of
        // every other railing. They stay attached when viewed from behind.
        if(pendant && !(i%2))local(x,z,t,()=>{
          box(0,y+tall*.823,-.096,.089,.084,.257,brass)
          pendant(0,y+tall*.744,-.201,.73,i/2)
        })
      }
      if(last)for(const h of [.36,.84])spar([last[0],y+h*tall,last[1]],[x,y+h*tall,z],.094,h>.5?oak:brass,6)
      last=[x,z]
    }
  }
  function chest(x,y,z,s,ribbon){
    box(x,y,z,s,s*.81,s*.87,oak,6)
    for(const a of sides)box(x,y+s*(a>0?.68:0),z,s*1.03,.127*s,s*.9,wood)
    box(x,y,z,s*.137,s*.845,s*.923,ribbon)
    box(x,y+.713*s,z,s*1.05,s*.134,s*.15,ribbon)
    box(x,y+.48*s,z-.47*s,.24*s,.227*s,.048,gold)
  }
  function lampPost(x,z,h){
    box(x,0,z,.18,h,.18,wood,6)
    box(x,0,z,.4,.35,.4,stone,1)
    for(const t of [h,h+.65])box(x,t,z,.63,.11,.63,ink)
    box(x,h+.109,z,.47,.55,.47,lamp,2)
    cone(x,h+.75,z,.54,.44,.06,snow?ice:jade,6)
  }
  function flowers(x,z,count,spread){
    const hue=[[0xf36c93,0xffb5d6],[0xffae24,0xffed67],[0xff6426,0xffbc58],[0xb9e7ff,0xf5fdff]][season]
    for(let j=0;j<count;j++){
      const t=j*2.4,r=Math.sqrt(j/count)*spread,u=x+r*cos(t),v=z+r*sin(t)
      const h=.23+.163*(1+sin(j*5))
      box(u,-.03,v,.14,h,.15,season===2?brass:jade,5)
      box(u,h-.092,v,.287,.257,.242,hue[j%2],5)
    }
  }
  function entry(z,floor,steps){
    // Recess the frame into the taper so the upper arch meets the wall.
    arch(0,floor-.03,z,1.62,2.55,ink,0,.64)
    arch(0,floor,z-.035,1.36,2.31,oak,6)
    arch(0,floor+1.26,z-.052,.88,.864,lamp,2)
    wall(0,floor+1.23,z-.068,.09,.9,wood)
    for(const y of [.29,1.09,1.652])box(0,floor+y,z-.066,1.25,.081,.082,wood)
    box(.38,floor+.738,z-.138,.183,.18,.152,gold)
    for(let j=0;j<steps;j++)box(0,0,z-.17-j*.324,2.1-j*.08,floor*(1-j/steps),.48,stone,1)
  }
  function mill(){
    base(0,-.1,0,2.88,.42,slate,12,snow?ice:stone,1)
    cone(0,.32,0,2.52,8.44,1.64,cream,12,1)
    for(const [y,r,c] of [[.29,2.59,wood],[2.98,2.32,red],[3.52,2.29,wood],[8.36,1.85,wood]]){
      cone(0,y,0,r,.228,r-.02,c,12,6)
    }
    entry(-2.51,.354,3)
    for(let i=0;i<12;i++)local(0,0,i*PI/6,()=>{
      if(i%2===0){
        if(i){
          arch(0,1.258,-2.356,.86,1.276,ink,0,.29)
          arch(0,1.32,-2.39,.629,1.073,lamp,2)
          box(0,1.164,-2.34,1.033,.144,.278,wood)
        }
        arch(0,5.1,-1.99,.91,1.77,ink,0,.342)
        arch(0,5.17,-2.036,.67,1.57,lamp,2)
        box(0,5.127,-2.1,.087,1.606,.072,oak)
        box(0,5.936,-2.105,.755,.079,.074,oak)
        box(0,5.009,-2.005,1.058,.163,.387,wood)
      }
      spar([.585,4.03,-2.108],[.41,8.72,-1.621],.163,oak,6)
      spar([0,3.11,-2.162],[0,3.93,-2.91],.148,wood)
    })
    base(0,3.79,0,3.13,.272,wood,12,oak,6)
    rail(2.93,4.054,0,tau,16,.804)
    base(0,8.552,0,2.334,.28,ink)
    cone(0,8.832,0,2.4,.49,2.07,snow?ice:red,12,3)
    cone(0,9.318,0,2.08,2.52,.19,snow?0xa2b7eb:0xb43056,12,3)
    cone(0,9.42,0,2.063,.138,1.982,gold,12)
    box(0,11.664,0,.136,1.38,.136,brass)
    box(0,12.645,0,1.52,.099,.127,gold)
    face([[.715,12.31,0],[1.179,12.67,0],[.715,13,0]],gold)
    // Give the millstone a real axle with room for the sails to clear the balcony.
    box(0,7.838-.204,-2.42,.424,.408,2.181,wood)
    for(const a of sides){
      rail(5.36,0,a*.4,a*2.24,8)
      for(let j=0;j<4;j++)box(a*3.66,0,1.15*(j-1.5),1.91,.17,1.07,snow?ice:0x975139,6)
      for(let j=0;j<6;j++)for(let i=0;i<3;i++){
        const x=a*(3.09+i*.556),z=(j-2.5)*.657,h=.417+.137*sin(i+4*j)
        box(x,.17,z,.088,h,.08,season===2?brass:0x458c48,5)
        for(const d of sides)box(x+.076*d,h+.054*d,z,.202,.314,.217,
          snow?ice:season===2?gold:season===1?0x92cb42:0xff86ad,5)
      }
      flowers(a*2.44,-3.15,13,1.04)
    }
    chest(-1.69,.01,-4.27,.88,brass)
    lampPost(1.43,-4.32,1.754)
  }
  function beacon(){
    base(0,-.08,0,3.19,.386,slate,16,snow?ice:stone,1)
    base(0,.305,0,2.51,.41,ink,16)
    for(let j=0;j<5;j++){
      const y=.715+j*1.826,r=2.386-j*.184
      cone(0,y,0,r,1.826,r-.184,j%2?pearl:teal,16,1)
      cone(0,y,0,r+.075,.115,r+.07,j%2?gold:jade,16)
    }
    entry(-2.478,.751,4)
    for(let j=0;j<8;j++)local(0,0,j*PI/4,()=>{
      if(j%2===0)for(const y of [4.814,8.392]){
        const z=-2.463+.101*(y-.71)
        box(0,y,z+.142,.67,1.046,.535,ink)
        box(0,y+.104,z-.128,.445,.819,.053,lamp,2)
        box(0,y+.49,z-.157,.51,.091,.056,brass)
      }
      spar([0,8.981,-1.439],[0,10.059,-2.404],.214,jade)
    })
    base(0,9.832,0,2.705,.48,ink,16,brass)
    rail(2.478,10.31,0,tau,16,1.023)
    base(0,10.31,0,1.61,.341,jade)
    // The lantern room is open between its mullions, with rotating optics.
    for(let j=0;j<8;j++)local(0,0,j*PI/4,()=>box(0,10.65,-1.445,.121,2.51,.122,ink))
    base(0,10.654,0,.774,2.46,lamp,12,pearl,2)
    for(let j=0;j<6;j++)cone(0,10.793+j*.373,0,.811,.066,.804,pearl,12,2)
    base(0,13.125,0,1.901,.265,ink)
    cone(0,13.39,0,1.966,.177,1.851,gold,12)
    cone(0,13.566,0,1.856,1.245,.397,snow?ice:jade,12,3)
    cone(0,14.81,0,.407,.363,.138,brass,8)
    box(0,15.118,0,.148,.784,.144,ink)
    cone(0,15.87,0,.245,.523,0,gold,6,2)
    light(0,11.85,0,5.7,0xffad46,1.45)
    // Timber landing, cleats, cargo and twin stairs.
    for(const a of sides){
      box(a*3.13,-.486,-4.973,.404,.468,3.69,wood,6)
      for(const z of [-3.533,-6.415]){
        box(a*3.151,-.81,z,.373,1.78,.393,oak,6)
        for(const y of [.419,.568,.92])box(a*3.151,y,z,.411,.085,.433,cream)
      }
      flowers(a*3.872,.823,15,1.252)
      rail(5.666,0,a*1.215,a*2.965,7)
    }
    for(let j=0;j<9;j++)box(0,-.035,-3.46-.382*j,6.737,.232,.371,j%2?oak:0xb26038,6)
    chest(2.49,.194,-4.343,1.12,red)
    chest(1.426,.194,-4.023,.947,gold)
    chest(2.33,1.134,-4.336,.663,teal)
    lampPost(-4.15,-2.212,2.034)
  }
  function tree(){
    const palette=[
      [0xb84487,0xef7bb0,0xffb9cd,0xffeaeb],[0x165873,0x209886,0x80d668,0xdfec80],
      [0x8c286a,0xc84778,0xfc7f86,0xffce78],[0x5163a7,0x8ebdfa,0xcee4ff,0xf4fcff]
    ][season]
    base(0,-.094,0,3.03,.283,stone,16,slate,1)
    base(0,.189,0,2.68,.215,brass,16,snow?ice:jade)
    cone(-.68,.387,1,1.094,3.57,.675,wood,8,6)
    spar([-.68,3.7,1],[.566,6.394,1.37],1.095,wood,6)
    spar([.474,6.1,1.37],[-.507,8.89,.789],.8,oak,6)
    // Broad bough over the swing. The bearings stay fixed as the seat moves.
    spar([-.425,4.65,.992],[-2.32,6.02,-1.798],.55,wood,6)
    spar([-2.34,6,-1.81],[2.87,6,-1.81],.411,wood,6)
    for(let j=0;j<9;j++){
      const a=j*tau/9
      spar([-.66,1.68,.9],[-.43+cos(a)*2.154,.365,.664+sin(a)*1.596],.413,wood,6)
    }
    const groups=[[-3.93,6.64,.2],[-2.857,7.53,2.73],[2.117,7.42,3.48],[4,6.41,1],
      [3.548,6.74,-1.814],[-2.94,7.49,-2.36],[.971,7.79,-2.337],[.019,8.6,1.973],[-.63,9.39,-.128]]
    groups.forEach(([x,y,z],i)=>{
      spar([.167,5.711,1.18],[x,y+.411,z],.476,wood,6)
      for(let j=0;j<8;j++){
        const a=2.4*j+i,r=1.351+.46*sin(j*7+i*3),h=j*.211
        const u=x+1.237*cos(a),v=z+1.13*sin(a)
        box(u,y+h-.45,v,r*1.573,1.142,r*1.425,palette[j<2?0:j<5?1:2],5)
        box(u+.267,y+h+.36,v-.465,r*.873,.608,r*.852,palette[j<4?1:3],5)
      }
      box(x,y+.21,z,2.45,1.97,2.341,palette[2],5)
      if(i===7||i===8)return
      const len=1.563+.91*(1+sin(i*4)),low=y-len
      box(x,low,z,.052,len+.64,.048,gold)
      const pt=(u,v)=>[x+u,low+v,z]
      face([pt(0,.531),pt(.138,0),pt(0,-.531),pt(-.138,0)],lamp,1,2)
      face([pt(0,.127),pt(.389,0),pt(0,-.127),pt(-.389,0)],pearl,1,2)
    })
    for(const a of sides){
      rail(5.221,0,a*.79,a*2.71,8)
      flowers(a*3.657,-1.85,23,1.21)
      flowers(a*2.814,2.667,14,.879)
      lampPost(a*3.231,-3.583,1.379)
    }
    for(let i=0;i<4;i++)box(.27,.005,-3.27-.58*i,1.577,.154,.525,stone,1)
    light(.32,3.456,-2.019,5.2,0xff8c62,1.132)
  }
  function post(){
    base(0,-.118,0,3.342,.334,slate,16,wood,6)
    base(0,.216,0,3.079,.1,brass,16,oak,6)
    for(let i=0;i<12;i++)local(0,0,i*PI/6,()=>{
      box(0,.318,-2.77,.489,.038,.215,gold)
      if(i%3===0)box(0,.341,-2.77,.23,.221,.168,lamp,2)
    })
    for(const a of sides){
      rail(5.157,0,a*.954,a*2.764,7)
      flowers(a*3.758,1.844,14,.938)
      lampPost(a*4.172,-1.622,2.192)
    }
    // Postbox with a sloped cap, raised flag and a wax-sealed envelope.
    local(-2.78,-3.141,.236,()=>{
      box(0,0,0,.326,1.137,.33,wood,6)
      box(0,1.01,0,1.515,1.317,1.01,red)
      box(0,2.322,0,1.742,.159,1.239,gold)
      box(0,2.48,0,1.449,.151,.97,red)
      box(0,2.628,0,1.162,.152,.81,red)
      box(0,2.01,-.527,1.12,.156,.124,ink)
      box(0,1.243,-.526,.945,.612,.067,pearl)
      for(const a of sides)beam(a*.471,1.848,0,1.471,-.571,.051,oak)
      box(0,1.397,-.59,.157,.172,.062,red)
      box(.83,1.509,0,.142,1.814,.136,brass)
      box(1.124,2.966,0,.725,.39,.146,red)
    })
    chest(2.88,0,-2.856,1.441,teal)
    chest(1.514,0,-3.43,1.089,red)
    chest(2.854,1.202,-2.887,.887,cream)
    for(let j=0;j<4;j++)box(.142,0,-3.481-j*.551,1.126,.069,.529,stone,1)
    light(0,4.3,0,5.41,0xff9b37,1.3)
  }
  const build={mill,port:beacon,tree,post}
  for(const port of islands)interactive(port.id,()=>{
    const {x,y,z,r,key}=port
    island(x,z,r,r*.902,y,r*1.238)
    level(x,y,z,()=>build[key]())
  })
}

// These props use the same pose texture as the pedestrians. Keep the entire
// assembly on one joint where possible, including fittings and fabric.
export function islandLife({face,box,cone,spar},joint){
  const [mill,tree,post,port]=islands
  const rotor=joint(mill.id),swing=joint(tree.id),lens=joint(port.id,2)
  const balloon=joint(post.id),burner=joint(post.id,2),boat=joint(port.id)
  for(let i=0;i<4;i++){
    const a=i*PI/2
    const pt=(u,v,z=0)=>[u*cos(a)-v*sin(a),v*cos(a)+u*sin(a),z]
    const panel=(u,v,l,h,z,c)=>face([pt(u,l,z),pt(v,l,z),pt(v,h,z),pt(u,h,z)],c,1,rotor)
    spar(pt(0,.367),pt(0,5.413),.19,wood,rotor)
    panel(.065,1.046,1.416,5.334,0,cream)
    for(const h of [1.428,4.615,5.093])panel(.066,1.047,h,h+.229,-.022,red)
    for(let j=0;j<6;j++)spar(pt(-.21,1.366+.8*j,-.065),pt(1.096,1.366+.8*j,-.065),.08,oak,rotor)
    spar(pt(1.041,1.291),pt(1.041,5.422),.094,wood,rotor)
    spar(pt(.55,1.341,.047),pt(.55,5.381,.047),.062,brass,rotor)
  }
  box(0,-.428,0,.862,.856,.589,wood,rotor)
  box(0,-.292,-.31,.572,.584,.271,brass,rotor)
  box(0,-.171,-.476,.333,.331,.139,gold,rotor)
  for(const a of sides){
    box(a*1.032,-4.444,0,.072,4.46,.071,brass,swing)
    for(let j=0;j<4;j++)box(a*1.032,-1.086-j*.772,0,.151,.223,.136,j%2?gold:teal,swing)
    box(a*1.03,-4.453,0,.163,.195,1.047,brass,swing)
    box(a*.44,-4.213,.244,.236,.267,.198,cream,swing)
  }
  box(0,-4.505,0,2.432,.242,.918,wood,swing)
  box(0,-4.272,0,2.27,.106,.907,red,swing)
  // The reflector and its Fresnel ribs revolve inside the fixed gallery.
  for(let j=0;j<6;j++){
    const pt=(k,y)=>[1.272*sin(.312*(k-3)),y,1.272*cos(.312*(k-3))]
    face([pt(j,-1.034),pt(j+1,-1.034),pt(j+1,1.034),pt(j,1.034)],j%2?0xff9941:0xffcf67,1,lens)
  }
  for(let j=0;j<5;j++)box(0,-.789+j*.351,-1.102,.869,.172,.121,pearl,lens)
  airMail({box,face,cone,spar},balloon,burner)
  skiff({box,face,spar},boat)
  return (t,put)=>{
    put(rotor,0,mill.x,mill.y+7.838,mill.z-3.588,0,0,.582+t*.503)
    put(swing,0,tree.x+.237,tree.y+6,tree.z-1.81,0,.218*sin(.931*t))
    put(balloon,0,post.x+.317*sin(t*.395),post.y+1.367+.329*cos(t*.84),post.z,.046*sin(t*.459),0,.034*sin(t*.597))
    put(burner,balloon,0,3.491,0,0,0,0,.948+.094*sin(t*6.137))
    put(lens,0,port.x,port.y+11.914,port.z,-t*.639)
    put(boat,0,port.x-.54,port.y+.256+.214*sin(1.096*t),port.z-8.197,.059*sin(t*.42),.046*cos(t*1.039),.044*sin(t*.812))
  }
}

function airMail({box,face,cone,spar},hull,flame){
  const pack=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,hull)
  // Sixteen stitched gores between the burner collar and the crown.
  const profile=[[1.012,4.184],[1.64,5.213],[3.074,6.947],[4.104,9.174],
    [4.353,10.879],[4.153,12.316],[3.252,13.778],[1.942,14.718],[.563,15.071]]
  const point=(i,[r,y],rise=0)=>[sin(i*PI/8)*(r+rise),y,-cos(i*PI/8)*(r+rise)]
  for(let i=0;i<16;i++){
    const color=[0xd2324d,cream,0xe54f40,pearl][i%4]
    for(let j=1;j<profile.length;j++){
      const a=profile[j-1],b=profile[j]
      const col=j===1?jade:j===2||j===7?i%2?gold:red:color
      face([point(i,a),point(i+1,a),point(i+1,b),point(i,b)],col,.87+.173*cos(i*PI/8+.66),hull)
      if(i%2===0)spar(point(i,a,.034),point(i,b,.034),.064,brass,hull)
    }
    const u=point(i,profile[3],.082),v=point(i+1,profile[3],.082)
    const m=point(i+.5,[3.834,8.129])
    face([u,v,m],i%2?blue:teal,1,hull)
    spar(u,m,.086,gold,hull)
    spar(v,m,.086,gold,hull)
    pack(m[0],m[1]-.203,m[2],.148,.242,.149,gold)
  }
  cone(0,15.052,0,.708,.431,0,gold,16,hull)
  cone(0,4.114,0,1.113,.212,1.164,brass,16,hull)
  cone(0,0,0,.178,1.069,.425,0xffd847,8,flame)
  pack(0,3.351,0,1.327,.217,1.293,ink)
  for(const e of sides)for(const a of sides){
    spar([1.287*e,1.107,.86*a],[.723*e,3.462,.62*a],.084,wood,hull)
    spar([.723*e,3.462,.62*a],[.747*e,4.315,.694*a],.092,brass,hull)
    pack(1.314*e,.09,.883*a,.151,1.127,.148,wood)
  }
  pack(0,0,0,2.82,.163,1.927,wood)
  for(let j=0;j<5;j++){
    for(const a of sides){
      pack(0,.158+.207*j,.89*a,2.603,.195,.141,j%2?brass:oak)
      pack(1.316*a,.158+.207*j,0,.141,.195,1.742,j%2?brass:oak)
    }
  }
  pack(0,1.16,0,2.92,.178,2.021,wood)
  pack(0,.233,-.99,1.241,.834,.097,blue)
  pack(0,.56,-1.052,.78,.156,.051,gold)
  pack(0,.324,-1.051,.168,.641,.052,gold)
  // A long-eared postmaster peeks over the basket in brass goggles.
  pack(0,1.308,-.384,1.097,.986,.727,pearl)
  pack(0,1.342,-.715,1.213,.218,.36,red)
  pack(0,1.762,-.786,1.214,.149,.077,wood)
  for(const e of sides){
    pack(e*.334,2.245,-.29,.277,.85,.323,pearl)
    pack(e*.334,2.337,-.466,.139,.631,.054,0xff878e)
    pack(e*.247,1.687,-.818,.434,.357,.141,gold)
    pack(e*.247,1.749,-.912,.312,.253,.074,ink)
    pack(e*.247+.046,1.891,-.962,.101,.091,.048,ice)
    pack(e*.509,1.289,-.972,.268,.231,.287,pearl)
  }
  pack(0,1.596,-.862,.151,.095,.064,red)
}

function skiff({box,face,spar},boat){
  const rim=[[-2.868,.88,.027],[-2.161,.57,.748],[-1.463,.411,.914],
    [1.415,.441,.901],[2.268,.614,.622],[3.158,1.256,.026]]
  for(const e of sides){
    const point=(i,v)=>{
      const [x,y,z]=rim[i]
      return [x*(1-.273*v),y-v*(y+.51),e*z*(1-.837*v)]
    }
    const opposite=([x,y,z])=>[x,y,-z]
    for(let j=0;j<rim.length-1;j++){
      for(const a of [0,.238,.389]){
        const b=a===0?.238:a===.238?.389:1
        face([point(j,a),point(j+1,a),point(j+1,b),point(j,b)],a===0?teal:a===.238?gold:wood,1,boat)
        if(j===0){
          const k=e<0?0:rim.length-1,p=point(k,a),q=point(k,b)
          face([p,q,opposite(q),opposite(p)],wood,1,boat)
        }
      }
      if(e>0){
        const p=point(j,1),q=point(j+1,1)
        face([p,q,opposite(q),opposite(p)],wood,.74,boat)
      }
      spar(point(j,0),point(j+1,0),.09,gold,boat)
      const center=j=>[rim[j][0],rim[j][1],0]
      face([point(j,0),point(j+1,0),center(j+1),center(j)],oak,1,boat)
    }
    spar([-.39,4.983,0],[e*2.194,.623,0],.037,brass,boat)
  }
  box(-.391,.4,0,.135,5.064,.129,wood,boat)
  box(-.278,1.074,0,4.12,.111,.129,brass,boat)
  // Curved silk, edged with vermilion. Both sails meet at the mast.
  for(const e of sides)for(let i=0;i<6;i++){
    const pt=(j,u)=>{
      const t=j/6
      return [-.39+e*(.103+u*(.074+(1-t)*1.986)),1.265+3.316*t,-.082-.432*sin(PI*t)*(.6+.4*u)]
    }
    face([pt(i,0),pt(i,1),pt(i+1,1),pt(i+1,0)],i===0||i===4?red:e>0?pearl:cream,1,boat)
  }
  face([[-.41,5.38,0],[-1.752,5.08,0],[-.41,4.844,0]],red,1,boat)
}
