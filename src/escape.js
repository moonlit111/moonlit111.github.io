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

export function grandEscape({notes,keys}){
  return arrangements.find(a=>notes.length===a.count &&
    a.melody.every(([key,time])=>keys[key-21].some(n=>Math.abs(n.start-time)<.06)))
}

// Both the pose and the audio use the same sixteen-beat markers.
export const lastClap=76
export function clapTimes({bars}){
  return Array.from({length:lastClap+1},(_,beat)=>{
    const i=Math.floor(beat/16)
    return bars[i]+(bars[i+1]-bars[i])*(beat%16)/16
  })
}

export function clapBeat({bars},time){
  for(let i=1;i<bars.length;i++){
    if(time<bars[i])return 16*(i-1+(time-bars[i-1])/(bars[i]-bars[i-1]))
  }
  return 80
}
