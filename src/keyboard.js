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

export function score(notes,loop=false){
  const keys=Array.from({length:88},()=>[])
  const hands=[[],[]]
  let duration=0
  for(const n of notes){
    keys[n.key-21].push(n)
    const hand=hands[Number(n.key>=60)]
    const {x,black}=keyboard[n.key-21]
    const prev=hand.at(-1)
    if(prev && n.start-prev.start<.03){
      prev.x+=(x-prev.x)/++prev.count
      prev.black||=black
      prev.up=Math.max(prev.up,n.up)
    }else hand.push({x,black,start:n.start,up:n.up,count:1})
    duration=Math.max(duration,n.end)
  }
  return {notes,keys,hands,loop,duration:duration+(loop?.02:.65)}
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
export function liveScore(original,random=Math.random){
  if(original.duration<8)return original
  const slips=[],notes=[]
  let due=Math.min(original.duration*(.38+random()*.29),18+random()*24),delay=0,phrase=0
  for(const [i,n] of original.notes.entries()){
    if(i && n.start>=due && n.start<original.duration-3 && n.start-original.notes[i-1].start>.075){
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
  return {...score(notes,original.loop),slips,duration:original.duration+delay}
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
export function keyPose(t){
  if(piece.loop)t%=piece.duration
  let pedal=0
  const depth=piece.keys.map(list=>{
    const n=list[after(list,t)-1]
    if(!n || t>n.end+.1)return 0
    if(n.end>n.up+.06)pedal=Math.max(pedal,ease((t-n.start)/.09)*ease((n.end+.07-t)/.11))
    return ease((t-n.start+.029)/.039)*ease((n.up+.063-t)/.072)
  })
  const hands=piece.hands.map((line,i)=>{
    const index=after(line,t)
    const now=line[index-1],next=line[index]
    const idle={x:i?.48:-.54,black:false}
    const from=now && t<now.up+.62?now:idle
    const to=next && next.start-t<.24?next:idle
    const move=to!==idle?ease(1-(to.start-t)/Math.max(.035,Math.min(.22,(to.start-(now?.start??-1))*.58))):
      now?ease((t-now.up-.12)/.5):1
    const down=now?ease((t-now.start+.035)/.049)*ease((now.up+.052-t)/.08):0
    const raised=Number(from.black)*(1-move)+Number(to.black)*move
    return [from.x+(to.x-from.x)*move,1.843-.078*down+.113*raised+.233*move*(1-move),-.734+.26*raised]
  })
  // Keep the wrists apart when both parts meet around middle C.
  const gap=Math.max(0,.27-(hands[1][0]-hands[0][0]))*.5
  hands[0][0]-=gap;hands[1][0]+=gap
  return {depth,hands,pedal,scratch:stumble(t)}
}
