import {actorBase,pickBase} from './actors.js'
import {speakerBase} from './residents.js'

// Consecutive lines belong to different pupils. Only the current speaker
// gets a bubble, so sight lines to the stage and stairs stay clear.
const lines={
  hall:['今天谁来弹琴？','等你选好曲子呀。','塔顶那是谁？','骑车的鹈鹕！','要再来块蛋糕吗？','给琴师留一块吧。'],
  stairs:['楼梯又在动了！','等它停稳再走。','去塔顶吗？','走月亮那边。'],
  lounge:['听见那段旋律了吗？','是炉边的留声机。','猫又睡着了。','嘘，轻一点。'],
  library:['星图放在哪儿了？','上层，蓝书旁边。','这本书会自己翻页！','它读得比我快。'],
  gallery:['画像刚才眨眼了！','它在跟你打招呼。'],
  classroom:['咒语的最后一个音呢？','轻轻念，像风一样。','谁把羽毛变成花了？','我只想换个颜色。'],
  alchemy:['多加一滴会怎样？','上次下了三天的雨。','雾散了！','看，窗外有雪。'],
  observatory:['天上有颗星在骑车！','是鹈鹕带院长出门啦。','快看，有流星！','许个愿吧。'],
  stage:['这一段，送给你。','听，下一句要来了。'],
  beads:['还差一颗蓝色的。','这颗给你。'],
  piano:['这一段要轻一点。','下一首想听什么？'],
  deskmate:['忙完了一起去散步吧。','记得喝水呀。'],
  aegis:['让我再检查一遍。','今天也很平安。'],
  sql:['少了一个条件。','这次结果对了！'],
  pinball:['球要落下来了！','接住了！'],
  gomoku:['该你落子了。','我还在想呢。'],
  harmony:['听到和声了吗？','我再试一次。'],
  campus:['要一起去礼堂吗？','听说塔顶有只鹈鹕。','你好呀！','钟楼今天准时吗？','去书阁坐坐吧。','刚才有辆车飞过去了！']
}

export function dialogue(el){
  let active,next=0,turn=0,last,reply=0,timer
  const clear=()=>{
    clearTimeout(timer)
    active=null
    el.hidden=true
  }
  function reset(){
    clear()
    last=null
    next=turn=reply=0
  }
  function show(person,text,manual,now){
    clear()
    active={person,manual}
    el.setAttribute('aria-live',manual?'polite':'off')
    el.textContent=text
    timer=setTimeout(clear,manual?4300:3030)
    next=now+(manual?9500:turn%2?3270:11100)
  }
  function say(actors,id,room){
    const person=room?actors?.speakers?.[id-speakerBase]:actors?.people?.[id-pickBase]
    if(!person)return
    const script=lines[person.zone||room]||lines.campus
    reply=last===id?reply+1:id-(room?speakerBase:pickBase)
    last=id
    turn=0
    show(person,script[reply%script.length],true,performance.now())
  }
  function anchor({data},view,person){
    const i=16*(person.head-actorBase)
    const size=Math.hypot(data[i+1],data[i+5],data[i+9])*view.unit
    const [x,y]=view.project(...[3,7,11].map(k=>data[i+k]+.38*data[i+k-2]))
    if(size<1||x<0||x>=view.w||y<0||y>=view.h)return
    const hat=[0,2,3,4,7].includes(person.role)
    return {x,y,top:y-size*(hat?1.27:.924),below:y+size*.81}
  }
  function update(scene,room,view,now,paused,playing){
    const {actors}=scene
    if(!next)next=now+2140
    if(playing||paused){
      if(active&&!active.manual)clear()
      next=now+3000
    }
    if(room&&lines[room]&&now>=next){
      const cast=actors.speakers.filter(p=>p.zone===room)
      const script=lines[room]
      next=now+4500
      for(let j=0;j<cast.length;j++){
        const person=cast[(Math.floor(turn/2)+Math.ceil(cast.length/2)*(turn%2)+j)%cast.length]
        const pt=anchor(actors,view,person)
        // Sample only on a change of speaker, never every animation frame.
        if(!pt||pt.top<view.h*.19||pt.y>view.h*.835||pt.x<view.w*.1||pt.x>view.w*.9)continue
        if(scene.hit(Math.floor(pt.x),Math.floor(pt.y))!==person.id)continue
        show(person,script[turn++%script.length],false,now)
        break
      }
    }
    if(!active)return
    const pt=anchor(actors,view,active.person)
    const w=el.parentElement.clientWidth,h=el.parentElement.clientHeight
    if(!pt){el.hidden=true;return}
    el.hidden=false
    const x=pt.x*w/view.w,top=pt.top*h/view.h
    const width=el.offsetWidth,height=el.offsetHeight
    const below=top<height+65
    const y=below?pt.below*h/view.h+15:top-17-height
    el.classList.toggle('below',below)
    const left=Math.round(Math.min(w-width-10,Math.max(10,x-width/2)))
    el.style.setProperty('--tail',Math.round(Math.max(11,Math.min(width-17,x-left-3)))+'px')
    el.style.transform='translate('+left+'px,'+Math.round(y)+'px)'
  }
  return {reset,say,update}
}
