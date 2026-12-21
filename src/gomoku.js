import {arc,mix,resident,smooth} from './residents.js'
import {playGame} from './strategy.js'

const {sin,PI}=Math
const pitch=.21
const ink=0x17142a,ivory=0xfff2d6,brass=0xeaa342
// Compute each game once, never during a render pass. The clock drives the
// players, bowls and board together even after a pause or a skipped frame.
let matches
export function games(){
  return matches??=[139,11,58].map(seed=>{
    const game=playGame(seed)
    let total=0
    const times=game.moves.map(([x,z],i)=>{
      const start=total
      total+=1.67+.12*Math.hypot(x,z)+.25*sin(i*1.41+seed)
      return start
    })
    times.push(total)
    return {...game,times,duration:total+3.46}
  })
}
const bowl=e=>[e*1.29,1.135,e*1.968]
const stock=i=>{
  const [x,y,z]=bowl(i%2?1:-1)
  const n=Math.floor(i/2)
  return [x+.198*(n%3-1),y+(n<4?.093:0),z+.198*(Math.floor(n%9/3)-1)]
}
const point=([x,z])=>[x*pitch,.976,z*pitch]
export function match(t){
  const series=games()
  let time=t%series.reduce((v,g)=>v+g.duration,0),round=0
  while(round<series.length-1 && time>=series[round].duration)time-=series[round++].duration
  const {moves,times,win}=series[round]
  const end=time-times.at(-1),i=end>=0?moves.length:times.findIndex(a=>a>time)-1
  const u=end>=0?1:(time-times[i])/(times[i+1]-times[i])
  const e=i%2?1:-1
  const lift=arc(stock(i),point(moves[Math.min(i,moves.length-1)]),(u-.22)/.39,.434)
  return {i,u,e,lift,end,moves,win,round}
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
  const stones=Array.from({length:Math.max(...games().map(g=>g.moves.length))},(_,i)=>{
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
    const {i,u,e,lift,end,moves,win}=match(t)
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
      const think=!active && end<0?smooth(u/.22)*(1-smooth((u-.57)/.38)):0
      const watch=active?pick+reach:think
      const hand=[side*.54,1.151,side*1.655]
      const over=p=>[p[0],p[1]+.164,p[2]+side*.023]
      const play=active?(u<.22?arc(hand,over(stock(i)),u/.22,.21):
        u<.66?over(lift):arc(over(lift),hand,(u-.66)/.32,.28)):
        arc(hand,[side*.612,2.025,side*1.975],cheer,.094)
      const brace=[-side*(.49+.12*reach),1.103+.016*sin(2*t+j),side*(1.68-.45*reach)]
      const rest=arc(brace,[-side*.21,1.44,side*1.77],think,.077)
      const focus=active?lift[0]:mix(x,lift[0],watch)
      const nod=sin((end+.4)*6.45)*wince
      players[j](t,j?[rest,play]:[play,rest],{
        lean:.13+reach*.477+.184*pick+.163*think+.23*wince-.358*cheer,
        shift:reach*(.441-.22*lift[2]*side)+.096*pick+.087*think,
        rise:.186*reach+.15*cheer+.067*nod,
        sway:.359*pick+reach*(lift[0]*side*.56-.164)-.117*think+.042*sin(t*2),
        look:side*(.14+.26*watch)*focus+.08*sin(4*t)*think,
        nod:-.274-.19*reach-.138*pick+.13*think+.192*nod+.237*cheer
      })
    })
  })
}
