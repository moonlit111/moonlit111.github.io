import {arc,clamp,resident,smooth} from './residents.js'
import {bag,sequence,shuffled} from './activity.js'

const {sin,cos,PI}=Math
const ink=0x291832,brass=0xffbb4a,cream=0xffefbc
const palette={'#':ink,o:0xff971c,w:cream,p:0xf24161,b:0x36c9f6,g:0x35bb79}
const colors=Object.keys(palette)
const center=2.74,spacing=.232,base=1.397
const tray=(side,key)=>[side*(.31+colors.indexOf(key)*.27),1.505,center+side*1.489]

export const patterns=[
  ['小猫',
    '..##......##..',
    '..#o#....#o#..',
    '..#oo####oo#..',
    '.#oooowwoooo#.',
    '.#ooowwwwooo#.',
    '#oo#wwwwww#oo#',
    '#oo#wwppww#oo#',
    '#ooppwwwwppoo#',
    '.#owww##wwwo#.',
    '..##wwwwww##..',
    '....######....'],
  ['蝴蝶',
    '.....#..#.....',
    '.###..##..###.',
    '#pwp#....#pwp#',
    '#wopp####ppow#',
    '#oppb####bppo#',
    '.#bbb####bbb#.',
    '..#po####op#..',
    '.#pwo####owp#.',
    '.#oob#..#boo#.',
    '..#bb#..#bb#..',
    '...##....##...'],
  ['草莓',
    '......gg......',
    '...gg.gg.gg...',
    '..#gggggggg#..',
    '.#ppggppggpp#.',
    '.#pwpoppowpp#.',
    '.#ppppwppppp#.',
    '..#pwppppwp#..',
    '..#ppppwppp#..',
    '...#pwpppp#...',
    '....#ppwp#....',
    '.....####.....'],
  ['企鹅',
    '....######....',
    '...#bbbbbb#...',
    '..#bwwbbwwb#..',
    '..#w#wwww#w#..',
    '..#wpwoowpw#..',
    '.#bbwwwwwwbb#.',
    '#bbwwwwwwwwbb#',
    '.##wwwwwwww##.',
    '...#wwwwww#...',
    '...o######o...',
    '..ooo....ooo..'],
  ['蘑菇',
    '....######....',
    '..##ppwwpp##..',
    '.#wwppwwppww#.',
    '.#wwppppppww#.',
    '#pppwwppwwppp#',
    '#pppwwppwwppp#',
    '.############.',
    '...#wwwwww#...',
    '...#w#ww#w#...',
    '...#wwwwww#...',
    '....######....'],
  ['花束',
    '.....ppp......',
    '....ppwpp.oo..',
    '..oo.ppp.owoo.',
    '.owoo.g...oo..',
    '..oo..gg.gg...',
    '...gggggggg...',
    '..ggwggggwgg..',
    '...wwwwwwww...',
    '....wbbbbw....',
    '.....wwww.....',
    '......ww......']
].map(([name,...rows])=>{
  const dots=[]
  rows.forEach((row,j)=>[...row].forEach((key,i)=>{
    if(key!=='.')dots.push({x:i-6.5,z:5-j,key})
  }))
  return {name,rows,dots}
})

const choose=bag(patterns,20)
function plan({dots},side,roll){
  // Finish with a shared seam. One works from the centre out, the
  // other from the edge in, so both pairs of tweezers have clearance.
  const field=dots.filter(p=>side*p.z>0)
  const seam=dots.filter(p=>!p.z && p.x*side>0).sort((a,b)=>a.x-b.x)
  const style=Math.floor(roll()*4),order=shuffled(colors,roll),dir=roll()<.5?-1:1
  function rank({x,z,key}){
    const row=5-Math.abs(z)
    if(style===1)return order.indexOf(key)*100+row*16+x*dir
    if(style===2)return Math.abs(x)*100+row*16+x*dir
    if(style===3)return (row+Math.abs(x)*.65)*100+x*dir
    return row*16+x*dir*(row%2?1:-1)
  }
  field.sort((a,b)=>rank(a)-rank(b))
  let time=side>0?.04:.41
  const steps=field.concat(seam).map(({x,z,key})=>{
    const source=tray(side,key),target=[x*spacing,base,center+z*spacing]
    const distance=Math.hypot(source[0]-target[0],source[2]-target[2])
    const span=.81+.128*distance+.254*roll()
    const pause=roll()<.16?.35+.67*roll():0
    const start=time+pause
    time=start+span
    return {start,span,pause,key,source,target,height:.32+.194*roll(),check:roll()<.5}
  })
  return {side,steps,field:field.length}
}

export const mosaic=sequence(22,(roll,round)=>{
  const pattern=choose(round),teams=[plan(pattern,1,roll),plan(pattern,-1,roll)]
  const events=[],used=Object.fromEntries(colors.map(c=>[c,0]))
  const join=Math.max(...teams.map(team=>team.steps[team.field].start))
  const pace=1.09+roll()*.26
  let finish=0
  for(const {steps,field,side} of teams){
    const speed=join/steps[field].start
    steps.forEach((step,i)=>{
      if(i<field){
        step.start*=speed;step.span*=speed;step.pause*=speed
      }else{
        step.start=join+(i+(side<0?.19:0)-field)*pace
        step.span=pace;step.pause=0
      }
      step.slot=used[step.key]++
      finish=Math.max(finish,step.start+step.span)
      for(const [type,u] of [['pick',.19],['bead',.687]])
        events.push({time:step.start+step.span*u,type,side,x:step.target[0],color:colors.indexOf(step.key)})
    })
  }
  events.sort((a,b)=>a.time-b.time)
  events.push({time:finish,type:'complete'})
  return {pattern,teams,events,finish,duration:finish+4.53}
})

export function placement(elapsed,team){
  const {side,steps}=team
  const index=Math.max(0,steps.findLastIndex(p=>elapsed>=p.start-p.pause))
  const {source,target,start,span,height,check,pause}=steps[index]
  const u=clamp((elapsed-start)/span)
  const study=pause && elapsed<start?sin(PI*clamp(1+(elapsed-start)/pause))**2:0
  const home=[side*.784,1.797,center+side*1.536]
  const tip=u<.19?arc(home,source,u/.19,.078):u<.255?source:
    u<.687?arc(source,target,(u-.255)/.432,height):u<.766?target:
    arc(target,home,(u-.766)/.234,.29)
  if(study)tip[1]+=.16*study
  const grip=smooth((u-.17)/.078)*(1-smooth((u-.704)/.062))
  return {index,u,tip,grip,study,check}
}

export function beadWorkshop(g,rig,table,stool,cylinder,accent){
  const {box,cone,face}=g,{root,joint,put}=rig
  table(0,center,5.86,3.35,1.22)
  box(0,1.266,center,3.597,.101,2.683,0x3e4766)
  box(0,1.367,center,3.445,.026,2.59,0x80939e)
  for(let j=0;j<11;j++)for(let i=0;i<14;i++)
    cylinder((i-6.5)*spacing,base,center+(5-j)*spacing,.026,.067,0xc39582,5)

  // Each card is one joint. Its art and the actual peg positions use
  // the very same dot coordinates, including holes in the silhouette.
  box(2.346,1.266,center,1.049,.056,.929,ink)
  box(2.346,1.322,center,1,.014,.865,0xffdca1)
  box(2.346,1.35,center+.39,.43,.042,.105,brass)
  const cards=patterns.map(pattern=>{
    const m=joint()
    for(const {x,z,key} of pattern.dots){
      const p=(u,v)=>[(x+u)*.066,0,(z+v)*.066]
      face([p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5)],palette[key],1.21,m)
    }
    return {m,pattern}
  })

  function bead(x,y,z,c,m=0){
    cone(x,y,z,.107,.147,.107,c,8,m)
    cone(x,y+.147,z,.107,.008,.047,c,8,m)
    cone(x,y+.155,z,.047,-.076,.042,0x723546,8,m)
  }
  // Reserve only the largest count of each colour, reusing the same
  // geometry across patterns and hiding unused pieces between rounds.
  const bank={}
  colors.forEach((key,j)=>{
    const z=center+(j-2.5)*.544,c=palette[key]
    box(-2.342,1.267,z,.879,.079,.51,ink)
    for(let i=0;i<6;i++)bead(-2.342+(i%3-1)*.243,1.347,z+(Math.floor(i/3)-.5)*.239,c)
    for(const a of [-1,1])box(-2.342+a*.414,1.33,z,.05,.106,.51,brass)
    const count=Math.max(...patterns.map(p=>p.dots.filter(b=>b.key===key).length))
    bank[key]=Array.from({length:count},()=>{
      const m=joint()
      bead(0,0,0,c,m)
      return m
    })
  })
  const workers=[1,-1].map(side=>{
    const seat=center+side*2.166
    stool(0,seat,1.88)
    const work=resident(g,rig,root,[0,seat,side>0?0:PI,1],side>0?0x286481:accent,side>0?8:0)
    box(side*.985,1.27,center+side*1.489,1.677,.078,.304,ink)
    for(const key of colors){
      const [x,,z]=tray(side,key)
      bead(x,1.348,z,palette[key])
      box(x-.135,1.344,z,.023,.093,.3,brass)
    }
    const jaws=[-1,1].map(a=>{
      const m=joint()
      box(0,0,0,.03,.419,.056,brass,m)
      box(0,-.045,0,.028,.093,.043,cream,m)
      return {a,m}
    })
    return (t,elapsed,team,end)=>{
      const {index,u,tip,grip,study,check}=placement(elapsed,team)
      const reach=smooth((u-.254)/.427)*(1-smooth((u-.763)/.237))
      const inspect=smooth(end/.8)*(1-smooth((end-2.26)/.99))
      const sweep=smooth((end-2.81)/.97)
      const {steps}=team
      for(let k=0;k<=index;k++){
        const {key,slot,target}=steps[k]
        if(k===index && u<.19)break
        const [x,y,z]=k<index || u>=.687?target:tip
        const slide=smooth((sweep-(z-center+1.23)*.103)/.73)
        put(bank[key][slot],root,x,y+.31*slide,z,0,0,0,1-slide)
      }
      const [x,y,z]=tip
      for(const {a,m} of jaws)put(m,root,x+a*(.151-.042*grip),y+.113,z,0,0,a*(.26-.092*grip))
      const hold=[x,y+.412,z]
      const rest=arc([-side*(.684+.095*cos(t*1.49)),1.442,center+side*1.527],
        [-side*.521,2.253,center+side*1.535],inspect+.72*study,.15)
      work(t,side>0?[rest,hold]:[hold,rest],{
        sway:side*x*.355+.11*sin(t*3)*inspect-.105*study,look:side*x*.502+.22*inspect+study*(check?side*.65:-side*.62),
        lean:.194+.268*reach-.23*inspect-.18*study,tilt:side*.17*study,
        shift:reach*(.251+.207*(1-side*(z-center))),rise:.113*reach+.143*inspect,
        nod:-.325-.125*reach+inspect*(.487+.15*sin(t*7))+.19*study
      })
    }
  })
  rig.animate(t=>{
    const {elapsed,item:{pattern,teams,finish}}=mosaic(t)
    const end=elapsed-finish
    for(const {m,pattern:p} of cards)put(m,root,2.346,1.34,center,0,0,0,p===pattern?1-smooth((end-3.7)/.62):0)
    for(const key of colors)for(const m of bank[key])put(m,root,0,0,0,0,0,0,0)
    workers.forEach((work,i)=>work(t,elapsed,teams[i],end))
  })
}
