import {pickId,inTower,roofHeight} from './castleMap.js'
import {resident,roomRig} from './residents.js'
import {upperRoll,balcony,listen,passage} from './audience.js'
import {furniture} from './rooms.js'
import {hall,library,office} from './greatHall.js'
import {stairs,clocktower,observatory,tower} from './towers.js'
import {alchemy,lounge,gallery,classroom} from './classrooms.js'

const builders={hall,library,office,stairs,clocktower,observatory,tower,alchemy,lounge,gallery,classroom}
const woodwork={tower:6,hall:6,library:4,office:1,stairs:7,clocktower:5,observatory:3,alchemy:2,lounge:6,gallery:7,classroom:4}

export function makeCastle(id,g,scale,offset){
  const rig=roomRig(scale,offset)
  rig.visitors=[]
  const roll=upperRoll(furniture(g,woodwork.classroom).books)
  for(const [zone,students] of Object.entries(roll)){
    for(const [role,col] of students)rig.visitors.push({zone,role,col})
  }
  // Geometry, poses, pick IDs and lamps all share the same floor transform.
  function place(name,x,y,z,yaw=0,size=1){
    const root=rig.joint()
    rig.animate(()=>rig.put(root,rig.root,x,y,z,yaw,0,0,size))
    const interactive=(action,draw)=>g.interactive(pickId(name,action),draw)
    g.section(x,y,z,yaw,size,()=>interactive(0,()=>furnish(name,{...g,interactive},{...rig,root})))
  }
  if(id==='office')furnish(id,g,rig)
  else if(inTower(id)){
    g.interactive(pickId('tower'),()=>furnish('tower',g,rig))
    place('classroom',-13.6,0,0)
    place('alchemy',13.6,0,0)
    place('observatory',0,roofHeight,0)
  }else{
    furnish('hall',g,rig)
    place('stairs',0,0,0)
    place('clocktower',0,6.35,8.56,0,1.54)
    place('library',-20.19,0,-2.16,Math.PI/2,.894)
    place('lounge',19.96,0,-2.06,-Math.PI/2,1.027)
    place('gallery',18.54,8.65,12.485,0,.669)
    balcony(g,rig,rig.visitors)
  }
  return rig.finish()
}

function furnish(id,g,rig){
  rig={...rig,zone:id}
  const move=(...args)=>g.articulated(rig,...args)
  const items=furniture(g,woodwork[id])
  const {box,cone,arch,wall,local,face,beam,rand,pick}=g
  const {sin,cos,PI}=Math
  const {dark,oak,edge,gold,paper,milk,brass,blue,books,cylinder}=items
  const dusk=0x28203e, navy=0x2a305e, jade=0x258878, deep=0x29315c, red=0x982045,
      fog=0x9685a1, stone=0x8e7892, shadow=0x514162, ledge=0xb88a76,
      ink=0x211933, gilt=0xf3ad4e, pale=0xffedac, glow=0xffcd63, plum=0x6a344b,
      iron=0x482740, sides=[-1,1], tau=2*PI
  function ring(x,y,z,r,d,col,flat=false,mat=0,n=48){
    for(let j=0;j<n;j++){
      let pt=(i,k)=>flat?[x+cos(i*tau/n)*k,y,z+sin(i*tau/n)*k]:[x+cos(i*tau/n)*k,y+sin(i*tau/n)*k,z]
      if(d===r)face([pt(j,r),pt(j+1,r),[x,y,z]],col,1,mat)
      else face([pt(j,r),pt(j+1,r),pt(j+1,r-d),pt(j,r-d)],col,1,mat)
    }
  }
  function star(x,y,z,r,col=pale,flat=false,mat=2,tips=4){
    let pt=(i,k)=>flat?[x+cos(i*PI/tips)*k,y,z+sin(i*PI/tips)*k]:[x+cos(i*PI/tips)*k,y+sin(i*PI/tips)*k,z]
    for(let i=0;i<tips*2;i++)face([[x,y,z],pt(i,i%2?.29*r:r),pt(i+1,i%2?r:.29*r)],col,1,mat)
  }
  function moon(x,y,z,r,flat=false,mat=2){
    const d=r/10
    for(let j=-10;j<=10;j++){
      let start;
      for(let i=-10;i<=11;i++){
        let paint=i*i+j*j<106 && (i-4)**2+(j-4)**2>84
        if(paint && start===undefined)start=i
        if(!paint && start!==undefined){
          let cx=x+(start+i-1)*d/2,col=j>4?pale:j<-6?gilt:glow
          if(flat)box(cx,y,z+j*d,d*(i-start)+.003,.025,d*1.01,col,mat)
          else wall(cx,y+(j-.5)*d,z,d*(i-start)+.003,d*1.01,col,1,mat)
          start=undefined
        }
      }
    }
    star(x+r*.52,y+(flat?.03:r*.46),z+(flat?r*.46:-.03),r*.42,pale,flat,mat)
    star(x+r*.03,y+(flat?.03:r*.02),z+(flat?r*.02:-.03),r*.18,pale,flat,mat)
  }
  function candle(x,y,z,h=.5,lit=1){
    cylinder(x,y,z,.11,.06,brass,8)
    box(x,y+.05,z,.132,h,.138,0xffe4ac)
    box(x,y+h+.043,z,.069,.105,.068,ink)
    cone(x,y+h+.125,z,.032,.084,.102,0xff9637,6,2)
    cone(x,y+h+.204,z,.102,.226,.01,0xfff9ad,6,2)
    if(lit)g.light(x,y+h+.21,z,2.95,0xff953f,lit)
  }
  function rug(x,z,w,d,col){
    box(x,.019,z,w,.044,d,iron)
    box(x,.063,z,w-.092,.028,d-.092,col)
    for(let a of sides){
      for(let v of [.135,.249]){
        box(x+a*(w/2-v),.093,z,.036,.021,d-.246,gilt)
        box(x,.093,z+a*(d/2-v),w-.26,.021,.04,gilt)
      }
      for(let j=0;j<w*4;j++)box(x-w/2+.11+j/4,.046,z+a*(d/2+.083),.119,.023,.21,paper)
      for(let b of sides)star(x+(w/2-.43)*a,.12,z+(d/2-.43)*b,.23,gilt,true,0)
    }
  }
  function post(x,z,H,col=stone,w=.6){
    box(x,0,z,w,H,w,col,1)
    box(x,.4,z-w/2,w*.53,H-.81,.15,shadow,1)
    box(x,.4,z-w/2-.08,w*.18,H-.81,.14,ledge)
    for(let [y,l,k,t] of [[0,.42,1.65,shadow],[.42,.58,1.39,col],[1,.14,1.5,brass],[1.14,.13,1.24,iron],[H-1.06,.12,1.21,brass],[H-.94,.49,1.45,shadow],[H-.45,.295,1.64,col],[H-.155,.18,1.45,brass]]){
      box(x,y,z,w*k,l,w*k,t)
    }
    cone(x,H+.025,z,w*.5,w*.68,.02,gilt,4)
  }
  function lancet(x,y,z,w,h,glaze=0x5662cd){
    local(x,z,0,()=>{
      for(let [e,f,c,m] of [[.46,0,shadow,1],[.29,-.013,ledge,1],[.21,-.033,ink,0],[.08,-.046,brass,0],[0,-.058,navy,0],[-.135,-.076,glaze,2]])
        arch(0,y-e*.55,f,w+e*1.7,h+1.86*e,c,m)
      let r=w*.43,base=y+h-w*.72
      for(let a of sides){
        let u=a*w*.218
        arch(u,y+.11,-.088,w*.41,h-w*.43,ink)
        arch(u,y+.205,-.096,w*.35,h-w*.55,0x378ee2,2)
        arch(u,y+.21,-.101,w*.265,h-w*.74,0x75dbff,2)
        arch(u,y+.21,-.105,w*.21,h-w*.82,glaze,2)
        wall(u,y+.2,-.118,w*.024,h-w*.86,brass)
        for(let j=0;j<4;j++){
          let v=y+.16+(base-y-.15)*j/4,b=(base-y-.15)/4
          for(let k of sides)beam(u+k*w*.138,v,u-k*w*.135,v+b,-.124,.031,navy)
          if(j%2===0)star(u,v+b/2,-.14,.13,pale)
        }
      }
      for(let j=1;j<4;j++){
        let v=y+.16+(base-y-.15)*j/4
        wall(0,v,-.127,w*.88,.075,dark)
        wall(0,v+.066,-.129,w*.88,.021,brass)
      }
      ring(0,base+.28*w,-.13,.157*w,.157*w,ink)
      ring(0,base+.28*w,-.142,.144*w,.022*w,gilt)
      star(0,base+.28*w,-.15,w*.116)
      box(0,y-.32,-.072,w+.74,.24,.62,ledge,1)
      box(0,y-.156,-.072,w+.81,.092,.686,brass)
      if(w<5)g.light(0,y+h*.48,-1,5.65,0x528dff,.86)
    })
  }
  function banner(x,y,z,w,h,c,sign=true){
    box(x,y,z,w+.44,.104,.132,gilt)
    for(let a of sides)box(x+(w/2+.25)*a,y-.064,z,.163,.184,.166,pale)
    for(let i of [0,1]){
      let v=y-h+i*.13,col=i?c:brass
      face([[x-w/2,y,z-i*.026],[x+w/2,y,z-i*.026],[x+w/2,v,z-i*.026],[x,v-w*.4,z-i*.026],[x-w/2,v,z-i*.026]],col)
    }
    for(let a of sides)wall(x+a*(w/2-.095),y-h+.096,z-.045,.048,h-.1,gilt)
    for(let v of [.185,h-.152,h-.28])wall(x,y-v,z-.051,w,.055,gilt)
    if(sign)moon(x,y-h*.5,z-.068,w*.36,false,0)
    else star(x,y-h*.48,z-.075,w*.425,pale,false,0,8)
  }
  function rail(x,y,z,w){
    for(let v of [0,1.03]){
      box(x,y+v,z,w,.135,.171,oak,6)
      box(x,y+v+.106,z,w,.048,.181,brass)
    }
    let n=Math.round(w/.46)
    for(let j=0;j<=n;j++){
      let u=x+w*(j/n-.5),big=j===0||j===n
      box(u,y,z,big?.246:.086,big?1.28:1.06,big?.246:.077,edge)
      box(u,y+.427,z,.146,.217,.141,brass)
      if(big)cone(u,y+1.28,z,.212,.265,.018,gilt,4)
    }
  }
  function tome(x,y,z,c=jade,w=1,a=0){
    local(x,z,a,()=>{
      box(0,y,0,w,.066,w*.72,c)
      box(0,y+.066,0,w-.048,.168,w*.62,paper)
      box(0,y+.216,0,w,.043,w*.72,c)
      box(0,y+.04,-w*.321,w,.185,.082,c)
      for(let s of sides)wall(s*w*.38,y+.018,-w*.367,.045,.215,gilt)
      wall(0,y+.071,-w*.369,.26,.092,paper)
      box(0,y+.259,0,.326,.009,.205,gilt)
    })
  }
  function reading(x,y,z,a=0,size=1){
    local(x,z,a,()=>{
      for(let s of sides){
        let pt=(u,v,h)=>[u*s*size,y+(.125*u+h)*size,v*size]
        function page(l,r,b,t,H,c){face([pt(l,b,H),pt(r,b,H),pt(r,t,H),pt(l,t,H)],c)}
        page(.0,.713,-.529,.529,.013,red)
        for(let j=0;j<4;j++)page(.007,.659-j*.011,-.47,.476,.039+j*.029,j===3?milk:paper)
        for(let j=0;j<6;j++)page(.087,j%3?.53:.39,-.3+j*.114,-.27+j*.114,.138,j===5?red:oak)
      }
      box(0,y+.15,-.36,.072,.014,.599,red)
    })
  }
  let visitor=rig.visitors.findIndex(v=>v.zone===id)
  function guest(x,z,yaw,seat=0,high=0){
    const {role,col}=rig.visitors[visitor]
    pupil(x,z,yaw,role,col,seat,high)
  }
  function pupil(x,z,yaw,role,col,seat=.973,high=0,look=0){
    const node=rig.joint()
    let home
    if(id!=='hall'){
      const index=inTower(id)?visitor++:rig.visitors.push({zone:id,role,col})-1
      home=passage(g,rig,x,high,z,index)
    }
    const pose=resident(g,rig,node,[0,0,0,seat],col,role)
    rig.animate((t,sky)=>{
      const size=home?home(sky):1
      rig.put(node,rig.root,x,high+(1-size)*1.58,z,yaw,0,0,size)
      const phase=t*1.17+role+z+x,turn=Math.max(0,sin(phase*.53)),up=sky?.hour%6<.08?1:0
      const lift=seat?.22*Math.max(0,sin(phase)):0
      const hands=seat?[[-.364,1.716,-.948],[.36,1.681+lift,-.93+lift*.7]]:[[-.415,.979,-.19],[.46,1.079,-.25]]
      const posture={lean:seat?.126:.02,nod:up?.25:seat?-.34+.13*turn:.083*sin(phase),
        look:look+.27*turn,sway:.037*cos(phase),tilt:.045*sin(phase),rise:seat?.012*turn:.052*turn}
      if(id==='hall')listen(sky,x,z,yaw,posture,hands)
      pose(t,hands,posture)
    })
  }
  function specks(w,h,d,n){
    for(let i=0;i<8;i++)move(0,0,0,()=>{
      for(let j=i;j<n;j+=8){
        const r=.018+rand()*.034
        box((rand()-.5)*w,.42+rand()*h,(rand()-.5)*d,r,r,r,pick([0xffd584,0xf7cb89,0xfbe7ae,0x83dbff]),2)
      }
    },t=>[.088*sin(t+i),.27*sin(.72*t+i*2),.089*cos(t+i)])
  }

  function cog(x,y,z,r,n,c,speed=n===48?-.045:2.16/n){
    move(x,y,z,()=>{
      ring(x,y,z,r,r*.192,c)
      ring(x,y,z-.02,r*.931,r*.056,gilt)
      ring(x,y,z,r*.28,r*.28,c)
      for(let i=0;i<n;i++){
        let pt=(a,k)=>[x+cos(a*tau/n)*r*k,y+sin(a*tau/n)*r*k,z]
        face([pt(i-.31,.98),pt(i+.31,.98),pt(i+.22,1.084),pt(i-.22,1.084)],c)
        if(i%(n/6)===0)beam(x,y,...pt(i,.85).slice(0,2),z-.017,r*.098,c)
      }
    },t=>[0,0,0,0,0,t*speed])

  }

  function hands(x,y,z,r){
    for(const [period,len,w] of [[1,.886,.048],[12,.617,.081]]){
      move(x,y,z,()=>{
        beam(x,y-r*.181,x,y+r*len,z,r*(w+.043),ink)
        beam(x,y-r*.153,x,y+r*len,z-.012,r*w,gilt)
        wall(x,y,z-.022,r*w*.416,r*len,pale,1,2)
        star(x,y+r*len,z-.029,r*.096)
      },(t,sky)=>[0,0,0,0,0,-tau*(sky?.hour??0)/period])
      z-=.048
    }
  }

  function fireplace(H,back){
    box(0,0,-.134,3.624,H,.473,0x7c5569,1)
    box(0,.011,-.656,3.976,.31,1.456,shadow,1)
    arch(0,.318,-.442,3.442,3.362,brass)
    arch(0,.318,-.479,3.281,3.221,ink)
    arch(0,.318,-.521,2.744,2.875,0x501627)
    arch(0,.314,-.536,2.265,2.307,0x931d21)
    for(let i=-4;i<=4;i++){
      let x=i*.236,h=1.421+rand()*.704-.214*Math.abs(i)
      move(x,.289,back-.829,()=>{
        cone(x,.289,-.829,.289,h,.005,0xff6124,5,2)
        cone(x,.3,-.944,.185,h*.698,.008,i%2?glow:pale,5,2)
      },t=>[0,0,0,0,0,.056*sin(t*6+i),.957+.088*sin(7*t+i*3)])
      box(x,.501,-1.073,.057,.62,.064,ink)
    }
    for(let y of [.516,.944])box(0,y,-1.08,2.377,.077,.076,ink)
    for(let a of sides){
      box(a*1.495,.33,-.62,.403,2.021,.664,ledge,1)
      box(a*1.497,2.302,-.662,.54,.185,.791,brass)
      box(a*1.497,.315,-.662,.585,.32,.861,shadow)
    }
    for(let i=0;i<3;i++)box(0,3.37+i*.158,-.378,3.654+.17*i,.16,1.184+.091*i,i===1?brass:oak)
    for(let i=0;i<3;i++)candle(-1.456+i*.304,3.86,-.79,.493+i*.265,0)
    for(let i=0;i<3;i++)tome(1.131,3.859+i*.264,-.676,books[i],.847,.091*i)
    ring(0,6.301,-.389,1.441,1.441,ink)
    ring(0,6.301,-.427,1.437,.112,gilt)
    ring(0,6.301,-.451,1.229,.047,brass)
    moon(0,6.301,-.511,.884)
    for(let a of sides)star(a*1.462,7.432,-.492,.162)
    g.light(0,1.556,-1.556,6,0xff6b2b,1.636)
    g.light(0,4.66,-1.76,4.158,0xffb45a,.801)
  }

  function telescope(x,z,a){
    local(x,z,a,()=>{
      for(let i=0;i<3;i++)local(0,0,i*tau/3,()=>{
        beam(0,2.543,1.088,.076,0,.143,oak)
        beam(0,2.543,1.088,.076,-.023,.051,gilt)
        box(1.044,.066,0,.189,.215,.174,brass)
      })
      cylinder(0,2.402,0,.371,.267,brass,10)
      function tube(x1,x2,r,t,c){
        let point=(x,y,j)=>[x-.371*y*cos(j*PI/8),2.875+.4*x+.927*y*cos(j*PI/8),y*sin(j*PI/8)]
        for(let j=0;j<16;j++)face([point(x1,r,j),point(x1,r,j+1),point(x2,t,j+1),point(x2,t,j)],c,.833+.32*cos(j*PI/8))
      }
      tube(-1.531,1.104,.129,.359,deep)
      for(let [x,r] of [[-1.49,.175],[-1,.245],[-.88,.259],[-.231,.296],[.433,.352],[1.015,.421]])tube(x,x+.114,r,r,brass)
      tube(1.129,1.134,.418,.362,gilt)
      tube(1.135,1.136,.364,.004,blue)
    })
  }
  builders[id]({...g,...items,g,rig,move,ring,star,moon,candle,rug,post,lancet,banner,rail,tome,reading,pupil,guest,specks,
    cog,hands,fireplace,telescope,dusk,navy,jade,deep,red,fog,stone,shadow,ledge,ink,gilt,pale,glow,plum,iron,sides,tau})
}
