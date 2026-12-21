// Standard MIDI files, format 0 and synchronous format 1. Merge tracks in
// ticks first so that a conductor track governs every part of the score.
export function readMidi(buffer){
  const view=new DataView(buffer)
  let pos=0,limit=view.byteLength
  const invalid=()=>{throw new Error('MIDI 文件不完整或格式有误')}
  function read(n=1){
    if(pos+n>limit)invalid()
    let x=0
    while(n--)x=x*256+view.getUint8(pos++)
    return x
  }
  function variable(){
    let x=0
    for(let i=0;i<4;i++){
      const n=read()
      x=x*128+(n&127)
      if(n<128)return x
    }
    invalid()
  }
  function skip(n){
    pos+=n
    if(pos>limit)invalid()
  }
  if(read(4)!==0x4d546864)invalid()
  const header=read(4),format=read(2),tracks=read(2),division=read(2)
  if(format>1)throw new Error('请选择 0 型或 1 型 MIDI 文件')
  if(!division || !tracks || header<6)invalid()
  skip(header-6)
  const events=[]
  let last=0
  for(let track=0;track<tracks;track++){
    if(read(4)!==0x4d54726b)invalid()
    const size=read(4)
    if(pos+size>limit)invalid()
    limit=pos+size
    let time=0,status=0
    while(pos<limit){
      time+=variable()
      let code=read()
      if(code<128){
        if(!status)invalid()
        pos--;code=status
      }
      status=code<240?code:0
      if(code===255){
        const meta=read(),n=variable()
        if(meta===81 && n===3){
          const tempo=read(3)
          if(!tempo)invalid()
          events.push({time,tempo})
        }else skip(n)
        if(meta===47)break
      }else if(code===240 || code===247)skip(variable())
      else{
        const type=code>>4,ch=code&15
        if(type===15)invalid()
        const a=read(),b=type===12 || type===13?0:read()
        if(a>127 || b>127)invalid()
        // General MIDI channel 10 contains drum hits, not pitched notes.
        if(ch!==9 && (type===8 || type===9 || type===11))
          events.push({time,ch,type,a,b})
      }
      if(events.length>500000)throw new Error('MIDI 事件太多，请选择较短的乐曲')
    }
    last=Math.max(last,time)
    pos=limit;limit=view.byteLength
  }
  events.sort((a,b)=>a.time-b.time)
  const smpte=division&32768,fps=256-(division>>8)
  const fixed=(fps===29?30000/1001:fps)*(division&255)
  if(smpte && (!fixed || ![24,25,29,30].includes(fps)))invalid()
  let tick=0,tempo=500000,seconds=0
  function advance(time){
    seconds+=(time-tick)*(smpte?1/fixed:tempo/1e6/division)
    tick=time
  }
  const notes=[],channels=Array.from({length:16},()=>({keys:new Map(),ringing:new Set(),pedal:false}))
  function release(c,key){
    const n=c.keys.get(key)
    if(!n)return
    c.keys.delete(key)
    n.up=n.end=Math.max(n.start+.04,seconds)
    if(c.pedal)c.ringing.add(n)
  }
  function damp(c){
    for(const n of c.ringing)n.end=Math.max(n.up,seconds)
    c.ringing.clear()
    c.pedal=false
  }
  for(const event of events){
    const {time,type,ch,a,b}=event
    advance(time)
    if(event.tempo){tempo=event.tempo;continue}
    const c=channels[ch]
    if(type===11){
      if(a===120 || a===123)for(const k of c.keys.keys())release(c,k)
      if(a===64 && b>=64)c.pedal=true
      if((a===64 && b<64) || a===120 || a===121)damp(c)
    }else{
      release(c,a)
      if(type===9 && b && a>=21 && a<=108){
        const n={start:seconds,key:a,velocity:b/127}
        notes.push(n)
        c.keys.set(a,n)
      }
    }
  }
  if(!notes.length)throw new Error('未找到钢琴音域内的音符')
  advance(last)
  for(const c of channels){
    for(const k of c.keys.keys())release(c,k)
    damp(c)
  }
  // Trim a long initial count-in and leave room for the first hammer attack.
  const shift=notes[0].start-.12
  for(const n of notes){n.start-=shift;n.up-=shift;n.end-=shift}
  return notes
}
