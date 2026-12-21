import {arc,mix,resident,smooth} from './residents.js'

const {sin,cos,PI}=Math
const ink=0x291832,brass=0xffbb4a,cream=0xffefbc
const pattern=[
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
  '....######....'
]
const palette={'#':ink,o:0xff7c1c,w:cream,p:0xf04856}
const center=2.74,spacing=.232,base=1.397
const beat=1.17
const tray=(side,key)=>[side*(.35+Object.keys(palette).indexOf(key)*.276),1.505,center+side*1.489]
function plan(side){
  const steps=[]
  // Work in from opposite edges, splitting the last row between the two
  // students. The tray and order are mirrored, the pattern is not.
  for(let row=0;row<6;row++)for(let col=0;col<14;col++){
    const j=side===1?row:10-row
    const i=(row%2?side:-side)===1?col:13-col
    const x=(i-6.5)*spacing,key=pattern[j][i]
    if(key==='.' || row===5 && x*side<0)continue
    const source=tray(side,key)
    const target=[x,base,center+(5-j)*spacing]
    steps.push({source,target,key})
  }
  return {side,steps}
}
export const teams=[plan(1),plan(-1)]
const length=Math.max(...teams.map(p=>p.steps.length))
export const mosaicTime=length*beat+4.8

export function placement(t,{side,steps}){
  const time=t%mosaicTime
  const cycle=(time-(side>0?0:.46))/beat*steps.length/length
  const index=Math.max(0,Math.min(steps.length-1,Math.floor(cycle)))
  const u=Math.max(0,Math.min(1,cycle-index))
  const {source,target}=steps[index]
  const home=[side*.784,1.797,center+side*1.536]
  const tip=u<.19?arc(home,source,u/.19,.078):u<.255?source:
    u<.687?arc(source,target,(u-.255)/.432,.397):u<.766?target:
    arc(target,home,(u-.766)/.234,.29)
  const grip=smooth((u-.17)/.078)*(1-smooth((u-.704)/.062))
  return {index,u,tip,grip,end:time-length*beat-.46}
}

export function beadWorkshop(g,rig,table,stool,cylinder,accent){
  const {box,cone}=g,{root,joint,put}=rig
  table(0,center,5.86,3.35,1.22)
  box(0,1.266,center,3.597,.101,2.683,0x3e4766)
  box(0,1.367,center,3.445,.026,2.59,0x80939e)
  // Reference card next to the pegboard, with the same colours and holes.
  box(2.346,1.266,center,1.049,.056,.929,ink)
  box(2.346,1.322,center,1,.014,.865,0xffdca1)
  pattern.forEach((s,j)=>[...s].forEach((ch,i)=>{
    const x=i-6.5,z=5-j
    cylinder(x*spacing,base,center+z*spacing,.026,.067,0xc39582,5)
    if(ch!=='.')box(2.346+x*.066,1.336,center+z*.066,.066,.013,.066,palette[ch])
  }))
  box(2.346,1.35,center+.39,.43,.042,.105,brass)

  function bead(x,y,z,c,m=0){
    // Recessed centre and an annular lip, leaving room for the peg.
    cone(x,y,z,.107,.147,.107,c,9,m)
    cone(x,y+.147,z,.107,.008,.047,c,9,m)
    cone(x,y+.155,z,.047,-.076,.042,0x723546,9,m)
  }
  Object.values(palette).forEach((c,j)=>{
    const z=center+(j-1.5)*.81
    box(-2.342,1.267,z,.879,.079,.767,ink)
    for(let i=0;i<9;i++)bead(-2.342+(i%3-1)*.243,1.347,z+(Math.floor(i/3)-1)*.239,c)
    for(const a of [-1,1])box(-2.342+a*.414,1.33,z,.05,.106,.763,brass)
  })

  for(const team of teams){
    const {side,steps}=team
    const seat=center+side*2.166
    stool(0,seat,1.88)
    const work=resident(g,rig,root,[0,seat,side>0?0:PI,1],side>0?0x286481:accent,side>0?8:0)
    box(side*.764,1.27,center+side*1.489,1.173,.078,.304,ink)
    for(const key of Object.keys(palette)){
      const [x,,z]=tray(side,key)
      bead(x,1.348,z,palette[key])
      box(x-.138,1.344,z,.023,.093,.3,brass)
    }
    const parts=steps.map(({key})=>{
      const id=joint()
      bead(0,0,0,palette[key],id)
      return id
    })
    const jaws=[-1,1].map(a=>{
      const m=joint()
      box(0,0,0,.03,.419,.056,brass,m)
      box(0,-.045,0,.028,.093,.043,cream,m)
      return {a,m}
    })
    rig.animate(t=>{
      const {index,u,tip,grip,end}=placement(t,team)
      const reach=smooth((u-.254)/.427)*(1-smooth((u-.763)/.237))
      const inspect=smooth(end/.8)*(1-smooth((end-2.26)/.99))
      const sweep=smooth((end-2.81)/.97)
      parts.forEach((m,k)=>{
        const placed=k<index || k===index && u>=.687
        const held=k===index && u>=.19 && u<.687
        const [x,y,z]=placed?steps[k].target:tip
        const slide=smooth((sweep-(z-center+1.23)*.103)/.73)
        put(m,root,x,y+.31*slide,z,0,0,0,placed?1-slide:+held)
      })
      const [x,y,z]=tip
      for(const {a,m} of jaws)put(m,root,x+a*(.151-.042*grip),y+.113,z,0,0,a*(.26-.092*grip))
      const hold=[x,y+.412,z]
      const rest=arc([-side*(.684+.095*cos(t*1.49)),1.442,center+side*1.527],
        [-side*.521,2.253,center+side*1.535],inspect,.15)
      work(t,side>0?[rest,hold]:[hold,rest],{
        sway:side*x*.355+.11*sin(t*3)*inspect,look:side*x*.502+.22*inspect,
        lean:.194+.268*reach-.23*inspect,
        shift:reach*(.251+.207*(1-side*(z-center))),rise:.113*reach+.143*inspect,
        nod:-.325-.125*reach+inspect*(.487+.15*sin(t*7))
      })
    })
  }
}
