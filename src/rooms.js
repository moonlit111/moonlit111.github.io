import {resident} from './residents.js'

// Width, depth and wall height. The workbenches stay at their real scale.
export const dimensions={
  beads:[9,7,5.75], piano:[12,8,7.5], deskmate:[9,9.5,6.25],
  aegis:[11.5,7,6], sql:[10,8.5,8], pinball:[12.5,10,6.5],
  gomoku:[9.5,7.5,5.5], harmony:[13,8,7]
}

// The anchor is shared with the head and hand animation in the renderer.
export const seats={
  beads:[-.38,.65,Math.PI,1],piano:[.68,2.54,Math.PI-.07,1],
  deskmate:[.42,1.72,Math.PI,1],sql:[.42,1.72,Math.PI,1],
  aegis:[.42,1.72,Math.PI,1],pinball:[.01,.22,Math.PI-.22,0],
  gomoku:[.21,.75,Math.PI-.06,.4],harmony:[-1.42,4.73,.36,0]
}
export const roles=['beads','piano','deskmate','aegis','sql','pinball','gomoku','harmony']
// Cutaway rooms are built entirely from geometry in local units. The open
// sides face +X and -Z. A project may place props anywhere on the work floor.
export function makeRoom(id,g){
  const {box,cone,arch,wall,local,face,beam,rand,pick}=g
  const {sin,cos,PI}=Math
  const dark=0x291832,oak=0x784132,maple=0xbe7445,edge=0x532c36,gold=0xf5ab46,
        paper=0xffdfa1,milk=0xfff3d9,brass=0xc87b32,blue=0x57ddfb
  const colors=[0xd64b66,0x762e68,0x29837d,0x3058a4,0x26806c,0x963c8c,0xac323d,0xa84841]
  const timber=[0x9d5034,0x67313a,0x7d463c,0x44405d,0x744038,0x4e3059,0x723031,0xbd6f46]
  const index=roles.indexOf(id)
  const accent=colors[index],trim=timber[index]
  const books=[0x269683,0xb33f4a,0x4768a1,0x9a5aaa,0xb47549,0x638d44,0xd78f32]
  function cylinder(x,y,z,r,h,color,n=12,m=0){
    cone(x,y,z,r,h,r,color,n,m)
    cone(x,y+h,z,r,.002,0,color,n,m)
  }
  function plant(x,y,z,f){
    cone(x,y,z,.29*f,.55*f,.4*f,0xb75439,10)
    cylinder(x,y+.5*f,z,.44*f,.12*f,0xf4824a)
    cylinder(x,y+.615*f,z,.36*f,.023*f,edge)
    for(let i=0;i<14;i++){
      const b=i*PI/7,dx=.46*sin(b),dz=.46*cos(b)
      const h=(.3+rand()*.65)*f
      const col=pick([0x45875b,0x329e71,0x66b653,0xabc957])
      for(let j=0;j<4;j++)box(x+dx*j*f*.33,y+f*.62+h*.22*j,z+dz*j*f*.33,.19*f,.28*h,.19*f,col)
      if(i%3===0)box(x+dx*f,y+f*.61+h,z+dz*f,.14*f,.14*f,.14*f,pick([gold,0xe65b61,milk]))
    }
  }
  function table(x,z,w,d,y=1.36){
    box(x,y-.22,z,w-.19,.18,d-.19,edge)
    box(x,y-.12,z,w,.12,d,trim)
    for(let i=0;i<7;i++)box(x,y,z+d*((i+.5)/7-.5),w,.045,d/7-.009,i%2?maple:0xb46a3c)
    for(const a of [-1,1])for(const b of [-1,1]){
      const u=x+a*(w/2-.22),v=z+b*(d/2-.23)
      box(u,.06,v,.17,y-.16,.19,trim)
      for(const h of [.11,y-.34])box(u,h,v,.21,.08,.23,brass)
    }
  }
  function stool(x,z,width=1.3,back=false){
    table(x,z,width,.93,.74)
    box(x,.78,z,width-.03,.18,.91,accent)
    box(x,.94,z,width-.13,.06,.82,accent)
    if(back){
      for(const a of [-1,1])box(x+a*width*.42,.55,z-.46,.1,1.43,.12,trim)
      box(x,1.46,z-.46,width,.46,.12,trim)
      box(x,1.55,z-.54,width*.7,.22,.07,accent)
    }
  }
  function scroll(x,y,z,w,h){
    box(x,y,z,w,h,.03,paper)
    for(const b of [y,y+h])box(x,b,z,w+.14,.077,.09,oak)
    for(let i=0;i<5;i++)wall(x-.08*w,y+h*(.2+i*.14),z-.018,w*(i%2?.55:.68),.018,oak)
  }
  function shelf(x,y,z,w,rows){
    box(x,y,z+.23,w,rows*.84,.15,edge)
    for(const a of [-1,1])box(x+a*w/2,y,z,.12,rows*.84+.12,.66,trim)
    for(let i=0;i<=rows;i++){
      const h=y+i*.84
      box(x,h,z,w+.22,.105,.72,trim)
      box(x,h+.07,z-.37,w+.23,.034,.035,brass)
      if(i===rows)break
      for(let u=-w*.5+.15;u<w*.5-.09;u+=.18){
        const height=.42+rand()*.27
        box(x+u,h+.108,z,.158,height,.43,pick(books))
        for(const py of [.19,height+.02])wall(x+u,h+py,z-.22,.13,.024,paper)
      }
    }
  }
  function lamp(x,y,z){
    cylinder(x,y,z,.23,.1,brass)
    cylinder(x,y+.08,z,.043,.66,oak)
    cone(x,y+.68,z,.44,.47,.21,0xffb33e,10,2)
    cylinder(x,y+1.14,z,.23,.06,brass)
    cylinder(x,y+.64,z,.44,.04,brass)
    box(x,y+1.2,z,.085,.12,.085,gold)
  }
  function cabinet(x,z,w,n,rows){
    box(x,0,z,w,rows*.56+.07,1.16,edge)
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
      const u=x+w*((i+.5)/n-.5)
      box(u,j*.56+.085,z-.59,w/n-.075,.48,.12,trim)
      box(u,j*.56+.29,z-.7,.27,.11,.11,gold)
    }
    const h=rows*.56+.05
    box(x,h,z,w+.14,.13,1.31,maple)
    return h+.13
  }
  // Oak planks on a mitred foundation, with brass pins.
  const [width,depth,height]=dimensions[id]
  const midX=width*.5-4.5,midZ=7-depth*.5,right=width-4.5,front=7-depth
  box(midX,-.52,midZ,width+.52,.47,depth+.56,edge,6)
  box(midX,-.4,midZ,width+.57,.076,depth+.6,brass)
  box(midX,-.29,midZ,width+.65,.23,depth+.7,trim,6)
  const rows=Math.ceil(depth/.45)
  for(let i=0;i<rows;i++){
    const d=depth/rows,z=front+d*(i+.5)
    let u=-4.5
    while(u<right-.001){
      const l=Math.min(right-u,1.7+rand()*2.2)
      box(u+l/2,-.06,z,l-.016,.077,d-.015,pick([0x985434,0x985338,0xa95d37,0x8e4c35,0xaa6242]),6)
      if(l>.35)for(const e of [-1,1])box(u+l/2+e*(l/2-.12),.018,z,.038,.006,.04,edge)
      u+=l
    }
  }
  for(const z of [front-.135,7.135])box(midX,-.08,z,width+.57,.16,.27,oak,6)
  for(const x of [-4.64,right+.14])box(x,-.08,midZ,.27,.16,depth+.16,oak,6)
  function panel(w){
    box(0,0,.12,w,height,.26,[0xab6859,0x73456b,0x548984,0x393e68,0x535f68,0x46316c,0xc79962,0xa8744c][index])
    for(let i=0;i<w*2;i++){
      const x=-w/2+.25+i*.5
      box(x,0,-.06,.475,1.36,.1,trim)
      for(let j=0;j<(height-2.25)/.78;j++){
        const y=1.85+j*.78+(i%2)*.34
        wall(x,y,-.021,.028,.14,0xe3aa71)
        wall(x,y+.054,-.022,.088,.034,0xe3aa71)
      }
    }
    for(const y of [.08,1.26,height-.35,height-.03]){
      box(0,y,-.08,w+.1,.18,.19,edge)
      box(0,y+.15,-.18,w+.13,.04,.056,brass)
    }
    for(const i of [-1,1]){
      box(i*w*.5,0,0,.29,height+.23,.33,edge,6)
      for(const y of [.15,1.19,height-.49,height+.03])box(i*w*.5,y,0,.34,.1,.39,brass)
      beam(i*(w/2-1.08),height-.34,i*w/2,height-1.42,-.184,.21,edge)
    }
  }
  local(midX,7,0,()=>panel(width))
  local(-4.5,midZ,PI/2,()=>panel(depth))
  local(-4.5,3.5,PI/2,()=>{
    // A deep lancet window with crossbars and gathered curtains.
    arch(0,1.5,-.06,3.04,3.93,edge)
    arch(0,1.65,-.1,2.69,3.58,0x5886e0,28)
    arch(0,1.67,-.116,2.64,2.62,0x91ceff,28)
    for(const a of [-1,1]){
      box(a*.57,1.62,-.155,.066,2.89,.084,oak)
      for(let i=0;i<4;i++){
        box(a*(1.75-i*.165),3.12,-.23,.18,2.11,.22,i%2?accent:edge)
        box(a*(1.76-i*.14),1.25,-.25,.17,1.8,.22,i%2?accent:edge)
      }
      box(a*1.52,3,-.25,.71,.16,.34,gold)
    }
    box(0,1.68,-.166,.12,3.54,.12,edge)
    for(const y of [2.44,3.37])box(0,y,-.17,2.85,.092,.13,oak)
    for(let i=0;i<16;i++)wall((rand()-.5)*2.12,1.77+rand()*2.33,-.137,.045,.045,milk,2,29)
    box(0,1.42,-.24,3.84,.17,.48,oak)
    box(0,5.21,-.19,4.25,.1,.15,gold)
  })
  // Woven border and contrasting corner motifs.
  box(.25,.023,3.04,6.45,.025,4.6,edge)
  box(.25,.05,3.04,6.27,.018,4.45,accent)
  for(const e of [-1,1]){
    for(const width of [0,.087]){
      box(.25,.069,3.04+e*(2.08-width),5.97,.012,.037,gold)
      box(.25+e*(2.98-width),.069,3.04,.04,.012,4.16,gold)
    }
    for(let i=0;i<27;i++)box(.25+e*3.3,.028,.89+.165*i,.23,.018,.088,paper)
    for(let i=0;i<15;i++)local(-2.39+.38*i,3.04+e*1.83,PI/4,()=>box(0,.071,0,.14,.012,.14,paper))
  }
  plant(-3.78,.02,.78,1.09)
  plant(3.84,.02,.83,.94)
  shelf(-3.11,.05,6.47,2.13,5)
  plant(-3.46,4.38,6.44,.68)
  // Suspended hexagonal lantern
  box(-2.98,4.87,2.28,.055,height-4.83,.055,edge)
  cylinder(-2.98,4.01,2.28,.36,.78,0xffce68,6,2)
  for(const h of [3.96,4.73])cylinder(-2.98,h,2.28,.43,.09,brass,6)
  cone(-2.98,4.81,2.28,.43,.22,.08,edge,6)
  for(let i=0;i<6;i++)box(-2.98+.36*cos(i*PI/3),4.02,2.28+.36*sin(i*PI/3),.045,.76,.045,edge)
  const top=cabinet(-3.64,3.68,1.18,1,2)
  lamp(-3.62,top,3.66)

  // Book shelves, sleeping alcoves and personal belongings in the wider bays.
  if(width>=11.5){
    const x=right-1.39
    if(id==='aegis'||id==='harmony'){
      shelf(x,.06,6.48,2.1,6)
      const y=cabinet(x,4.48,1.98,2,2)
      plant(x,y,4.48,1.04)
    }else{
      box(x,.15,4.16,2.26,.46,4.8,trim,6)
      box(x,.61,4.16,2.23,.31,4.64,paper)
      box(x,.89,3.69,2.24,.19,3.74,accent)
      box(x,.945,5.94,1.69,.25,.71,milk)
      for(let j=0;j<3;j++)box(x,1.081,2.12+.17*j,2.25,.018,.066,brass)
      for(const a of [-1,1]){
        box(x+a*1.1,.02,6.41,.19,1.68,.22,trim)
        cylinder(x+a*1.1,1.69,6.41,.14,.12,gold)
      }
      scroll(x,2.37,6.67,1.44,2.34)
    }
    plant(x,.03,.45,1.06)
  }
  if(depth>8){
    const y=cabinet(-2.87,front+.93,2.44,2,2)
    sheets(-3.23,y,front+.86,3)
    cylinder(-2.11,y,front+.88,.18,.43,milk)
    cylinder(-2.11,y+.43,front+.88,.15,.015,oak)
  }
  if(height>7){
    shelf(.18,5.41,6.58,6.3,1)
    for(let i=0;i<12;i++){
      const x=-2.69+i*.51
      cylinder(x,6.39,6.61,.14,.3,books[i%7])
      cylinder(x,6.68,6.61,.074,.17,gold)
    }
  }

  function monitor(x,y,z,w,h,kind){
    box(x,y,z,w*.45,.09,.55,dark)
    box(x,y,z,.21,.55,.15,dark)
    box(x,y+.32,z,w,h,.14,dark)
    wall(x,y+.44,z-.077,w-.25,h-.22,0x1d244a)
    if(kind==='code'){
      for(let i=0;i<9;i++){
        const py=y+h+.014-i*.145
        const start=x-w*.39+(i%3)*.18
        for(let j=0;j<3;j++){
          const length=.13+rand()*.39
          wall(start+j*.62,py,z-.08,length,.061,pick([blue,0xc676e3,0x67dea7,gold]),1,2)
        }
      }
    }else{
      wall(x-w*.328,y+.5,z-.08,w*.225,h-.4,0x494078)
      for(let i=0;i<5;i++)wall(x-w*.329,y+.66+i*.21,z-.09,w*.16,.056,paper)
      for(let i=0;i<4;i++){
        const u=x+(i%2)*w*.32-w*.05,py=y+.57+Math.floor(i/2)*.65
        wall(u,py,z-.09,w*.28,.56,i%3?0x286a84:0x9b5284)
        wall(u,py+.24,z-.1,w*.19,.043,milk)
        wall(u,py+.36,z-.1,w*.17,.043,gold)
      }
    }
  }
  function keyboard(x,y,z){
    box(x,y,z,1.93,.074,.62,dark)
    for(let j=0;j<4;j++)for(let i=0;i<12;i++)
      box(x+(i-5.5)*.15,y+.078,z+(j-1.5)*.142,.126,.037,.118,i===0?accent:paper)
    box(x+1.42,y,z,.236,.14,.37,edge)
  }
  function sheets(x,y,z,n){
    for(let i=0;i<n;i++){
      box(x,y+i*.126,z,.87,.12,.63,pick(books))
      box(x,y+.019+i*.126,z-.02,.83,.076,.62,paper)
    }
  }


  resident(g,...seats[id],accent,index)
  if(id==='gomoku')resident(g,.535,6.17,-.06,.4,0x346170,8)
  if(id==='piano'){
    // Upright piano with 52 natural keys, ebony keys in groups of two and three, pedals and sheet music.
    local(.7,4.76,-.07,()=>{
      const ebony=0x291e3c
      box(0,.08,.54,5.46,3.38,1.08,ebony)
      box(0,1.78,-.01,5.17,1.51,.19,0x542a46)
      box(0,3.45,.49,5.72,.18,1.42,ebony)
      box(0,3.58,.49,5.76,.054,1.42,brass)
      for(const a of [-1,1]){
        box(a*2.59,.04,-.47,.26,1.66,.35,ebony)
        box(a*2.59,1.46,-.39,.26,.45,.83,ebony)
        box(a*2.59,1.87,-.1,.13,1.5,.19,brass)
        for(let y of [.08,1.35])box(a*2.59,y,-.47,.29,.12,.38,brass)
      }
      box(0,1.45,-.48,5.34,.16,.89,ebony)
      for(let i=0;i<52;i++){
        const x=(i-25.5)*.094
        box(x,1.61,-.5,.089,.129,.73,milk,i===20?39:i===30?40:0)
        if(![1,4].includes(i%7) && i<51)box(x+.048,1.74,-.32,.059,.128,.42,0x1b1129)
      }
      for(let i=-1;i<=1;i++)box(i*.19,.22,-.28,.115,.08,.6,gold)
      box(0,2.01,-.21,2.4,.11,.44,ebony)
      for(let i of [-1,1]){
        box(i*.54,2.1,-.19,1.07,1.04,.05,milk)
        for(let j=0;j<10;j++)wall(i*.54,2.25+j*.076,-.22,.84,.013,oak)
        for(let j=0;j<22;j++)wall(i*.54+(rand()-.5)*.76,2.25+Math.floor(rand()*10)*.076,-.225,.059,.045,dark)
      }
      lamp(-1.96,3.64,.52)
      plant(2,3.64,.58,.67)
    })
    stool(.68,2.54,2.55)
    for(let i=0;i<7;i++)wall(.8,4.1+i*.154,6.82,5.32,.026,brass)
    for(let j=0;j<11;j++){
      const x=-1.52+j*.46,y=4.09+.154*Math.floor(rand()*5)
      wall(x,y,6.76,.192,.15,paper)
      wall(x+.073,y,6.75,.045,.49,gold)
    }
  }else if(id==='beads'){
    shelf(1.46,3.56,6.52,4.18,1)
    const py=cabinet(1.31,6.12,5.3,5,3)
    const palette=[0xff7832,0xfecd3c,0x61b175,0x629dd9,0xc45cec,0xef516c,0xf598af]
    for(let i=0;i<7;i++){
      const x=-.94+i*.73
      cylinder(x,py,6,.29,.66,palette[i])
      cylinder(x,py+.66,6,.31,.12,paper)
      wall(x,py+.23,5.699,.3,.2,milk)
    }
    table(.24,3.24,5.86,3.86,1.22)
    const cat=['..##......##..','..#o#....#o#..','..#oo####oo#..','.#oooowwoooo#.','.#ooowwwwooo#.','#oo#wwwwww#oo#','#oo#wwppww#oo#','#ooppwwwwppoo#','.#owww##wwwo#.','..##wwwwww##..','....######....']
    box(-.32,1.27,3.18,3.57,.097,3.14,0x3e4766)
    box(-.32,1.367,3.18,3.44,.026,3,milk)
    function bead(x,z,col){
      cylinder(x,1.397,z,.112,.156,col,10)
      cylinder(x,1.556,z,.042,.006,edge,8)
    }
    cat.forEach((s,j)=>[...s].forEach((ch,i)=>{
      const x=-.32+(i-6.5)*.232,z=3.18+(5-j)*.232
      if(ch==='.')cylinder(x,1.4,z,.026,.067,0xc39582,6)
      else bead(x,z,{'#':dark,o:0xff7c1c,w:0xffefbc,p:0xf04856}[ch])
    }))
    for(let j=0;j<4;j++){
      const z=1.94+j*.87
      box(2.31,1.29,z,1.05,.106,.8,edge)
      for(let i=0;i<12;i++)bead(2.31+(i%4-1.5)*.235,z+(Math.floor(i/4)-1)*.233,[0xff8244,0xf84780,0x432239,paper][j])
    }
    stool(-.38,.65,1.55)
  }else if(id==='gomoku'){
    local(.37,3.46,-.06,()=>{
      table(0,0,4.99,4.18,.72)
      box(0,.77,0,3.94,.18,3.94,0xecac53)
      for(let i=-7;i<=7;i++){
        box(0,.957,i*.25,3.51,.012,.018,dark)
        box(i*.25,.957,0,.018,.012,3.51,dark)
      }
      for(const x of [-4,0,4])for(const z of [-4,0,4])cylinder(x*.25,.97,z*.25,.043,.01,edge)
      const moves=[[0,0],[1,1],[-1,0],[1,0],[-2,0],[-3,0],[-1,1],[0,1],[0,2],[-2,-1],[-2,1],[-3,1],[2,1],[1,2],[-1,2],[-1,-1],[-1,3],[-1,4]]
      moves.forEach(([x,z],i)=>{
        cylinder(x*.25,.975,z*.25,.119,.074,i%2?milk:0x151932,12)
        cone(x*.25,1.048,z*.25,.118,.043,.021,i%2?milk:0x342c43,12)
      })
      for(const e of [-1,1]){
        cone(e*2.22,.78,e*1.1,.16,.31,.31,edge,14)
        cylinder(e*2.22,1.08,e*1.1,.32,.067,oak)
        for(let j=-1;j<2;j++)for(let k=-1;k<2;k++)
          cylinder(e*2.22+j*.14,1.15,e*1.1+k*.14,.072,.062,e>0?milk:dark)
        box(0,.1,e*2.72,1.99,.23,.92,accent)
        box(0,.32,e*2.72,1.87,.08,.84,0xd64432)
      }
    })
    for(let i=0;i<3;i++){
      const x=-.6+i*1.75
      box(x,1.67,6.75,1.38,3.32,.08,trim)
      wall(x,1.9,6.69,1.15,2.82,paper)
      for(let j=0;j<12;j++)wall(x+(rand()-.5)*.74,2.12+rand()*2.2,6.68,.17,.13,0xb44a39)
      beam(x-.37,1.98,x+.29,4.15,6.65,.066,edge)
    }
  }else if(id==='pinball'){
    local(.51,3.42,-.22,()=>{
      table(0,0,3.54,4.43,1.37)
      box(0,1.38,0,3.6,.47,4.54,0x22245e)
      box(0,1.85,0,3.32,.09,4.44,0x342378)
      for(const a of [-1,1]){
        box(a*1.78,1.59,0,.12,.54,4.54,accent)
        box(a*1.78,2.1,0,.15,.07,4.55,gold)
        box(a*1.88,1.71,-1.62,.12,.18,.27,0xff483a,2)
        local(a*.68,-1.36,a*.46,()=>box(0,1.96,0,1.12,.15,.21,0xffb335,2))
        for(let k=0;k<11;k++)box(a*(1.33+.14*cos(k*.55)),1.98,-.92+.24*k,.082,.14,.27,blue,2)
      }
      for(const [x,z,c] of [[-.68,.84,0xe04473],[.68,.84,0xffbc22],[0,.05,blue]]){
        cylinder(x,1.95,z,.431,.11,milk,16)
        cylinder(x,2.06,z,.35,.19,c,16,2)
        cylinder(x,2.25,z,.21,.03,milk)
      }
      for(let j=0;j<35;j++)box((rand()-.5)*2.65,1.95,(rand()-.5)*3.2,.051,.035,.057,pick([blue,gold,milk]),2)
      for(let i=0;i<6;i++){
        const a=i*Math.PI/6,b=(i+1)*Math.PI/6
        cone(0,2.084-.131*Math.cos(a),0,.131*Math.sin(a),.131*(Math.cos(a)-Math.cos(b)),.131*Math.sin(b),0xb4e7fa,12,41)
      }
      box(0,1.68,2.11,3.58,2.57,.44,edge)
      wall(0,2.14,1.88,3.18,1.85,0x1c2048)
      for(let i=-6;i<=6;i++){
        const height=1.4-.17*Math.abs(i)
        wall(i*.208,2.27,1.83,.17,height,pick([0xa344ff,blue,0xee4192]),1,2)
      }
      for(let i=-4;i<=4;i++)wall(i*.34,3.78,1.78,.233,.17,gold,1,2)
    })
    scroll(.42,2.19,6.73,2.5,2)
    lamp(3.43,cabinet(3.35,5.84,1.41,1,3),5.87)
  }else if(id==='harmony'){
    const py=cabinet(1.14,6.16,5.7,4,3)
    for(let i=0;i<5;i++)sheets(-1+i*1.09,py,6,i%2?5:3)
    shelf(1.04,3.13,6.51,4.72,2)
    table(.04,3.01,6.06,1.89,1.63)
    for(let i=-3;i<=3;i++)box(i*.8,.18,2.26,.78,1.26,.18,i%2?maple:trim)
    box(0,1.38,2.18,5.99,.16,.16,gold)
    for(let i=0;i<2;i++){
      const x=-2.46+i*.94
      box(x,1.7,3.12,.75,.91,.62,pick([0xe98538,0xdd4d52,0x32b5b1]))
      for(let a of [-1,1])box(x+a*.17,2.56,3.12,.057,.37,.056,oak)
      box(x,2.91,3.12,.39,.06,.06,oak)
      wall(x,1.95,2.8,.4,.32,paper)
    }
    box(-.27,1.69,3,.82,.095,.91,paper)
    for(let j=0;j<4;j++)box(-.27,1.789,2.77+j*.135,.58,.017,.021,oak)
    box(1.54,1.7,3,1.62,.31,1.3,0x363760)
    monitor(1.54,1.85,3.41,1.63,1.43,'mall')
    for(let i=0;i<4;i++)sheets(-1.45+i*.89,.091,1.13,2+i%2)
  }else{
    // Three different workstations: study, security, and a database library.
    table(.26,3.72,5.85,2.34)
    stool(.42,1.72,1.56,true)
    keyboard(.31,1.41,3.06)
    lamp(-2.05,1.41,4.14)
    monitor(.31,1.41,4.38,3.16,1.71,id==='deskmate'?'study':'code')
    if(id==='deskmate'){
      shelf(.06,3.44,6.54,3.13,2)
      const y=cabinet(3,6.16,1.97,2,3)
      plant(3.03,y,6,.86)
      sheets(2.49,1.42,3.99,4)
      scroll(3.03,3.46,6.8,1.57,1.35)
      local(-1.5,3.22,.32,()=>{
        box(0,1.42,0,.91,.062,.76,paper)
        for(let i=-2;i<=2;i++)box(0,1.486,i*.111,.62,.01,.019,oak)
      })
    }else if(id==='sql'){
      for(let j=0;j<3;j++)cabinet(-.84+j*1.93,6.21,1.85,2,8)
      for(let i=0;i<3;i++){
        const y=1.42+i*.48
        cylinder(2.54,y,3.93,.44,.47,0x275873,20)
        cylinder(2.54,y+.37,3.93,.45,.038,0x5de9fb,20,2)
        box(2.54,y+.18,3.48,.21,.085,.054,gold,2)
      }
      sheets(-1.75,1.42,3.13,2)
    }else{
      const midnight=0x302849
      // Raised shield, gilded rim and an inlaid star over the terminal.
      for(const [r,z,c] of [[1.06,6.68,gold],[.95,6.61,midnight],[.85,6.55,0x35589a]]){
        face([[.3-1.6*r,4.93,z],[.3,5.24,z],[.3+1.6*r,4.93,z],[.3+1.32*r,4.2,z],[.3,5-1.88*r,z],[.3-1.32*r,4.2,z]],c)
      }
      for(const s of [-1,1])beam(.3,4.81,.3+s*.66,4.34,6.48,.143,gold)
      box(.3,3.77,6.34,.15,1.26,.14,blue,2)
      for(let i=0;i<3;i++){
        const x=2.24+i*.55
        box(x,.04,6.17,.48,3.68,1.21,midnight)
        for(let j=0;j<11;j++){
          box(x,.23+j*.293,5.53,.39,.19,.071,0x575276)
          box(x-.091,.29+j*.293,5.48,.094,.063,.029,i%2?blue:gold,2)
        }
      }
      box(2.48,1.41,4,.72,1.47,.81,dark)
      for(let i=0;i<5;i++)wall(2.48,1.68+i*.22,3.57,.45,.067,blue,1,2)
    }
  }
}
