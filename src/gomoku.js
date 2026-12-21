import {arc,mix,resident,smooth} from './residents.js'
import {bag,sequence} from './activity.js'
import {playGame} from './strategy.js'

const {sin,PI}=Math
const pitch=.21
const ink=0x17142a,ivory=0xfff2d6,brass=0xeaa342
// Validated openings with wins for both colours. Reflect and rotate the
// solved board as a whole, preserving every block and the final line.
const openings=[139,11,58,2,71,76,38,78]
const choose=bag(openings,10),solved=new Map()
export const tournament=sequence(12,(roll,round)=>{
  const seed=choose(round)
  if(!solved.has(seed))solved.set(seed,playGame(seed))
  const game=solved.get(seed)
  const swap=roll()<.5,a=roll()<.5?1:-1,b=roll()<.5?1:-1
  const orient=([x,z])=>swap?[z*a||0,x*b||0]:[x*a||0,z*b||0]
  const moves=game.moves.map(orient),win=game.win.map(orient)
  const tempo=[.76+.47*roll(),.76+.47*roll()]
  const events=[]
  let time=0
  const turns=moves.map(([x,z],i)=>{
    const side=i%2?1:-1
    const action=game.decisions[i]
    const urgent=action==='win' || action==='block'
    const study=urgent?.16+.59*roll():i<3?.23+roll()*.63:
      (.38+roll()**1.7*3.45+(action==='build'?.68:0))*tempo[i%2]
    const start=time
    const take=start+study
    const flight=1.19+roll()*.425+.056*Math.hypot(x,z)
    const hover=!urgent && roll()<.33?.14+roll()*.41:0
    const land=take+flight*.61+hover
    events.push({time:take+.22*flight,type:'pick',side},{time:land,type:'stone',x:x*pitch,side})
    time=take+flight+hover
    return {start,take,flight,hover,action,land,style:Math.floor(roll()*4),
      bend:roll()*.42-.21,height:.34+roll()*.251,glance:roll()<.5?-1:1}
  })
  events.push({time:turns.at(-1).land+.3,type:'win'},{time:time+2.16,type:'clear'})
  return {moves,win,turns,events,duration:time+3.76,finish:time,seed}
})
const bowl=e=>[e*1.29,1.135,e*1.968]
const stock=i=>{
  const [x,y,z]=bowl(i%2?1:-1)
  const n=Math.floor(i/2)
  return [x+.198*(n%3-1),y+(n<6?.093:0),z+.198*(Math.floor(n%9/3)-1)]
}
const point=([x,z])=>[x*pitch,.976,z*pitch]
export function match(t){
  const {item,elapsed,next}=tournament(t)
  const {moves,win,turns,round,finish}=item
  const end=elapsed-finish
  const i=end>=0?moves.length:turns.findLastIndex(turn=>turn.start<=elapsed)
  const turn=turns[Math.min(i,moves.length-1)]
  const {take,start,flight,hover,height,bend,style,glance}=turn
  const delay=Math.min(hover,Math.max(0,elapsed-take-.477*flight))
  const u=end>=0?1:Math.max(0,(elapsed-take-delay)/flight)
  const think=smooth((elapsed-start)/.36)*(1-smooth((elapsed-take+.29)/.33))
  const e=i%2?1:-1
  const progress=(u-.22)/.39
  const lift=arc(stock(i),point(moves[Math.min(i,moves.length-1)]),progress,height)
  if(progress>0 && progress<1)lift[0]+=bend*sin(PI*progress)**2
  return {i,u,e,lift,end,moves,win,round,next,style,glance,think}
}

export function chessTable(g,rig,table,local){
  const {box,cone}=g,{joint,put}=rig
  const frame=rig.frame(.37,3.46,-.06)
  const sides=[-1,1]
  function disc(x,y,z,r,h,c,n=12,m=0){
    cone(x,y,z,r,h,r,c,n,m)
    cone(x,y+h,z,r,.002,0,c,n,m)
  }
  local(.37,3.46,-.06,()=>{
    table(0,0,4.52,4.612,.72)
    box(0,.768,0,3.4,.136,3.4,0x90412e)
    box(0,.848,0,3.41,.03,3.41,brass)
    box(0,.896,0,3.34,.066,3.34,0xd99048,6)
    for(let i=-7;i<=7;i++){
      box(0,.963,i*pitch,2.95,.01,.015,0x462334)
      box(i*pitch,.963,0,.015,.01,2.95,0x462334)
    }
    for(const x of [-4,0,4])for(const z of [-4,0,4])disc(x*pitch,.973,z*pitch,.037,.004,ink)
    for(const e of sides){
      const [x,,z]=bowl(e)
      cone(x,.77,z,.17,.257,.325,0x4c2634,14)
      disc(x,1.025,z,.33,.041,brass,14)
      disc(x,1.065,z,.315,.04,0x472136,14)
      for(let j=-1;j<2;j++)for(let k=-1;k<2;k++)
        disc(x+j*.148,1.096,z+k*.148,.071,.035,e>0?ivory:ink,8)
      // Piped floor cushions and inlaid corners.
      const c=e>0?0x286072:0xa73442
      box(0,.083,e*2.486,1.91,.197,.91,c)
      box(0,.28,e*2.486,1.93,.035,.94,brass)
      box(0,.315,e*2.486,1.83,.087,.85,c)
      for(const a of sides){
        box(a*1.56,.964,e*1.56,.174,.017,.041,0x853426)
        box(a*1.56,.964,e*1.56,.041,.017,.174,0x853426)
        box(a*.89,.333,e*2.486,.055,.04,.77,brass)
      }
    }
  })
  const players=sides.map(e=>resident(g,rig,frame,[0,e*2.486,e>0?0:PI,.411],
    e>0?0x30657a:0xb73040,e>0?8:6))
  const stones=Array.from({length:30},(_,i)=>{
    const m=joint()
    cone(0,0,0,.086,.036,.101,i%2?0xc1a893:ink,12,m)
    cone(0,.036,0,.101,.034,.085,i%2?ivory:0x28213d,12,m)
    cone(0,.07,0,.085,.023,0,i%2?ivory:0x352d4d,12,m)
    box(.028,.083,-.017,.033,.009,.027,i%2?ivory:0xa0a5cc,m)
    return m
  })
  const last=joint(2)
  disc(0,0,0,.035,.007,0xff483a,8,last)
  const line=Array.from({length:5},()=>{
    const m=joint(2)
    box(0,0,0,.22,.027,.052,0xff9f19,m)
    box(0,0,0,.033,.031,.13,0xffeca2,m)
    return m
  })
  rig.animate(t=>{
    const {i,u,e,lift,end,moves,win,think,style,glance}=match(t)
    stones.forEach((m,k)=>{
      const home=stock(k)
      let pos=home
      if(k===i && k<moves.length)pos=lift
      else if(k<i){
        const back=(end-2.05-(moves.length-k)*.023)/.69
        pos=back>0?arc(point(moves[k]),home,back,.23):point(moves[k])
      }
      put(m,frame,...pos)
    })
    const recent=Math.min(moves.length-1,u>=.61?i:i-1)
    const [x,y,z]=point(moves[Math.max(0,recent)])
    put(last,frame,x,y+.095,z,0,0,0,recent<0?0:1-smooth(end*3))
    const angle=Math.atan2(win[1][1]-win[0][1],win[1][0]-win[0][0])
    line.forEach((m,k)=>{
      const [x,,z]=point(win[k])
      put(m,frame,x,1.083,z,angle,0,0,smooth((end+.35-k*.119)*6)*(1-smooth((end-1.78)*5)))
      if(win[1][0]!==win[0][0] && win[1][1]!==win[0][1])rig.stretch(m,0,1.414)
    })
    sides.forEach((side,j)=>{
      const active=side===e && end<0
      const pick=active?smooth(u/.2)*(1-smooth((u-.22)/.29)):0
      const reach=active?smooth((u-.22)/.37)*(1-smooth((u-.68)/.31)):0
      const wince=smooth((end+.23)/.48)*(1-smooth((end-1.23)/.72))
      const winner=(moves.length%2?-1:1)===side
      const cheer=winner?wince:0
      const study=think*(active?1:.59)
      const follow=!active && end<0?smooth(u/.22)*(1-smooth((u-.57)/.38)):0
      const pose=active?style:(style+1)%4
      const chin=pose===0?study:0,pointing=pose===1?study:0
      const glanceUp=pose===2?study:0
      const scan=sin(t*2.7+j)*study*glance
      const watch=active?pick+reach:follow
      const hand=[side*(.54+.071*scan),1.151+.09*study,side*(1.655+.137*chin)]
      const over=p=>[p[0],p[1]+.164,p[2]+side*.023]
      const play=active?(u<.22?arc(hand,over(stock(i)),u/.22,.21):
        u<.66?over(lift):arc(over(lift),hand,(u-.66)/.32,.28)):
        arc(hand,[side*.612,2.025,side*1.975],cheer,.094)
      const brace=[-side*(.49+.12*reach),1.103+.016*sin(2*t+j),side*(1.68-.45*reach)]
      const rest=arc(arc(brace,[-side*.21,1.45,side*1.834],chin+.53*follow,.064),
        [-side*(.34+.19*scan),1.273,side*1.18],pointing,.069)
      const focus=mix(mix(x,lift[0],watch),x+.55*scan,study)
      const nod=sin((end+.4)*6.45)*wince
      players[j](t,j?[rest,play]:[play,rest],{
        lean:.13+reach*.477+.184*pick+.105*follow+.124*study-.21*glanceUp+.23*wince-.358*cheer,
        shift:reach*(.441-.22*lift[2]*side)+.096*pick+.067*follow+.11*pointing,
        rise:.186*reach+.15*cheer+.067*nod,
        sway:.359*pick+reach*(lift[0]*side*.56-.164)-.117*chin+.104*scan+.042*sin(t*2),
        look:side*(.14+.26*watch)*focus+.214*scan,
        tilt:.126*glance*study+.093*nod,
        nod:-.274-.19*reach-.138*pick+.13*follow+.29*glanceUp-.112*pointing+.05*scan+.192*nod+.237*cheer
      })
    })
  })
}
