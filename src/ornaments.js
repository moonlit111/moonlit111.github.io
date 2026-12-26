// Seven-cell enamel badges over the shop windows match the objects inside.
export const emblems=[
  ['1000001','1100011','1111111','1011101','1111111','0110110','0011100'],
  ['0001111','0001001','0001001','0001001','0001011','0111011','0110000'],
  ['0000000','1110111','1011101','1011101','1011101','1111111','0001000'],
  ['0011100','1100011','1001001','1011101','0101010','0100010','0011100'],
  ['0111110','1000001','1111111','1000001','1111111','1000001','0111110'],
  ['0001000','0011100','0100010','1001001','0100010','0011100','0001000'],
  ['0000011','0000011','0011000','0011000','0000000','1100000','1100000'],
  ['0011100','0100010','1111111','1101011','1111111','1111111','0111110'],
  ['0011100','0111110','0111110','0011100','0001000','0011100','0011100']
]

// A hollow, stepped bow, collar and two unequal teeth. The matching key
// in the open chest is a smaller casting of the sign on the roof.
export function brassKey({box},x,y,z,s){
  const bar=(u,v,w,h,c=0xffb633,d=2)=>box(x+u*s,y+v*s,z,w*s,h*s,d*s,c)
  for(const a of [-1,1]){
    bar(-5,a*3-1,4,2)
    bar(-5+3*a,-2,2,4)
    for(const b of [-1,1])bar(-5+a*2.15,b*2.15-.9,1.8,1.8,0xffd568)
  }
  bar(4,-.78,10.4,1.56)
  bar(4,.25,10.42,.49,0xffeb9c,2.06)
  bar(.66,-1.45,1.47,2.9,0xc97224,2.55)
  bar(8.15,-3.69,1.82,3.01)
  bar(4.96,-2.61,1.7,1.93)
}

export function shopTrim({box,face,beam},id,h,w,fabric,snow){
  const brass=0xe5a555,bronze=0x834330,oak=0x4e2a36
  // Panelled door, hinge plates and fanlight leading.
  for(let i=-2;i<3;i++)box(i*.213,.44,-.357,.184,.844,.044,i%2?0x6e3944:0x7a4242,6)
  for(const y of [.58,1.21]){
    box(-.369,y,-.394,.436,.072,.062,bronze)
    box(-.489,y-.008,-.444,.091,.093,.035,brass)
  }
  for(const e of [-1,1]){
    box(e*.687,.21,-.353,.124,2.06,.175,oak,6)
    beam(0,2.59,e*.66,2.16,-.435,.081,brass)
  }
  if(!id)return
  const y=h+w*.453
  function plate(r,z,col){
    face(Array.from({length:8},(_,j)=>{
      const a=(j+.5)*Math.PI/4
      return [r*Math.sin(a),y+r*Math.cos(a),z]
    }),col)
  }
  plate(.807,-.553,oak)
  plate(.751,-.577,brass)
  plate(.668,-.596,0x2b2040)
  const symbol=emblems[id-1]
  symbol.forEach((row,j)=>[...row].forEach((v,i)=>{
    if(v==='1')box((i-3)*.127,y+(2.5-j)*.127,-.623,.122,.121,.062,0xffdc94,2)
  }))
  for(const e of [-1,1]){
    const x=e*w*.307
    // Small glazed apothecary bottles and corks in both display bays.
    for(let k=0;k<3;k++){
      const u=x+(k-1)*.426,t=.292+.134*((k+id)%3)
      box(u,.655,-.591,.23,t,.163,[0x399a9b,0x864fb0,0xce4a44][(k+id)%3])
      box(u,.655+t,-.591,.11,.097,.098,bronze)
      box(u,.734,-.685,.145,.102,.025,0xffdb91)
    }
    for(let k=0;k<4;k++){
      const u=e*(w*.5-.06),v=.55+k*.67
      box(u,v,-.375,.292,.083,.138,brass)
    }
    // Pendant brackets and short chains below the canopy.
    const u=e*(w*.5-.27)
    box(u,2.29,-1.51,.082,.56,.083,bronze)
    box(u,2.275,-1.51,.19,.132,.19,brass)
    box(u,2.01,-1.51,.17,.27,.17,snow?0xc9faff:fabric)
  }
}

export function clockTrim({box,beam},x,y,z,r){
  for(let i=0;i<60;i++){
    const a=i*Math.PI/30,major=i%5===0
    const pt=k=>[x+r*k*Math.sin(a),y+r*k*Math.cos(a)]
    beam(...pt(major?.86:.945),...pt(1.024),z-.158,major?.112:.061,major?0xffefb0:0xaa6144)
    if(major){
      const [u,v]=pt(1.16)
      box(u,v-.11,z-.095,.22,.22,.176,i%15===0?0x82eeff:0xe5aa53,2)
    }
  }
}
