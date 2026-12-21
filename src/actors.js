import {campusLife} from './campus.js'

// Each joint occupies four RGBA texels. Three affine rows move the mesh.
// The last texel stores the character id for picking in the same depth pass.
const {sin,cos,PI,atan2}=Math
const clamp=x=>Math.max(0,Math.min(x,1))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
const pulse=(t,a,b,r=.45)=>smooth((t-a)/r)*smooth((b-t)/r)
const wrap=a=>atan2(sin(a),cos(a))
// Reserve two digits apiece for the interactive prop and its material.
export const actorBase=10000, pickBase=16

export function place(data,node,parent,x,y,z,yaw=0,pitch=0,roll=0,size=1){
  const i=(node-actorBase)*16,j=(parent-actorBase)*16
  const c=cos(yaw),s=sin(yaw),a=cos(pitch),b=sin(pitch),r=cos(roll),v=sin(roll)
  for(let k=0;k<3;k++){
    const q=j+k*4,m=i+k*4
    const u=parent?data[q]:Number(k===0),w=parent?data[q+1]:Number(k===1),d=parent?data[q+2]:Number(k===2)
    const l=u*c+d*s,f=d*c-u*s,h=w*r-l*v
    data[m]=(l*r+w*v)*size
    data[m+1]=(h*a+f*b)*size
    data[m+2]=(f*a-h*b)*size
    data[m+3]=u*x+w*y+d*z+(parent?data[q+3]:0)
  }
}

// A walk with eased starts, a pause at each end and a gradual turn.
function walk(time,seconds){
  const t=time%(2*seconds)
  const leg=t%seconds,back=t>=seconds
  const u=clamp(leg/(seconds-4.8))
  const a=smooth((leg-seconds+1.36)/1.17)
  return {pos:back?1-smooth(u):smooth(u),turn:back?1+a:a,
    speed:4*u*(1-u),rest:pulse(leg,seconds-4.7,seconds-1.32)}
}

export function route(i,t,season){
  const side=i%2?1:-1
  let x,y=.055,z,yaw,lean=0,skate=false,fly=false
  const path=walk(t+[0,0,2,9,5,11,1,9,3,8,0][i],i<2?11:15)
  const {pos,turn,rest}=path
  let {speed}=path
  if(i<2){
    // Classmates meet halfway between the two shops and greet each other.
    x=side*(2.16-1.19*pos)
    z=2.14+5.81*pos
    yaw=PI+side*(turn*PI+.18)
    yaw+=wrap(-side*PI/2-yaw)*rest*pos
  }else if(i<4){
    z=9.13+14.25*pos
    const bend=(z-13)*.43
    x=side*(2.35+1.62*Math.exp(-bend*bend))
    yaw=PI+turn*PI+side*.83*bend*Math.exp(-bend*bend)
    yaw+=wrap((pos>.5?side:-side)*PI/2-yaw)*rest
  }else if(i<6){
    // Climb the twenty stone treads and stop to study at the great hall.
    x=side*(1.63+.62*sin(pos*PI))
    z=24.86+9.88*pos
    y=.055+.16*Math.min(20,Math.max(0,Math.floor((z-25.81)/.38)+1))
    yaw=PI+turn*PI
    yaw+=wrap(-side*PI/2-yaw)*rest*pos
  }else if(i<8 && season===3){
    const a=t*.48+i*2.7
    x=side*19+1.34*sin(a)
    z=8.12+2.82*cos(a)
    yaw=atan2(1.34*cos(a),2.82*sin(a))
    lean=-.17+.09*sin(a*2)
    speed=.9;y=.18;skate=true
  }else if(i<8){
    x=side*(16.49+5*pos)
    z=i===6?14:29
    yaw=side*(PI*.5+turn*PI)
    yaw+=wrap(-yaw)*rest
    y=.586+.041*smooth(1-Math.abs(x-side*19)/.79)
  }else if(i<10){
    // The outer stalls are staffed. Shoppers stay on the bridge approach.
    x=side*(22.84+1.47*pos)
    z=19.24+.12*sin(t*.47+i)
    yaw=side*(PI*.5+turn*PI)
    yaw+=wrap(PI-yaw)*rest
    speed*=.42
  }else{
    const a=t*.072
    x=36*cos(a);z=27+25*sin(a);y=18+2.06*sin(3*a)+21*smooth((z-35)/15)
    yaw=atan2(-36*sin(a),-25*cos(a))
    lean=.12*sin(a*3);speed=0;fly=true
  }
  return {x,y,z,yaw,speed,rest:skate||fly?0:rest,lean,skate,fly,pos}
}

const coats=[0x4a3993,0xd34d35,0x268072,0xb24b84,0x3854a5,0x843055,0x9c273d,0x1d6b98,0x374673,0x80562c,0x5735b3]
const hair=[0x452637,0x98402e,0x312441,0xe8ad61,0x30263f,0x7d3c2a,0x613344,0x273252,0xb16b35,0x462b32,0xb9b5d1]
const gold=0xffbe4e,cream=0xfff0ca,ink=0x1b1835,wood=0x713c39
function character(i,season,g,joint){
  const {box,cone,face}=g
  const [root,body,head,eyes,cape,umbrella,book,lantern,wand,spark,shadow]=Array.from({length:11},joint)
  const skin=[0xffbd8c,0xe99c68,0xffcea0,0xad663f][i%4],tint=coats[i],locks=hair[i]
  const accent=[0xffad42,0x50ded5,0xee5864,0xf6eaaf][i%4]
  const skates=(i===6||i===7)&&season===3
  const limbs=[]
  function band(y,r,h,rt,color,m=body){cone(0,y,0,r,h,rt,color,10,m)}
  // Pleated cloak, collar, leather belt, enamel badge and separate satchel.
  band(-.26,.46,.83,.288,tint)
  band(-.24,.465,.067,.456,gold)
  band(.096,.397,.102,.38,wood)
  band(.495,.34,.115,.287,accent)
  box(0,.08,-.389,.146,.143,.04,gold,body)
  box(0,.217,-.307,.226,.314,.083,cream,body)
  box(0,.37,-.369,.099,.17,.053,accent,body)
  box(-.23,.319,-.273,.105,.118,.057,gold,body)
  box(0,.042,.365,.54,.45,.222,wood,body)
  box(0,.277,.408,.577,.175,.185,0xbf7244,body)
  box(0,.208,.511,.105,.137,.038,gold,body)
  if(i%3===1){
    box(0,.453,.38,.38,.23,.118,cream,body)
    for(const e of [-1,1])box(e*.19,.434,.394,.041,.29,.112,gold,body)
  }
  box(.117,-.61,0,.2,.64,.089,accent,cape)
  box(.117,-.533,-.003,.209,.083,.103,cream,cape)
  box(0,.006,0,.712,.691,.65,skin,head)
  box(0,.419,.025,.82,.354,.76,locks,head)
  box(0,.716,.019,.668,.125,.638,locks,head)
  box(0,.153,.279,.785,.427,.19,locks,head)
  box(-.045,.415,-.334,.284,.183,.123,locks,head)
  box(0,.122,-.331,.13,.038,.026,0x92454c,head)
  for(const e of [-1,1]){
    box(e*.368,.252,-.16,.095,.301,.34,locks,head)
    box(e*.392,.201,-.053,.105,.153,.126,skin,head)
    box(e*.247,.157,-.337,.119,.066,.027,0xdd705a,head)
    box(e*.152,-.067,-.339,.092,.131,.047,ink,eyes)
    box(e*.152,.004,-.369,.041,.047,.024,cream,eyes)
    box(e*.166,.384,-.344,.145,.041,.052,locks,head)
    if(i%3===0){
      for(const d of [-1,1]){
        box(e*.167,.264+d*.112,-.379,.265,.032,.032,wood,head)
        box(e*.167+.119*d,.158,-.379,.03,.21,.033,wood,head)
      }
      box(0,.27,-.389,.098,.033,.034,gold,head)
    }
    if(i%3===1)for(let j=0;j<3;j++)box(e*(.347+.017*j),.22-.16*j,.214,.166,.193,.172,j===2?accent:locks,head)
    if(season===3)box(e*.419,.216,.011,.118,.23,.31,accent,head)
    // Boots and knees are separate from the hem. Mittens follow the forearms.
    const [thigh,shin,sleeve,cuff]=Array.from({length:4},joint)
    limbs.push({e,thigh,shin,sleeve,cuff})
    box(0,-.31,0,.211,.32,.235,ink,thigh)
    box(0,-.291,0,.226,.334,.24,0x352337,shin)
    box(0,-.12,0,.249,.069,.266,wood,shin)
    box(0,-.341,-.041,.247,.163,.366,wood,shin)
    box(0,-.337,-.041,.25,.052,.381,ink,shin)
    box(0,-.19,-.147,.114,.055,.056,gold,shin)
    if(skates)box(0,-.409,-.047,.043,.08,.464,0xb2e5ff,shin)
    box(0,-.316,0,.227,.381,.254,tint,sleeve)
    box(0,-.198,0,.204,.239,.232,tint,cuff)
    box(0,-.218,0,.224,.074,.246,gold,cuff)
    box(0,-.348,-.004,.187,.158,.185,season===3?wood:skin,cuff)
  }
  if(i%3!==1){
    band(.667,.677,.091,.57,ink,head)
    band(.758,.573,.008,.01,ink,head)
    band(.765,.471,.563,.094,tint,head)
    band(.813,.45,.107,.385,accent,head)
    cone(.077,1.32,0,.112,.156,.015,gold,6,head)
    box(0,.826,-.426,.143,.107,.066,gold,head)
  }else{
    band(.626,.456,.195,.483,tint,head)
    band(.82,.487,.143,.071,tint,head)
    band(.934,.084,.109,.064,accent,head)
    band(.634,.47,.061,.465,accent,head)
  }
  // Props are hidden by collapsing their transforms until the appropriate act.
  box(0,-.16,0,.063,2.49,.064,wood,umbrella)
  box(0,2.32,0,.089,.121,.088,gold,umbrella)
  for(let j=0;j<10;j++){
    const p=a=>[1.16*cos(a*PI/5),1.971,1.16*sin(a*PI/5)]
    const col=j%2?accent:tint
    face([[0,2.33,0],p(j),p(j+1)],col,1,umbrella)
    face([p(j),p(j+1),[1.08*cos((j+.5)*PI/5),1.87,1.08*sin((j+.5)*PI/5)]],col,.83,umbrella)
  }
  for(const e of [-1,1]){
    box(.186*e,-.17,0,.36,.34,.058,0x793241,book)
    box(.185*e,-.133,.038,.32,.285,.033,cream,book)
    for(let j=0;j<3;j++)box(.19*e,-.07+.079*j,.058,.236,.019,.028,wood,book)
  }
  box(0,-.11,0,.054,.879,.056,wood,wand)
  box(0,.701,0,.107,.136,.104,0x66f9ff,wand)
  box(0,-.036,0,.55,.067,.066,0xaefcff,spark)
  box(0,-.28,0,.064,.55,.066,0xaefcff,spark)
  const glass=joint()
  box(0,-.188,0,.047,.201,.051,ink,lantern)
  box(0,-.406,0,.247,.284,.235,0xffeb84,glass)
  for(const v of [-.433,-.168])box(0,v,0,.304,.056,.298,wood,lantern)
  for(const e of [-1,1])box(e*.128,-.409,-.124,.033,.29,.03,wood,lantern)
  if(i===10){
    box(0,-.23,.13,.102,.093,3.22,0xbd784c,body)
    for(let j=-2;j<=2;j++)box(j*.101,-.26,1.626,.099,.132,1.12-.071*Math.abs(j),gold,body)
  }else band(0,.54,.008,.012,0x594261,shadow)
  return {root,head,body,cape,eyes,limbs,book,lantern,glass,wand,spark,umbrella,shadow}
}

export function cast(season,g){
  const owners=[]
  const scenery=campusLife(g,season,()=>actorBase+owners.push(-pickBase)-1)
  const people=coats.map((_,i)=>character(i,season,g,()=>actorBase+owners.push(i)-1))
  const data=new Float32Array(owners.length*16)
  for(let j=0;j<owners.length;j++)data[j*16+12]=pickBase+owners[j]
  // Only the luminous glass and the spell emit light, not the lantern
  // frame, gold embroidery or other similarly coloured parts of the pose.
  for(const {glass,spark} of people){
    data[(glass-actorBase)*16+13]=2
    data[(spark-actorBase)*16+13]=2
  }
  const walkers=people.map(()=>({}))
  const greetings=new Float32Array(people.length).fill(-100)
  const delay=new Float32Array(people.length)
  // Settle into a greeting, then ease back onto the shared timetable.
  const pause=(i,t)=>Math.min(3.7,delay[i]+Math.min(t,3))*(1-smooth((t-3)/9))
  function greet(id,t){
    const i=id-pickBase
    if(!people[i]||t-greetings[i]<.35)return
    delay[i]=pause(i,t-greetings[i])
    greetings[i]=t
  }
  function update(t,light,weather,view){
    const put=(node,parent,x,y,z,yaw,pitch,roll,size)=>place(data,node,parent,x,y,z,yaw,pitch,roll,size)
    const rain=smooth((weather[1]-.12)*2)
    const night=smooth((light.lamps-.4)*2.4)
    scenery(t,put)
    people.forEach((j,i)=>{
      const elapsed=t-greetings[i]
      const mobile=i===10||((i===6||i===7)&&season===3)
      const localTime=mobile?t:t-pause(i,elapsed)
      const {x,y,z,yaw,lean,skate,fly,rest,pos,speed:walking}=route(i,localTime,season)
      const speed=walking*(mobile?1:1-pulse(elapsed,0,3,.29))
      const u=t+i*1.93
      const phase=u*(skate?2.9:i<2?4.9:5.4)
      const step=sin(phase)
      const walker=walkers[i]
      walker.x=x;walker.y=y;walker.z=z
      walker.stride=Math.floor(phase/PI+.5)
      walker.speed=speed;walker.skate=skate
      walker.meeting=i<2 && pos*rest>.55 && !fly && elapsed>3
      const stride=speed*step,breath=sin(u*2.17)
      const greet=pulse(elapsed,0,3,.4)
      const coat=rain*Number(!fly&&!skate)
      const read=rest*Number(i===4||i===7||i===9)*(1-greet)*(1-coat)
      const wave=Math.max(greet,i<2?pos*rest:0)
      const cast=(i===2||i===5||i===8)?rest*(1-greet):0
      const carry=night*(1-read)*(1-coat)*Number(!skate&&!fly)
      const toward=atan2(-view.depth[0],view.depth[2])
      const facing=yaw+wrap(toward-yaw)*greet*(mobile?.14:.96)
      const tilt=skate?lean+.142*step:lean+.036*stride
      const scale=i===10?1.08:1+.049*cos(i*4)
      put(j.root,0,x,y,z,facing,0,0,scale)
      put(j.shadow,j.root,0,.006,0)
      put(j.body,j.root,0,.648+(skate?.072:0)+.047*stride*stride+.009*breath,0,
        .069*stride,-.041*speed-(skate?.16:fly?.23:0),tilt)
      const look=sin(u*.87)*(.18+.42*rest)*(1-read)*(1-greet)
      put(j.head,j.body,0,.598,0,look,-.25*read+.075*sin(u*4)*wave+.143*cast,.033*breath)
      const blink=1-.93*pulse(u%3.69,1.6,1.785,.075)
      const eye=(j.eyes-actorBase)*16
      put(j.eyes,j.head,0,.262,0)
      for(let k=1;k<12;k+=4)data[eye+k]*=blink
      put(j.cape,j.body,-.176,.526,.39,0,-.43-.45*speed-.133*sin(u*3),.147*sin(u*2))
      for(const {e,thigh,shin,sleeve,cuff} of j.limbs){
        const leg=e*stride
        const arm=e===1?wave:0
        const reach=e===1?cast:0
        const held=e===-1?coat:0
        const lift=skate?.41*Math.max(0,leg):0
        put(thigh,j.body,e*.17,0,0,0,fly?1.16:.51*leg+.154*speed,skate?.46*leg:0)
        put(shin,thigh,0,-.302,0,0,fly?-1.3:-.136*speed-.58*Math.max(0,-leg)-lift)
        const balance=skate?.92+.25*step*e:0
        put(sleeve,j.body,e*.354,.455,0,0,
          -.39*leg*(1-held)+.56*read+.4*held+.69*reach+(fly?.77:0),
          e*(.14+balance+.08*breath+arm*(1.84+.22*sin(t*7.4))))
        put(cuff,sleeve,0,-.282,0,0,
          .156+.98*read+1.02*held+.47*reach+.21*arm,
          e*(arm*(.55+.53*sin(t*7))-.44*read))
      }
      const left=j.limbs[0].cuff,right=j.limbs[1].cuff
      put(j.umbrella,j.body,-.397,.185,-.401,0,.121,-.15,coat)
      put(j.lantern,left,0,-.305,-.06,0,-.128+.24*stride,.18,carry)
      put(j.glass,j.lantern,0,0,0)
      put(j.book,j.body,0,.244,-.526,0,.55,0,read)
      put(j.wand,right,0,-.26,-.041,0,-1.21-.2*sin(u*3),0,cast)
      put(j.spark,j.wand,0,.831,0,0,0,u*2,.56+.32*sin(u*6))
      if(!fly){
        // Solve the stance height from the lower boot (or the blade). The
        // free leg can swing while the contact foot stays on the surface.
        let foot=Infinity
        for(const {shin} of j.limbs){
          const k=(shin-actorBase)*16
          foot=Math.min(foot,data[k+7]-data[k+5]*(skate?.409:.341)-data[k+6]*.04)
        }
        const start=(j.body-actorBase)*16,end=(people[i+1].root-actorBase)*16
        for(let k=start;k<end;k+=16)if(k!==(j.shadow-actorBase)*16)data[k+7]+=y-foot
      }
    })
    return data
  }
  return {data,update,greet,people,walkers}
}
