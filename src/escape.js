import {resident,smooth,arc} from './residents.js'
import {brassKey} from './ornaments.js'

const {sin,cos,PI}=Math
const ink=0x291e3c,oak=0x763737,brass=0xb96c2d,gold=0xffc15a,ivory=0xffe6a1
const blue=0x65ebff,teal=0x187670
const sides=[-1,1]

// Start with the key on display, including when reduced motion is enabled.
const period=10
const buttons=[4.15,5.08,6.01]
const closeAt=2.56,openAt=6.49
const press=(t,i)=>smooth(1-Math.abs(t-buttons[i])/.21)
const lid=t=>1-smooth((t-closeAt)/.75)+smooth((t-openAt)/.84)
const lift=t=>1-smooth((t-1.72)/.81)+smooth((t-7.37)/1.07)
export function lockSounds(a,b,play){
  const crossed=time=>Math.floor((b-time)/period)>Math.floor((a-time)/period)
  for(const time of buttons)if(crossed(time))play('click',.23,-.14,1.14)
  if(crossed(openAt))play('switch',.31,.25,.83)
  if(crossed(closeAt+.75))play('stamp',.23,.25,.81)
}

function doorway(g,rig,x,id){
  const {box,face,arch,wall,beam,articulated}=g
  const vault=id===1,glow=vault?gold:blue,trim=vault?brass:0x5278af
  // The door, frame, threshold and moving parts share a single hit target.
  g.interactive(id,()=>{
    for(const [w,h,z,c,m] of [[3.31,5.54,6.73,ink],[3.14,5.37,6.71,trim],
      [2.93,5.13,6.69,glow,2],[2.78,4.99,6.67,ink],[2.57,4.8,6.65,vault?oak:0x233372]]){
      arch(x,.22,z,w,h,c,m)
    }
    box(x,.02,6.26,3.55,.14,1.15,ink,1)
    box(x,.16,6.32,3.42,.09,.96,trim)
    box(x,.25,6.27,2.77,.018,.61,vault?0x972e3a:0x27528f)
    for(const a of sides){
      const u=x+a*1.52
      box(u,.2,6.56,.31,3.41,.4,ink,1)
      box(u,.26,6.35,.17,3.29,.08,trim)
      box(u,.61,6.3,.049,2.5,.04,glow,2)
      for(const y of [.24,.49,3.12,3.4])box(u,y,6.52,.411,.13,.55,y===3.12?gold:trim)
      beam(u,3.51,x+a*1.04,4.71,6.43,.2,trim)
      beam(x+a*1.04,4.68,x,5.62,6.43,.2,trim)
      for(const y of [.82,2.98])box(x+a*.89,y,6.579,.76,.121,.121,trim)
    }
    function diamond(y,z,w,h,c,m=0){
      face([[x-w,y,z],[x,y+h,z],[x+w,y,z],[x,y-h,z]],c,1,m)
    }
    diamond(5.22,6.37,.33,.53,ink)
    diamond(5.22,6.36,.218,.36,glow,2)
    if(vault){
      for(let j=-3;j<=3;j++)wall(x+.356*j,.28,6.63,.336,4.38-.415*Math.abs(j),j%2?0x8c4336:0x69313b)
      for(const a of sides)for(const y of [.86,3.02])box(x+a*1.12,y-.04,6.5,.18,.18,.09,gold)
    }else{
      // Receding bands of blue glass and a field of pinprick stars.
      for(let i=0;i<5;i++)arch(x,.277,6.63-.01*i,2.51-.25*i,4.59-.44*i,
        [0x3364bc,0x27569e,0x263e83,0x2d306e,0x1c204a][i])
      for(let j=0;j<37;j++){
        const u=x+2.18*(g.rand()-.5),y=.38+g.rand()*(4.18-Math.abs(u-x)*1.3)
        wall(u,y,6.562,.051,.056,j%2?ivory:blue,1,2)
      }
    }
    const cy=2.24
    // Both dials rotate about the hub. Only the inner emblem stays upright.
    const ring=(r,z,c)=>face(Array.from({length:24},(_,j)=>{
      const a=j*PI/12
      return [x+r*sin(a),cy+r*cos(a),z]
    }),c)
    if(vault){
      ring(1.19,6.48,ink)
      ring(1.12,6.465,brass)
      ring(1.04,6.45,ink)
    }
    articulated(rig,x,cy,6.4,()=>{
      const r=vault?.95:1.04
      const point=(k,radius)=>[x+radius*sin(k*PI/12),cy+radius*cos(k*PI/12)]
      for(let j=0;j<24;j++){
        beam(...point(j,r),...point(j+1,r),6.409,vault?.104:.034,glow)
        const [u,y]=point(j,r)
        const s=j%3?.068:.138
        box(u,y-s/2,6.38,s,s,.105,j%3?trim:ivory,j%3?0:2)
        if(vault && !(j%3))beam(...point(j,.46),...point(j,.93),6.39,.14,brass)
      }
    },time=>{
      const t=time%period
      const turns=buttons.reduce((n,at)=>n+smooth((t-at)/.55),0)
      return [0,0,0,0,0,vault?turns*PI/6:-time*.34]
    })
    if(vault){
      ring(.57,6.29,gold)
      ring(.47,6.28,0x613337)
      ring(.385,6.27,brass)
      ring(.17,6.26,ink)
      face([[x-.07,cy,6.25],[x+.07,cy,6.25],[x+.154,cy-.34,6.25],[x-.154,cy-.34,6.25]],ink)
    }else{
      for(const a of sides)for(const b of sides){
        // Fan out from the hub so the re-entrant edges of the star stay open.
        face([[x,cy,6.19],[x,cy+a*.91,6.28],[x+b*.205,cy+a*.2,6.285],[x+b*.73,cy,6.28]],a*b>0?blue:0x6399ff,1,2)
      }
      diamond(cy,6.18,.19,.47,0xfffcdd,2)
    }
    g.light(x,cy,5.91,3.32,vault?0xff8828:0x43baff,.88)
  })
}

export function escapeWorkshop(g,rig,table,cylinder){
  const {box,local,articulated}=g
  doorway(g,rig,-.055,1)
  doorway(g,rig,3.775,2)
  table(.35,2.16,4.93,1.94,1.22)
  // Rolled chart with a dotted route from the door to a red cross.
  local(-.95,1.98,-.085,()=>{
    box(0,1.267,0,1.67,.022,1.056,ivory)
    for(const a of sides)box(.808*a,1.276,0,.137,.129,1.13,0xe4ab5c)
    for(let i=0;i<9;i++)box(-.616+.13*i,1.291,.244*sin(i*.88),.083,.01,.054,oak)
    local(.536,.237,PI/4,()=>{
      for(const w of [.057,.281])box(0,1.302,0,w,.014,.338-w,0xbb2440)
    })
  })
  box(-.252,1.265,2.78,1.265,.113,.38,ink)
  const pads=buttons.map((_,i)=>{
    const key=rig.joint(2)
    box(0,-.076,0,.302,.073,.331,[0xff8054,blue,gold][i],key)
    return key
  })
  // A hollow brass-bound chest. The lid pivots at the rear edge, then
  // the key rises only after there is clearance above the inner tray.
  const x=1.576,z=1.99
  box(x,1.265,z,1.985,.143,1.362,ink)
  box(x,1.407,z,1.857,.033,1.224,teal)
  for(const a of sides){
    box(x+a*.91,1.406,z,.115,.592,1.311,oak,6)
    box(x,1.406,z+a*.61,1.79,.592,.113,oak,6)
    box(x,1.939,z+a*.615,1.964,.074,.129,brass)
    for(const b of sides){
      const u=x+a*.681,v=z+b*.641
      box(u,1.375,v,.126,.628,.088,gold)
      for(const y of [1.459,1.856])box(u,y,v+.052*b,.055,.057,.032,ivory)
    }
  }
  box(x,1.723,z-.698,.32,.294,.078,gold)
  box(x,1.792,z-.747,.078,.134,.026,ink)
  articulated(rig,x,2.02,z+.665,()=>{
    box(x,2.02,z,1.99,.179,1.357,brass)
    for(let i=0;i<3;i++){
      const d=1.322-i*.278
      box(x,2.199+i*.093,z,1.913,.093,d,oak,6)
      for(const a of sides)box(x+a*.681,2.199+i*.093,z,.137,.108,d+.032,gold)
    }
    box(x,2.009,z,1.671,.018,1.093,teal)
  },t=>[0,0,0,0,lid(t%period)*1.305])
  articulated(rig,x,1.702,z,()=>brassKey(g,x,1.702,z,.088),time=>{
    const t=time%period,h=lift(t)
    return [0,h*(1.364+.075*sin(t*PI*.8)),-.12*h,h*(.18+.125*cos(t*PI*.6)),0,h*.36,.62+.38*h]
  })
  const aura=g.light(x,2.705,z,2.48,0xffbc46)
  cylinder(-1.672,1.27,2.793,.142,.25,teal)
  cylinder(-1.672,1.514,2.793,.148,.038,gold)
  const keeper=resident(g,rig,rig.root,[-.747,3.764,.12,0],teal,8)
  rig.animate(time=>{
    const t=time%period,h=lift(t)
    aura.strength=.29+.7*h
    let hand=[-.38,1.68,2.99]
    pads.forEach((pad,i)=>{
      const x=-.252+(i-1)*.398,y=1.45-.06*press(t,i)
      rig.put(pad,rig.root,x,y,2.78)
      const reach=smooth((t-buttons[i]+.47)/.32)*smooth((buttons[i]+.44-t)/.29)
      hand=arc(hand,[x,y+.11,3.048],reach,.078)
    })
    keeper(time,[[-1.19,1.492,2.73],hand],{lean:.158-.12*h,look:.27+.68*h,nod:-.46+.67*h,twist:.18*h})
  })
}
