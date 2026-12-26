import {contacts} from './activity.js'
import {tournament} from './gomoku.js'
import {mosaic} from './beads.js'
import {pinGames,volleys} from './pinball.js'
import {orders,desks} from './workshops.js'
import {lockSounds} from './escape.js'

const flight=[
  [0,'swoop',.27,-.32,1.3],[.32,'magic'],[1.31,'door',.32,0,.72],
  [2.16,'stamp',.34],[2.19,'swoop',.45,-.08,.91],[2.35,'magic'],
  [3.15,'spoke',.26,-.21],[3.96,'bike',.16,-.15,1.16],
  [4.23,'spoke',.24,-.09,1.09],[5.16,'door2',.24,-.1,.78],
  [5.27,'spoke',.27,.09],[5.57,'laugh',.2,.11,1.12],
  [6.02,'swoop',.46,.46,.91],[6.36,'bike',.11,.53,1.29],
  [6.98,'magic'],[7.45,'spoke',.11,.81,1.37],[8.22,'swoop',.17,.82,1.9]
]

// Respond only to transitions crossed by the visible scene. No parallel
// animation timer, no re-trigger from a paused redraw or a shadow pass.
export function cues(room,a,b,play,chime){
  if(b<=a || b-a>.48)return
  if(room==='flight'){
    for(const [t,name,vol,pan,speed] of flight)if(t>a && t<=b){
      if(name==='magic')chime([76,83,88,92],.08,.1,t>6?.65:-.16)
      else play(name,vol,pan,speed)
    }
  }else if(room==='escape'){
    lockSounds(a,b,play)
  }else if(room==='gomoku'){
    contacts(tournament,a,b,({type,side,x})=>{
      if(type==='pick')play('bead',.213,side*.49,.63)
      if(type==='stone'){
        play('stone',.51,x*.28,1+side*.12)
        play('hit',.29,0,.89)
      }
      if(type==='win')chime([67,72,76,79,84],.11,.117,0)
      if(type==='clear')for(let i=0;i<8;i++)play('bead',.12,i%2?-.4:.4,.7+Math.random()*.6,i*.047)
    })
  }else if(room==='beads'){
    contacts(mosaic,a,b,({type,side,x,color})=>{
      if(type==='pick')play('click',.17,side*.48,1.15)
      if(type==='bead')play('bead',.36,x*.37,.866+color*.086)
      if(type==='complete')chime([79,83,86,91],.082,.139,.24)
    })
  }else if(room==='pinball'){
    contacts(pinGames,a,b,({type,x,i})=>{
      const pan=x*.24-.19
      if(type==='rail')play('clang',.14,pan,1.2)
      if(type==='launch'){play('switch',.41,pan);play('power',.099,pan,1.29)}
      if(type==='flipper')play('stamp',.38,pan,1.11)
      if(type==='drain')chime([63,58,51],.089,.101,pan)
      if(type==='bumper'){
        play('clang',.32,pan,.83)
        chime([72+i*3,79+i*3],.092,.069,pan)
      }
    })
    contacts(volleys,a,b,({type})=>{
      if(type==='laser')play('laser',.074,.61,.8+.15*Math.sin(b))
      if(type==='burst')play('burst',.065,.61,1.16)
    })
  }else if(room==='harmony'){
    contacts(orders,a,b,({type,pitch})=>{
      if(type==='write')play('write',.31,-.14,pitch)
      if(type==='stick')play('stick',.26,-.21)
      if(type==='stamp')play('stamp',.47,.05,.79)
      if(type==='hit')play('hit',.22,.19)
    })
  }else if(desks[room]){
    contacts(desks[room],a,b,({type,side,pitch})=>{
      if(type==='key')play(side?'key':'type',.26,side?.13:-.11,pitch)
      if(type==='click')play('click',.23,.43)
      if(type==='result')chime(room==='sql'?[76,83]:[71,76],.04,.082,.23)
    })
  }
}
