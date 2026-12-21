import {keyboard} from './keyboard.js'
import {mix,smooth} from './residents.js'

// Each bank spans a pair of points on the wrest plank and a pair on its
// bridge. The shorter, lower steel courses pass under the wound bass fan.
// First key index, last, nut X range, left bridge X/Z, right bridge X/Z.
const banks=[
  [0,20,-2.406,-1.411,-1.795,3.96,-.715,3.411],
  [21,44,-1.125,.028,-1.821,3.102,-.424,2.538],
  [45,67,.169,1.279,-.223,2.386,1.128,1.798],
  [68,87,1.427,2.408,1.332,1.747,2.276,1.368]
]
const nut=.332,pivot=.155,throwAngle=.345
const contact=.48*Math.sin(throwAngle)+.11*Math.cos(throwAngle)
const impact=pivot+.48*Math.cos(throwAngle)-.11*Math.sin(throwAngle)
const walnut=0x673436,felt=0xba2142,steel=0xb8c6d7,iron=0x342139

export function grandAction(scene,frame,H,outline,keys){
  const {box,face,local,cylinder,ring,rig,brass,gilt,milk,pale}=scene
  const floor=1.69
  const block=(x,y,z,w,h,d,c)=>box(x,H+y,z,w,h,d,c)
  function rail(x,z,u,v,y,w,h,col){
    local((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x),()=>{
      block(0,y,0,Math.hypot(u-x,v-z)+.054,h,w,col)
    })
  }

  // Recess the soundboard below a stepped inner rim and gilt plate.
  for(let i=0;i<outline.length-1;i++){
    const edge=([x,z],k,h)=>[x*k,H+h,1.47+(z-1.47)*k]
    const a=outline[i],b=outline[i+1]
    function strip(k,y,l,h,col){
      face([edge(a,k,y),edge(b,k,y),edge(b,l,h),edge(a,l,h)],col)
    }
    strip(1,floor,1,2.111,0x1c1731)
    strip(1,2.111,.988,2.128,0x493048)
    strip(.988,2.128,.976,2.128,gilt)
    strip(.976,2.128,.956,2.128,0x201938)
    strip(.956,2.128,.956,2.012,walnut)
    strip(.956,2.012,.91,2.012,brass)
    strip(.91,2.012,.899,1.99,gilt)
    strip(.899,1.99,.899,floor,walnut)
  }
  block(0,floor,-.054,4.928,.014,.036,felt)

  // Round openings with turned lips in the broad bass flange.
  face([[-2.44,H+1.994,.53],[-2.37,H+1.994,.53],[-1.896,H+1.994,3.96],
    [-2.36,H+1.994,3.96]],brass)
  for(const [x,z,r] of [[-2.283,1.65,.072],[-2.238,2.275,.096],[-2.191,2.96,.128],[-2.151,3.624,.153]]){
    ring(x,H+1.996,z,r,r,walnut,true,0,16)
    ring(x,H+1.999,z,r*.84,r*.84,iron,true,0,16)
    ring(x,H+2.003,z,r,.018,gilt,true,0,16)
  }

  // Cast braces arch over the strings, with a raised rib and a bolt at
  // each foot. Leave the striking line open between the two front rails.
  for(const [x,z,u,v,y] of [
    [-2.45,.42,-2.337,3.918,2.19],[-1.267,.354,-.623,3.718,2.206],
    [.09,.354,-.306,2.811,2.105],[1.353,.354,1.246,1.973,2.105],
    [2.477,.374,2.434,1.53,2.093]
  ]){
    rail(x,z,u,v,y,.086,.069,brass)
    rail(x,z,u,v,y+.068,.038,.017,gilt)
    for(const [a,b] of [[x,z],[u,v]]){
      cylinder(a,H+floor,b,.066,y+.086-floor,brass,8)
      cylinder(a,H+y+.085,b,.05,.017,iron,8)
      cylinder(a,H+y+.102,b,.032,.017,pale,6)
    }
  }

  const hammers=keyboard.map(()=>rig.joint(0,6))
  const strings=keyboard.map(()=>rig.joint(0,6))
  const dampers=keyboard.slice(0,banks[3][0]).map(()=>rig.joint(0,6))
  const courses=[]
  for(const [first,last,left,right,x1,z1,x2,z2] of banks){
    const bass=first===0,y=bass?2.158:2.035
    const middle=(left+right)/2,w=right-left+.079
    block(middle,floor,pivot,w,y-contact-.011-floor,.06,iron)
    block(middle,floor,.592,w,y-contact-.011-floor,.107,felt)
    if(dampers[first])block(middle,floor,.82,w+.19,y-.167-floor,.14,walnut)
    block(middle,y-.092,.224,w,.073,.216,brass)
    block(middle,y-.019,.313,w,.019,.038,felt)
    rail(x1,z1,x2,z2,floor,.116,y-.033-floor,walnut)
    rail(x1,z1,x2,z2,y-.033,.072,.033,gilt)
    rail(x1,z1+.111,x2,z2+.111,floor,.134,y-.026-floor,brass)
    rail(x1,z1+.11,x2,z2+.11,y-.026,.077,.022,felt)
    for(let i=first;i<=last;i++){
      const f=(i-first)/(last-first)
      const x=mix(left,right,f),u=mix(x1,x2,f),v=mix(z1,z2,f)
      const slope=(u-x)/(v-nut),at=z=>x+slope*(z-nut)
      const head=hammers[i],wire=strings[i],mute=dampers[i]
      const strike=at(impact)
      courses.push({x,y,angle:-Math.atan(slope),strike,muteX:at(.778)})
      // Each wooden tail belongs to the original key joint. Fan the tails
      // from the irregular black/white spacing to the evenly spaced action.
      const key=keys[i],offset=strike-keyboard[i].x
      const top=keyboard[i].black?.003:.128
      const tail=(s,t,h)=>[s*.019+offset*t,top+h,.242*t]
      const maple=i%2?0xe3a666:0xcc8246
      face([tail(-1,0,0),tail(1,0,0),tail(1,1,0),tail(-1,1,0)],maple,1,key)
      for(const s of [-1,1])
        face([tail(s,0,0),tail(s,1,0),tail(s,1,-.032),tail(s,0,-.032)],walnut,1,key)
      box(offset,top,.242,.033,.034,.047,felt,key)
      box(offset,top+.034,.242,.021,.012,.024,gilt,key)
      // Maple shank and layered felt crown. Only the last corner of the
      // crown reaches the string at the apex of the swing.
      box(0,-.011,.219,.021,.022,.438,0xcb8346,head)
      box(0,0,.438,.036,.042,.084,0x995234,head)
      box(0,.042,.438,.041,.027,.084,felt,head)
      box(0,.069,.438,.042,.041,.084,milk,head)
      if(mute){
        box(-.02,-.268,.042,.007,.308,.013,brass,mute)
        box(0,0,0,.041,.027,.152,0xebc089,mute)
        box(0,.027,0,.044,.049,.178,iron,mute)
        box(0,.076,-.027,.027,.006,.043,brass,mute)
      }

      const count=i<9?1:bass?2:3
      for(let j=0;j<count;j++){
        const width=count===1?.021:bass?.013:j===1?.011:.0065
        const dx=(j-(count-1)/2)*(bass?.022:.014)
        const pin=.163+j*.05+(i%2)*.021
        const col=bass?0xffa352:j===1?milk:0x9f9ab3
        // Only the speaking length vibrates. The normalized Y profile
        // scales about zero, so both ends stay seated on their bearings.
        const pt=(t,d)=>[dx+d*width+(u-x)*t,Math.sin(Math.PI*t),(v-nut)*t]
        for(let k=0;k<4;k++){
          const a=k/4,b=(k+1)/4
          face([pt(a,-.5),pt(a,.5),pt(b,.5),pt(b,-.5)],col,1,wire)
        }
        for(const [a,b] of [[pin,nut],[v,v+.113]]){
          const p=(z,d)=>[at(z)+dx+d*width,H+y,z]
          face([p(a,-.5),p(a,.5),p(b,.5),p(b,-.5)],col)
        }
        cylinder(at(pin)+dx,H+y-.019,pin,.012,.061,iron,5)
        block(at(pin)+dx,y+.042,pin,.015,.008,.015,steel)
      }
      cylinder(at(v+.113),H+y-.006,v+.113,.018,.03,iron,6)
    }
  }

  return score=>{
    for(let i=0;i<courses.length;i++){
      const {x,y,angle,strike,muteX}=courses[i]
      const depth=score?.depth[i]??0,n=score?.strikes[i]
      let swing=0,bend=0
      if(n){
        const age=score.t-n.start
        // Escapement lets the hammer fall back even with the key held.
        swing=depth*(1-.68*smooth((age-.014)/(.074+.036*n.velocity)))
        const ring=smooth((n.end+.07-score.t)/.08)*Math.exp(-age*(1.1+i*.021))
        bend=.042*n.velocity*ring*Math.sin(Math.max(0,age-.01)*(41+i*.49))
      }
      rig.put(hammers[i],frame,strike,y-contact,pivot,0,-throwAngle*swing)
      rig.put(strings[i],frame,x,y,nut)
      // A small transverse component keeps the wave visible from above.
      rig.stretch(strings[i],1,bend,bend*.32)
      if(dampers[i]){
        const lift=Math.max(depth,score?.pedal??0)
        rig.put(dampers[i],frame,muteX,y+.099*lift,.778,angle)
      }
    }
  }
}
