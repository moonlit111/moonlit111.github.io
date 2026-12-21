// Roll once per visit. A pose, its shadow and all its sounds must see the
// same choices, even after seeking backwards or rebuilding the room.
const visit=Math.floor(Math.random()*4294967296)
export function random(channel,round=0){
  let seed=visit^Math.imul(channel,0x9e3779b9)^Math.imul(round,0x85ebca6b)
  return ()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return seed/4294967296
  }
}

export function shuffled(items,roll){
  const a=items.slice()
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(roll()*(i+1))
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}

// Each complete set uses every option once. Keep adjacent sets distinct
// by swapping the first two entries on a clash (all bags have 3+ items).
export function bag(items,channel){
  const deck=shuffled(items,random(channel))
  return round=>{
    const index=round%deck.length
    const set=Math.floor(round/deck.length)
    const order=shuffled(deck,random(channel+1,set))
    if(set && order[0]===shuffled(deck,random(channel+1,set-1)).at(-1))
      [order[0],order[1]]=[order[1],order[0]]
    return order[index]
  }
}

// Only the boundaries grow with elapsed time. Keep a few recent plans for
// the audio and animation passes. Reconstruct older plans by round number.
export function sequence(channel,build){
  const starts=[0],cache=new Map()
  function plan(round){
    if(cache.has(round))return cache.get(round)
    const item=build(random(channel,round),round)
    item.round=round
    if(cache.size>=4)cache.delete(cache.keys().next().value)
    cache.set(round,item)
    return item
  }
  return time=>{
    while(time>=starts.at(-1)){
      const next=starts.at(-1)+plan(starts.length-1).duration
      starts.push(next)
    }
    let lo=0,hi=starts.length-1
    while(hi-lo>1){
      const mid=(lo+hi)>>1
      if(starts[mid]<=time)lo=mid
      else hi=mid
    }
    return {item:plan(lo),elapsed:time-starts[lo],start:starts[lo],next:starts[lo+1]}
  }
}

// Consume every contact in (from,to], including short actions that end
// before the next frame, and the first event of a new round.
export function contacts(at,from,to,emit){
  let current=at(from)
  for(;;){
    for(const event of current.item.events){
      const t=event.time+current.start
      if(t>from && t<=to)emit(event)
    }
    if(to<current.next)return
    current=at(current.next)
  }
}
