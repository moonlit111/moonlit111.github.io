import {actorBase,pickBase} from './actors.js'
import {bag} from './activity.js'
import {piece,scoreTime,stumble} from './keyboard.js'
import {partnerDuration} from './grand.js'
import {sharesRecital} from './castleMap.js'
import {speakerBase} from './residents.js'
import {cast} from './voices.js'
import {exchanges,remarks,moments,hours,seasons,skies,invitations,visitorLines} from './chatter.js'
import {match} from './gomoku.js'
import {mosaic} from './beads.js'
import {orders} from './workshops.js'
import {pinGames,volleys} from './pinball.js'
import {closestClap} from './escape.js'

// A balcony visitor keeps the identity and stories of their home model.
export function identity(actors,person,room){
  const zone=person.origin||person.zone||room||'campus'
  const index=room?actors.speakers.filter(p=>p.zone===person.zone && p.origin===person.origin).indexOf(person):
    actors.people.indexOf(person)
  return {zone,index,profile:cast[zone][index]}
}

function onStage(person,t){
  const helper=person.role===6
  if(t>=piece.duration)return 'curtain'
  if(t<0){
    const cue=piece.cue
    if(cue?.leave)return helper?'leaving':'seat'
    if(cue?.join && t>=-cue.change)return helper?'arriving':'join'
    const age=t+(cue?.duration??0)
    return age<3.71?'entering':age<5.88?'bow':'seat'
  }
  if(stumble(t))return 'recover'
  if(piece.duration-t<5)return 'finale'
  return helper?'helper':piece.duet?'duet':'stage'
}

function activity(zone,index,time){
  if(zone==='gomoku'){
    const {moves,e,end}=match(time)
    const side=index?1:-1
    if(end>=0)return side===(moves.length%2?-1:1)?'won':'lost'
    return side===e?'think':'watch'
  }
  if(zone==='harmony'){
    const {item,elapsed}=orders(time)
    return elapsed<item.time?'pen':'stamp'
  }
  if(zone==='pinball'){
    if(index){
      const {item,elapsed}=volleys(time)
      return item.hit && elapsed>=item.delay+.46?'hit':'pilot'
    }
    const {item,elapsed}=pinGames(time)
    return item.events.findLast(e=>e.time<=elapsed)?.type==='drain'?'drain':'ball'
  }
}

export function dialogue(el){
  let active,next=0,timer,recital,prompt,invite,concert,pair,turn=0,world={},practice
  let passage,speakers,part,comment
  let lastFlight=-Infinity
  const decks=new Map(),memory=new Map()
  function draw(pool,key=pool){
    if(!decks.has(key))decks.set(key,{pick:bag(pool,500+decks.size*2),index:0})
    const entry=decks.get(key)
    return entry.pick(entry.index++)
  }
  function remember(name){
    if(!memory.has(name))memory.set(name,{visits:0,concert:0,flight:-Infinity})
    return memory.get(name)
  }
  const clear=()=>{
    clearTimeout(timer)
    active=null
    el.hidden=true
  }
  function reset(){
    clear()
    recital=practice=prompt=pair=passage=speakers=part=comment=undefined
    next=turn=0
  }
  function show(person,name,text,manual,now){
    clear()
    active={person,manual}
    el.dataset.speaker=name
    el.setAttribute('aria-label',name+'说，'+text)
    el.setAttribute('aria-live',manual?'polite':'off')
    el.textContent=text
    if(!prompt||manual)timer=setTimeout(clear,manual?4750:3100)
    next=now+(manual?9500:pair?3340:11100)
  }
  function songLine(person,index){
    if(person.zone==='stage' && person.role===6)return passage.partner
    if(person.zone==='stage'||Number.isFinite(practice))return passage.player
    return passage.listeners[index]
  }
  function line(actors,person,{profile,zone,index},now){
    const [name]=profile,state=remember(name)
    const {local=0,hour=12,season=2,climate=[]}=world
    const pick=topic=>draw(moments[topic])
    const stage=zone==='stage'
    if(stage && !Number.isFinite(recital))return pick('curtain')
    if(zone==='piano' && Number.isFinite(practice) && stumble(practice))return pick('recover')
    if(passage && state.passage!==passage){
      state.passage=passage
      return songLine(person,0)
    }
    if(Number.isFinite(recital)){
      const t=scoreTime(recital),a=piece.escape
      if(a && Math.abs(t-closestClap(a,t)?.start)<.3)return pick(stage?'rhythm':'clap')
      const topic=stage?onStage(person,recital):person.origin?'balcony':'listening'
      if(stage && !['stage','duet','helper'].includes(topic))return pick(topic)
      if(!stage){
        if(recital<0)return pick('before')
        if(recital>=piece.duration)return pick('after')
        if(stumble(recital))return pick('wait')
      }
      const count=state.concert++%16
      if(count%8>=6)return profile[1+(count>=8?2:0)+count%8-6]
      if(!stage && !count && person.origin)return visitorLines[person.origin]
      if(!stage && piece.duet && count%4===1)return pick('together')
      return pick(topic)
    }
    if(state.flight<lastFlight && now-lastFlight<60000){
      state.flight=lastFlight
      return pick('pelican')
    }
    const i=state.visits++%18
    // Keep the setup and punchline on adjacent taps, even across rooms.
    if(i<2)return profile[1+i]
    if(i===7||i===8)return profile[i-4]
    if([2,5,11,17].includes(i)){
      if(zone==='beads'){
        const {item,elapsed}=mosaic(local)
        return pick(elapsed>=item.finish?'done':'beads').replace('{name}',item.pattern.name)
      }
      const topic=activity(zone,index,local)
      if(topic)return pick(topic)
      if(actors.walkers?.[index]?.skate)return pick('skate')
    }
    if(i===3||i===12||zone==='alchemy'&&i===5){
      const [cloud,rain,fog,snow]=climate
      return draw(skies[rain>.4?'rain':snow>.4?'snow':fog>.52?'fog':cloud>.4?'cloud':'clear'])
    }
    if(i===4||i===13)return draw(hours[[5,8,11,14,17,20,25].findIndex(h=>hour<h)])
    if(i===6||i===15)return draw(seasons[season])
    return draw(remarks[zone])
  }
  function say(actors,id,room){
    const person=room?actors?.speakers?.[id-speakerBase]:actors?.people?.[id-pickBase]
    if(!person)return
    const info=identity(actors,person,room),now=performance.now()
    pair=undefined
    show(person,info.profile[0],line(actors,person,info,now),true,now)
  }
  function anchor({data},view,person){
    const i=16*(person.head-actorBase)
    const size=Math.hypot(data[i+1],data[i+5],data[i+9])*view.unit
    const [x,y]=view.project(...[3,7,11].map(k=>data[i+k]+.38*data[i+k-2]))
    if(size<1||x<0||x>=view.w||y<0||y>=view.h)return
    const hat=[0,2,3,4,7].includes(person.role)
    return {x,y,top:y-size*(hat?1.27:.924),below:y+size*.81}
  }
  function visible(scene,view,p){
    const pt=anchor(scene.actors,view,p)
    if(!pt||pt.top<view.h*.16||pt.y>view.h*.84||pt.x<view.w*.1||pt.x>view.w*.9)return false
    const id=p.id??pickBase+scene.actors.people.indexOf(p)
    return scene.hit(Math.floor(pt.x),Math.floor(pt.y))===id
  }
  function candidates(scene,view,people){
    const found=[]
    for(let j=0;j<people.length && found.length<2;j++){
      const person=people[(j+turn)%people.length]
      if(visible(scene,view,person))found.push(person)
    }
    if(found.length)turn++
    return found
  }
  // Timed lines follow the original score, including when the live pianist
  // hesitates. Only hit-test on a handoff, never on every animation frame.
  function music(scene,view,time,paused){
    const cues=world.songCues && !paused && time>=0 && time<piece.duration && !stumble(time)?world.songCues:undefined
    const position=cues?scoreTime(time):0
    const current=cues?.findLast(c=>c.at<=position)??cues?.[0]
    const step=current && Math.floor((position-current.at)/3.5)
    if(current===passage && step===part)return comment
    if(current!==passage){
      if(active && passage)clear()
      passage=current
      speakers=undefined
    }
    part=step
    comment=undefined
    if(!passage || active?.manual)return
    if(part===0){
      const people=scene.actors.speakers
      speakers=candidates(scene,view,people.filter(p=>p.zone!=='stage'))
      if(!speakers.length)speakers=people.filter(p=>p.zone==='stage' && visible(scene,view,p))
    }else if(part!==1 || !speakers?.[1] || !visible(scene,view,speakers[1])){
      speakers=undefined
      return
    }
    const person=speakers[part]
    if(person)comment={person,text:songLine(person,part)}
    return comment
  }
  function ambient(scene,room,view,now){
    const {actors}=scene,zone=room||'campus'
    if(!remarks[zone] || !room&&!world.street)return
    next=now+1800
    let speaker,text
    if(!pair){
      const people=room?actors.speakers.filter(p=>(p.zone||room)===room):
        actors.walkers[0].meeting&&actors.walkers[1].meeting?actors.people.slice(0,2):[]
      if(!people.length)return
      const found=candidates(scene,view,people)
      if(!found.length)return
      if(found.length===2 && exchanges[zone]){
        pair={speakers:found,script:draw(exchanges[zone]),at:0}
      }else{
        speaker=found[0]
        text=draw(remarks[zone])
      }
    }
    if(pair){
      speaker=pair.speakers[pair.at%2]
      if(pair.at && !visible(scene,view,speaker)){pair=undefined;return}
      text=pair.script[pair.at++]
      if(pair.at===pair.script.length)pair=undefined
    }
    show(speaker,identity(actors,speaker,room).profile[0],text,false,now)
  }
  function update(scene,room,view,now,paused,time,context={}){
    const {actors}=scene
    world=context
    practice=room==='piano'?time:undefined
    if(!next)next=now+2140
    recital=sharesRecital(room)?time:undefined
    const performing=Number.isFinite(recital)&&recital<piece.duration
    const age=recital+partnerDuration
    if(piece.cue?.join && age>=.12 && age<3.96 && concert!==piece.cue){
      concert=piece.cue
      invite=draw(invitations)
    }
    const line=music(scene,view,time,paused)
    const cue=piece.cue?.join && age>=.12 && age<3.96?invite[age<1.95?0:1]:line?.text
    if(cue!==prompt){
      if(active&&!active.manual)clear()
      prompt=cue
      if(cue&&!active){
        const person=line?.person??actors.speakers.find(p=>p.zone==='stage'&&p.role===(age<1.95?8:6))
        if(person)show(person,identity(actors,person,room).profile[0],cue,false,now)
      }
    }
    if(performing||paused||!sharesRecital(room)&&Number.isFinite(time)){
      pair=undefined
      if(!prompt&&active&&!active.manual)clear()
      next=now+3000
    }else if(now>=next)ambient(scene,room,view,now)
    if(!active)return
    const pt=anchor(actors,view,active.person)
    const w=el.parentElement.clientWidth,h=el.parentElement.clientHeight
    if(!pt){el.hidden=true;return}
    el.hidden=false
    const x=pt.x*w/view.w,top=pt.top*h/view.h
    const width=el.offsetWidth,height=el.offsetHeight
    const panel=document.getElementById('recital')
    const edge=panel.hidden?null:panel.getBoundingClientRect()
    const covered=edge && x-width/2<edge.right && top-height-17<edge.bottom
    const below=top<height+65 || !!covered
    const y=below?Math.max(pt.below*h/view.h+15,covered?edge.bottom+12:0):top-17-height
    el.classList.toggle('below',below)
    const left=Math.round(Math.min(w-width-10,Math.max(10,x-width/2)))
    el.style.setProperty('--tail',Math.round(Math.max(11,Math.min(width-17,x-left-3)))+'px')
    el.style.transform='translate('+left+'px,'+Math.round(Math.max(8,Math.min(h-height-10,y)))+'px)'
  }
  return {reset,say,update,landed:now=>{lastFlight=now}}
}
