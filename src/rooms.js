import {pennant,windowTrim,tea,quilt,planetarium,plumScrolls,sunDust,sconce,orrery,musicCase,writingSet} from './interiors.js'
import {roomRig} from './residents.js'
import {chessTable} from './gomoku.js'
import {arcade,pinball} from './pinball.js'
import {beadWorkshop} from './beads.js'
import {escapeWorkshop} from './escape.js'
import {pianoKeys,stationer,workstation} from './workshops.js'

// Width, depth and wall height. The workbenches stay at their real scale.
export const dimensions={
  beads:[9,7,5.75], piano:[12,8,7.5], deskmate:[9,9.5,6.25],
  aegis:[11.5,7,6], sql:[10,8.5,8], pinball:[12.5,10,6.5],
  gomoku:[9.5,7.5,5.5], harmony:[13,8,7], escape:[10.5,8,6.5]
}

const roles=Object.keys(dimensions)
// Cutaway rooms are built entirely from geometry in local units. The open
// sides face +X and -Z. A project may place props anywhere on the work floor.
export function furniture(g,index){
  const {box,cone,arch,wall,local,face,beam,rand,pick}=g
  const {sin,cos,PI}=Math
  const dark=0x291832,oak=0x784132,maple=0xbe7445,edge=0x532c36,gold=0xf5ab46,
        paper=0xffdfa1,milk=0xfff3d9,brass=0xc87b32,blue=0x57ddfb
  const colors=[0xd64b66,0x762e68,0x29837d,0x3058a4,0x26806c,0x963c8c,0xac323d,0xa84841,0x186c69]
  const timber=[0x9d5034,0x67313a,0x7d463c,0x44405d,0x744038,0x4e3059,0x723031,0xbd6f46,0x513145]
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
      box(u,.017,v,.17,y-.117,.19,trim)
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
  function shelf(x,y,z,w,rows){
    box(x,y,z+.23,w,rows*.84,.15,edge)
    box(x,y+rows*.84+.06,z,w+.31,.093,.818,oak)
    for(const a of [-1,1]){
      box(x+a*w*.5,y,z-.343,.132,rows*.84,.048,oak)
      for(const h of [y+.12,y+rows*.84-.168])box(x+a*w*.5,h,z-.357,.166,.144,.082,gold)
    }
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
    g.light(x,y+.92,z,2.52,0xff963b,.83)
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
      wall(u,j*.56+.163,z-.655,w/n-.174,.32,edge)
      wall(u,j*.56+.183,z-.658,w/n-.211,.282,trim)
      box(u,j*.56+.261,z-.7,.314,.122,.11,brass)
      wall(u,j*.56+.293,z-.76,.196,.065,paper)
    }
    const h=rows*.56+.05
    box(x,h,z,w+.14,.13,1.31,maple)
    return h+.13
  }
  return {dark,oak,maple,edge,gold,paper,milk,brass,blue,accent,trim,books,
    cylinder,plant,table,stool,shelf,lamp,cabinet}
}

export function makeRoom(id,g,scale,offset){
  const rig=roomRig(scale,offset)
  const {box,cone,arch,wall,local,face,beam,rand,pick}=g
  const {sin,cos,PI}=Math
  const index=roles.indexOf(id)
  const {dark,oak,maple,edge,gold,paper,milk,brass,blue,accent,trim,books,
    cylinder,plant,table,stool,shelf,lamp,cabinet}=furniture(g,index)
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
    box(0,0,.12,w,height,.26,[0xab6859,0x73456b,0x548984,0x393e68,0x535f68,0x46316c,0xc79962,0xa8744c,0x354763][index])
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
      beam(i*(w/2-1.09),height-.278,i*w/2,height-1.368,-.197,.038,gold)
      box(i*w*.5,height+.207,0,.378,.087,.44,oak)
      cone(i*w*.5,height+.287,0,.178,.249,.016,gold,6)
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
    windowTrim(g,accent)
  })
  sunDust(g,rig)
  const candles={gomoku:[4.215,3.197],piano:[4.337,3.654],beads:[4.068,3.143],
    pinball:[5.035,3.614],harmony:[4.132,3.088],deskmate:[1.864,2.65],aegis:[4.087,3.147],escape:[1.84,4.14]}
  if(candles[id])sconce(g,rig,...candles[id])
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
  if(id!=='pinball')plant(3.84,.02,.83,.94)
  shelf(-3.11,.05,6.47,2.13,5)
  plant(-3.46,4.403,6.44,.68)
  // Suspended hexagonal lantern
  g.light(-2.98,4.36,2.28,3.98,0xffad48,.79)
  box(-3.668,height-.243,2.28,1.552,.146,.167,edge)
  box(-2.98,height-.301,2.28,.19,.199,.213,brass)
  box(-2.98,4.87,2.28,.055,height-4.83,.055,edge)
  cylinder(-2.98,4.01,2.28,.36,.78,0xffce68,6,2)
  for(const h of [3.96,4.73])cylinder(-2.98,h,2.28,.43,.09,brass,6)
  cone(-2.98,4.81,2.28,.43,.22,.08,edge,6)
  for(let i=0;i<6;i++)box(-2.98+.36*cos(i*PI/3),4.02,2.28+.36*sin(i*PI/3),.045,.76,.045,edge)
  cone(-2.98,3.8,2.28,.074,.171,.414,oak,6)
  cone(-2.98,3.53,2.28,.087,.273,.047,gold,6)
  for(let i=0;i<6;i++)box(-2.98+.322*cos(i*PI/3),4.336,2.28+.322*sin(i*PI/3),.105,.105,.105,brass)
  const top=cabinet(-3.64,3.68,1.18,1,2)
  if(id==='harmony' || id==='deskmate' || id==='gomoku')writingSet(g,cylinder,-3.62,top,3.66)
  else orrery(g,rig,cylinder,-3.62,top,3.66,accent)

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
      pennant(g,x,4.915,6.657,1.526,index,accent)
      quilt(g,x,accent)
    }
    if(id==='aegis')plant(x,.025,.885,.856)
    if(id==='harmony')plant(x,.025,2.638,.914)
    if(id==='piano'){
      // A low travelling case leaves access to both the bench and the bed.
      box(x,.02,.511,1.798,.766,1.014,0x6d3437,6)
      box(x,.786,.511,1.831,.156,1.054,trim,6)
      for(const a of [-1,1]){
        box(x+a*.57,.031,.511,.12,.868,1.046,edge)
        box(x+a*.57,.896,.511,.12,.053,1.063,brass)
        wall(x+a*.57,.528,-.022,.177,.163,gold)
      }
      for(const h of [.12,.676])box(x,h,-.024,1.802,.036,.034,brass)
      box(x,.57,-.066,.256,.196,.1,gold)
      box(x,.636,-.127,.059,.084,.032,edge)
      sheets(x-.368,.953,.6,2)
    }
  }
  if(depth>8){
    const y=cabinet(-2.87,front+.93,2.44,2,2)
    sheets(-3.23,y,front+.86,3)
    tea(g,rig,cylinder,-2.11,y,front+.88)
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
    g.light(x,y+.37+h*.5,z-.323,2.8,kind==='mall'?0xb38bf4:0x50c8ff,.446)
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
  function sheets(x,y,z,n){
    for(let i=0;i<n;i++){
      box(x,y+i*.126,z,.87,.12,.63,pick(books))
      box(x,y+.019+i*.126,z-.02,.83,.076,.62,paper)
    }
  }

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
      musicCase(g)
      pianoKeys(g,rig,accent)
      box(0,2.01,-.21,2.4,.11,.44,ebony)
      for(let i of [-1,1]){
        box(i*.54,2.1,-.19,1.07,1.04,.05,milk)
        for(let j=0;j<2;j++){
          const base=2.225+.406*j
          for(let k=0;k<5;k++)wall(i*.54,base+k*.059,-.22,.91,.012,oak)
          for(let k=0;k<7;k++){
            const x=i*.54-.36+.112*k,y=base+.031*Math.floor(rand()*7)
            wall(x,y,-.225,.059,.045,dark)
            wall(x+.024,y,-.228,.015,.15,dark)
          }
        }
      }
      lamp(-1.96,3.64,.52)
      plant(2,3.64,.58,.67)
    })
    local(.7,4.76,-.07,()=>stool(0,-1.92,2.55))
    for(let i=0;i<7;i++)wall(.8,4.1+i*.154,6.82,5.32,.026,brass)
    for(let j=0;j<11;j++){
      const x=-1.52+j*.46,y=4.09+.154*Math.floor(rand()*5)
      wall(x,y,6.76,.192,.15,paper)
      wall(x+.073,y,6.75,.045,.49,gold)
    }
  }else if(id==='beads'){
    shelf(1.796,3.56,6.52,3.723,1)
    pennant(g,-1.097,4.584,6.59,1.185,index,accent)
    const py=cabinet(1.31,6.12,5.3,5,3)
    const palette=[0xff7832,0xfecd3c,0x61b175,0x629dd9,0xc45cec,0xef516c,0xf598af]
    for(let i=0;i<7;i++){
      const x=-.94+i*.73
      cylinder(x,py,6,.29,.66,palette[i])
      cylinder(x,py+.66,6,.31,.12,paper)
      wall(x,py+.23,5.699,.3,.2,milk)
      for(const a of [-1,1])box(x+a*.074,py+.31,5.677,.047,.061,.022,dark)
      wall(x,py+.265,5.668,.089,.031,0xd43236)
    }
    beadWorkshop(g,rig,table,stool,cylinder,accent)
    g.light(-.16,2.845,2.695,3.438,0xffce98,.418)
  }else if(id==='gomoku'){
    chessTable(g,rig,table,local)
    g.light(.48,2.213,3.374,3.793,0xffac55,.478)
    plumScrolls(g)
    const py=cabinet(3.809,5.77,1.562,2,1)
    tea(g,rig,cylinder,3.465,py,5.5,0x459fa3)
    cylinder(4.14,py,5.918,.328,.476,0x408887)
    cylinder(4.14,py+.476,5.918,.342,.071,gold)
    cylinder(4.14,py+.547,5.918,.088,.09,edge)
    for(let i=0;i<5;i++)box(3.873-i*.067,py+.21+i*.047,5.871,.127,.148,.127,0x408887)
  }else if(id==='escape'){
    escapeWorkshop(g,rig,table,cylinder)
  }else if(id==='pinball'){
    local(.51,3.42,-.22,()=>pinball(g,rig,table,cylinder))
    arcade(g,rig,stool,cylinder)
    planetarium(g)
    lamp(3.43,cabinet(3.35,5.84,1.41,1,3),5.87)
  }else if(id==='harmony'){
    pennant(g,5.224,5.916,6.628,1.397,index,accent)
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
    stationer(g,rig,accent)
    box(1.54,1.7,3,1.62,.31,1.3,0x363760)
    // Cash till with a brass bell and a stepped number pad.
    monitor(1.54,1.85,3.41,1.63,1.43,'mall')
    for(let i=0;i<15;i++)box(1.494+(i%5-2)*.201,2.011,2.861+Math.floor(i/5)*.117,.174,.059,.089,i===14?accent:paper)
    cylinder(2.612,1.698,2.683,.242,.085,edge)
    cone(2.612,1.783,2.683,.219,.182,.128,gold)
    cylinder(2.612,1.963,2.683,.064,.097,brass)
    for(let j=0;j<4;j++){
      const x=4.729+j*.77
      box(x,.023,1.235,.707,.71,.76,books[j])
      box(x,.733,1.235,.734,.083,.796,paper)
      box(x,.815,1.235,.117,.037,.804,accent)
      wall(x,.391,.845,.321,.215,paper)
    }
    // Front display shelves face the visitors, with clearance for the till.
    table(-.116,1.028,3.911,.897,.61)
    for(let i=0;i<4;i++){
      const x=-1.482+i*.902
      sheets(x,.661,1.038,2+i%2)
      wall(x,.424,.559,.314,.121,paper)
      for(const a of [-1,0,1])wall(x+a*.071,.451,.55,.033,.059,edge)
    }
  }else{
    // Three different workstations: study, security, and a database library.
    table(.26,3.72,5.85,2.34)
    stool(.42,1.79,1.56,true)
    if(id==='aegis')writingSet(g,cylinder,-2.163,1.41,3.145)
    workstation(g,rig,accent,index)
    lamp(-2.05,1.41,4.14)
    monitor(.31,1.41,4.38,3.16,1.71,id==='deskmate'?'study':'code')
    if(id==='deskmate'){
      shelf(.06,3.44,6.54,3.13,2)
      const y=cabinet(3,6.16,1.97,2,3)
      plant(3.03,y,6,.86)
      sheets(2.49,1.42,3.99,4)
      pennant(g,3.017,5.404,6.717,1.288,index,accent)
      // Pinned timetable and handouts, beside the reference shelf.
      box(.002,1.571,6.706,3.397,1.694,.132,oak)
      wall(0,1.669,6.631,3.23,1.483,0xb06a44)
      for(let j=0;j<5;j++){
        const x=-1.24+j*.602,y=1.854+.166*sin(j*4)
        wall(x,y,6.612,.522,1.014,j%2?0xf9a073:paper)
        for(let i=0;i<4;i++)wall(x,y+.164+.142*i,6.607,.384,.027,oak)
        box(x,y+.871,6.581,.089,.085,.064,accent)
      }
      local(-1.5,3.22,.32,()=>{
        box(0,1.42,0,.91,.062,.76,paper)
        for(let i=-2;i<=2;i++)box(0,1.486,i*.111,.62,.01,.019,oak)
      })
    }else if(id==='sql'){
      for(let j=0;j<3;j++)cabinet(-.84+j*1.93,6.21,1.85,2,8)
      pennant(g,4.609,5.85,6.601,1.098,index,accent)
      for(let i=0;i<3;i++){
        const y=1.42+i*.48
        cylinder(2.54,y,3.93,.44,.47,0x275873,20)
        cylinder(2.54,y+.37,3.93,.45,.038,0x5de9fb,20,2)
        box(2.54,y+.18,3.48,.21,.085,.054,gold,2)
      }
      sheets(-1.75,1.42,3.13,2)
    }else{
      pennant(g,3.272,5.675,6.557,.95,index,accent)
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
  return rig.finish()
}
