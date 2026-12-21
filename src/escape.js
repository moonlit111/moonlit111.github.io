import {after} from './keyboard.js'

// The two Grand Escape arrangements share a melody but differ in tempo
// and octave. Check actual notes so matching local MIDI files work, too.
const arrangements=[
  {id:335,count:2653,start:282.63,
    bars:[283.48,290.06,296.63,303.20,309.78,316.36],
    melody:[[76,282.86],[81,283.48],[83,286.56],[81,290.06],[71,296.63],[81,308.34],[81,314.92]]},
  {id:377,count:1916,start:317.77,
    bars:[318.69,325.86,333.11,340.18,347.24,354.28],
    melody:[[64,318.01],[69,318.69],[71,322.08],[69,325.86],[71,333.11],[81,345.71],[81,352.79]]}
]

// Eight beats per group. X marks an accent, x a regular clap, o a softer
// response. Leave space for the orchestral transitions and the final hold.
// No note at the marked beat in a particular arrangement means silence.
const rhythm=[
  'XxxxXo-x','XxxxXxxx',
  'XxxxX--x','XxxxXxo-',
  'XoXoxxxx','XxxxXo--',
  '--xxXxxx','Xxo-----',
  'XxxxXxxx','Xxo-X'
].join('')
const levels={X:1,x:.82,o:.58}

export function grandEscape({notes,keys}){
  const arrangement=arrangements.find(a=>notes.length===a.count &&
    a.melody.every(([key,time])=>keys[key-21].some(n=>Math.abs(n.start-time)<.06)))
  if(!arrangement)return
  const {bars}=arrangement,claps=[]
  for(const [beat,mark] of [...rhythm].entries()){
    if(mark==='-')continue
    const i=Math.floor(beat/16)
    const target=bars[i]+(bars[i+1]-bars[i])*(beat%16)/16
    // Follow the performed MIDI attack, including the longer score's rubato.
    const hit=nearest(notes,target)
    if(hit && Math.abs(hit.start-target)<.085)claps.push({beat,start:hit.start,level:levels[mark]})
  }
  return {...arrangement,claps}
}

// Four sections share a single cue. One lands on the key, the others
// follow within 36 ms. Seeking back to a beat reproduces the same gesture.
export function clapDelay(beat,section){
  return section===0?0:.0105*section+.004*Math.sin(beat*2.19+section*3.7)
}

function nearest(events,time){
  const i=after(events,time)
  if(!i)return events[0]
  if(i===events.length)return events[i-1]
  return time-events[i-1].start<events[i].start-time?events[i-1]:events[i]
}

export const closestClap=({claps},time)=>nearest(claps,time)
