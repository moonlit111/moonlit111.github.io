import {match} from './gomoku.js'
import {placement,teams} from './beads.js'
import {pinGames} from './pinball.js'

const flight=[
  [0,'swoop',.27,-.32,1.3],[.32,'magic'],[1.31,'door',.32,0,.72],
  [2.16,'stamp',.34],[2.19,'swoop',.45,-.08,.91],[2.35,'magic'],
  [3.15,'spoke',.26,-.21],[3.96,'bike',.16,-.15,1.16],
  [4.23,'spoke',.24,-.09,1.09],[5.16,'door2',.24,-.1,.78],
  [5.27,'spoke',.27,.09],[5.57,'laugh',.2,.11,1.12],
  [6.02,'swoop',.46,.46,.91],[6.36,'bike',.11,.53,1.29],
  [6.98,'magic'],[7.45,'spoke',.11,.81,1.37],[8.22,'swoop',.17,.82,1.9]
]
const desk={deskmate:2,aegis:3,sql:4}

// Respond only to transitions crossed by the visible scene. No parallel
// animation timer, no re-trigger from a paused redraw or a shadow pass.
export function cues(room,a,b,play,chime){
  if(b<=a || b-a>.48)return
  const crossed=(time,period)=>Math.floor((a-time)/period)<Math.floor((b-time)/period)
  if(room==='flight'){
    for(const [t,name,vol,pan,speed] of flight)if(t>a && t<=b){
      if(name==='magic')chime([76,83,88,92],.08,.1,t>6?.65:-.16)
      else play(name,vol,pan,speed)
    }
  }else if(room==='gomoku'){
    const last=match(a),now=match(b)
    if(last.u<.22 && now.u>=.22)play('bead',.213,now.e*.49,.63)
    if(last.u<.61 && now.u>=.61){
      play('stone',.51,now.lift[0]*.28,1+now.e*.12)
      play('hit',.29,0,.89)
    }
    if(last.end<-.32 && now.end>=-.32)chime([67,72,76,79,84],.11,.117,0)
    if(last.end<2.8 && now.end>=2.8)
      for(let i=0;i<8;i++)play('bead',.12,i%2?-.4:.4,.7+Math.random()*.6,i*.047)
  }else if(room==='beads'){
    for(const team of teams){
      const prev=placement(a,team),now=placement(b,team)
      if(prev.u<.19 && now.u>=.19)play('click',.17,team.side*.48,1.15)
      if(prev.u<.687 && now.u>=.687){
        const {target,key}=team.steps[now.index]
        play('bead',.36,target[0]*.37,.78+'.#owp'.indexOf(key)*.086)
      }
      if(team.side>0 && prev.end<0 && now.end>=0)chime([79,83,86,91],.082,.139,.24)
    }
  }else if(room==='pinball'){
    const {duration,contacts}=pinGames()
    for(const {time,type,x,i} of contacts)if(crossed(time,duration)){
      const pan=x*.24-.19
      if(type==='rail')play('clang',.14,pan,1.2)
      if(type==='launch'){play('switch',.41,pan);play('power',.099,pan,1.29)}
      if(type==='flipper')play('stamp',.38,pan,1.11)
      if(type==='drain')chime([63,58,51],.089,.101,pan)
      if(type==='bumper'){
        play('clang',.32,pan,.83)
        chime([72+i*3,79+i*3],.092,.069,pan)
      }
    }
    if(crossed(0,1))play('laser',.074,.61,.8+.15*Math.sin(b))
    if(crossed(.49,1))play('burst',.065,.61,1.16)
  }else if(room==='harmony'){
    for(let i=0;i<4;i++)if(crossed(i,7.25))play('write',.31,-.14,1+i*.019)
    if(crossed(4.68,7.25))play('stick',.26,-.21)
    if(crossed(5.68,7.25))play('stamp',.47,.05,.79)
    if(crossed(6.31,7.25))play('hit',.22,.19)
  }else if(desk[room]){
    const beat=t=>Math.floor(t*4.68+desk[room]*3-.1)
    if(beat(b)===beat(a))return
    const n=beat(b)%23
    if(n<12)play(n%2?'key':'type',.26,n%2?.13:-.11,.9+.2*Math.random())
    if(n===15 || n===19)play('click',.23,.43)
    if(n===17 && room!=='deskmate')chime(room==='sql'?[76,83]:[71,76],.04,.082,.23)
  }
}
