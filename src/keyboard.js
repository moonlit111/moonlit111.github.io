// The audio scheduler, both hands and all 88 key levers share this score.
// up is the finger release. end can be later when the damper pedal is held.
export const keyboard=[]
for(let key=21,white=0;key<=108;key++){
  const black=[1,3,6,8,10].includes(key%12)
  keyboard.push({key,black,x:(white-25.5-(black?.5:0))*.094})
  if(!black)white++
}

export function after(items,t){
  let a=0,b=items.length
  while(a<b){
    const i=(a+b)>>1
    if(items[i].start<=t)a=i+1
    else b=i
  }
  return a
}

// Count new key strikes, never the sound tail left by the pedal. A single
// impossible chord also counts, even in an otherwise very slow piece.
function needsPartner(notes){
  const strikes=[]
  for(let i=0;i<notes.length;){
    const start=notes[i].start,chord=new Set()
    while(i<notes.length && notes[i].start-start<.032)chord.add(notes[i++].key)
    // Multiple MIDI tracks sometimes double the very same pitch.
    for(let j=0;j<chord.size;j++)strikes.push(start)
    if(start-strikes.at(-36)<2 || start-strikes.at(-22)<1)return true
    if(chord.size<3)continue
    const keys=[...chord].sort((a,b)=>a-b)
    // Each hand covers up to five fingers and a generous octave stretch.
    let j=0
    while(j<5 && keys[j]-keys[0]<=14)j++
    if(keys.length-j>5 || keys.at(-1)-keys[j]>14)return true
  }
  return false
}

// Split once per score so rests, scrubbing and the optional wrong note
// cannot change the number of people on the bench mid-phrase.
function parts(notes,cuts){
  const lines=Array.from({length:cuts.length+1},()=>[])
  for(const n of notes){
    let i=0
    while(n.key>=cuts[i])i++
    const line=lines[i],chord=line.at(-1)
    if(chord && n.start-chord.start<.03){
      chord.up=Math.max(chord.up,n.up)
      // Aim at a real struck key, not empty space at a chord's centroid.
      if(n.velocity>chord.velocity)Object.assign(chord,{key:n.key,velocity:n.velocity})
    }else line.push({key:n.key,velocity:n.velocity,start:n.start,up:n.up})
  }
  return lines
}

export function score(notes,loop=false,duet=needsPartner(notes)){
  const keys=Array.from({length:88},()=>[])
  let duration=0
  for(const n of notes){
    keys[n.key-21].push(n)
    duration=Math.max(duration,n.end)
  }
  const hands=parts(notes,[60])
  // Keep the practice room's single pianist independent of the hall.
  let four
  if(duet){
    const split=[]
    let total=0
    for(const [i,line] of keys.entries()){
      total+=line.length
      while(split.length<3 && total*4>=notes.length*(split.length+1)){
        const lo=[40,56,70][split.length],hi=[55,68,86][split.length]
        split.push(Math.max(lo,Math.min(hi,i+22)))
      }
    }
    four=parts(notes,split)
  }
  return {notes,keys,hands,four,duet,loop,duration:duration+(loop?.02:.65)}
}

function study(){
  const notes=[]
  const phrase=[
    [48,55,52,55,64,67,72,71],[45,52,48,52,69,67,64,62],
    [41,48,53,48,60,64,69,72],[43,50,55,50,71,69,67,62],
    [40,47,52,47,64,67,71,76],[45,52,48,52,72,71,69,67],
    [50,53,57,53,65,69,74,72],[43,50,47,50,71,67,62,67],
    [48,55,52,55,72,76,79,76],[47,50,55,50,74,71,67,69],
    [45,52,48,52,72,71,69,64],[41,48,53,48,65,69,72,76],
    [50,53,57,53,74,72,69,65],[43,50,47,50,67,71,74,71],
    [48,55,52,55,72,67,64,62],[48,52,55,52,60,64,67,72]
  ]
  // Give the short study three passes so one slip does not recur every 20 s.
  phrase.concat(phrase,phrase).forEach((bar,i)=>{
    for(let j=0;j<4;j++)for(const right of [0,1]){
      const start=(i*4+j)*.319+right*.009
      notes.push({key:bar[j+4*right],start,up:start+.208,end:(i+1)*1.276-.02,
        velocity:.42+right*.18+.054*Math.sin(i+j*2)+(j===0?.12:0)})
    }
  })
  return score(notes,true)
}
export const demo=study()
export let piece=demo
export function setPiece(next){piece=next}

// Keep the original notes intact. Insert a short hesitation before a chord,
// then play that chord in full. Keys, hands and audio use the same timeline.
const hesitation=1.65
export function liveScore(original,random=Math.random,claps){
  if(original.duration<8)return original
  const slips=[],notes=[]
  let due=Math.min(original.duration*(.38+random()*.29),18+random()*24),delay=0,phrase=0
  for(const [i,n] of original.notes.entries()){
    // Keep the audience's clapping in continuous motion through the phrase.
    const clapping=claps && n.start>=claps.start-1 && n.start<=claps.bars.at(-1)
    if(!clapping && i && n.start>=due && n.start<original.duration-3 && n.start-original.notes[i-1].start>.075){
      const direction=random()<.5?1:-1
      const chord=original.notes.slice(i,after(original.notes,n.start+.07))
      const key=[n.key+direction,n.key-direction].find(k=>k>=21 && k<=108 && !chord.some(m=>m.key===k))
      if(key!==undefined){
        const start=n.start+delay
        // Release held keys and the damper while the player looks up.
        for(let j=phrase;j<notes.length;j++){
          notes[j].up=Math.min(notes[j].up,start)
          notes[j].end=Math.min(notes[j].end,start+.17)
        }
        slips.push({start,at:n.start})
        notes.push({start,key,velocity:Math.min(.78,n.velocity+.08),up:start+.14,end:start+.17})
        phrase=notes.length
        delay+=hesitation
        due=n.start+80+random()*65
      }
    }
    notes.push({...n,start:n.start+delay,up:n.up+delay,end:n.end+delay})
  }
  if(!slips.length)return original
  return {...score(notes,original.loop,original.duet),slips,duration:original.duration+delay}
}

// Transport controls always address the unmodified score, even mid-gesture.
export function scoreTime(t){
  if(!piece.slips)return t
  const slip=piece.slips[after(piece.slips,t)-1]
  return slip?slip.at+Math.max(0,t-slip.start-hesitation):t
}
export function stageTime(t){
  if(!piece.slips)return t
  return t+piece.slips.filter(s=>s.at<t).length*hesitation
}
export function stumble(t){
  if(!piece.slips)return 0
  const slip=piece.slips[after(piece.slips,t)-1]
  return slip && t<slip.start+hesitation?(t-slip.start)/hesitation:0
}

const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u)
export function keyPose(t,four=false){
  if(piece.loop)t%=piece.duration
  let pedal=0
  const depth=piece.keys.map(list=>{
    const n=list[after(list,t)-1]
    if(!n || t>n.end+.1)return 0
    if(n.end>n.up+.06)pedal=Math.max(pedal,ease((t-n.start)/.09)*ease((n.end+.07-t)/.11))
    return ease((t-n.start+.029)/.039)*ease((n.up+.063-t)/.072)
  })
  const lines=four && piece.four || piece.hands
  const rest=lines.length===4?[-1.31,-.42,.42,1.31]:[-.54,.48]
  const hands=lines.map((line,i)=>{
    const index=after(line,t)
    const now=line[index-1],next=line[index]
    const idle={x:rest[i],black:false}
    const from=now?keyboard[now.key-21]:idle
    const to=next?keyboard[next.key-21]:idle
    // Reserve the first part of even a fast note for key contact. Short
    // runs travel along the keys, only larger leaps need an arched wrist.
    const interval=next?next.start-(now?.start??-1):1
    const move=next?ease(1-(next.start-t)/Math.min(.2,interval*.43)):0
    const relax=now?ease((t-now.up-.12)/.5):1
    const strike=now?depth[now.key-21]:0
    const down=strike*(1-move)
    const startX=from.x+(idle.x-from.x)*relax
    const black=Number(from.black)*(1-relax)*(1-move)+Number(to.black)*move
    const arc=move*(1-move)*ease(interval/.26)*Math.min(.26,.3*Math.abs(to.x-from.x))
    return [startX+(to.x-startX)*move,1.84-.087*down+.131*ease(black/.6)+arc,
      -.768+.295*ease((black-.6)/.4),down,now?.key]
  })
  // Project wrists into keyboard order even when four parts converge.
  const gap=.32
  for(let i=0;i<hands.length;i++){
    const hand=hands[i]
    hand[0]=Math.max(-2.328+i*gap,Math.min(2.328-(hands.length-1-i)*gap,hand[0]))
    for(let j=i;j>0 && hands[j][0]-hands[j-1][0]<gap;j--){
      const shift=(gap-hands[j][0]+hands[j-1][0])/(i-j+2)
      hands[j-1][0]-=shift*(i-j+1)
      for(let k=j;k<=i;k++)hands[k][0]+=shift
    }
  }
  return {depth,hands,pedal,scratch:stumble(t)}
}
