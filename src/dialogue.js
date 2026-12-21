import {actorBase,pickBase} from './actors.js'
import {bag} from './activity.js'
import {piece} from './keyboard.js'
import {partnerDuration} from './grand.js'
import {sharesRecital} from './castleMap.js'
import {speakerBase} from './residents.js'

// Consecutive lines belong to different pupils. Only the current speaker
// gets a bubble, so sight lines to the stage and stairs stay clear.
const lines={
  hall:[
    '今天谁来弹琴？','等你选好曲子呀。','塔顶那是谁？','骑车的鹈鹕！',
    '要再来块蛋糕吗？','给琴师留一块吧。','我的小勺不见了。','看，它在给你打拍子。',
    '昨天的大钟少响了一下。','最后那声让琴声盖住了。','你也在等那首曲子吗？','嗯，上次我只听到结尾。',
    '别把果汁放在琴上呀。','放心，我只送一枝花。','蜡烛怎么排成一行了？','我在教它们认五线谱。',
    '二楼还有好位置吗？','月亮门旁边能看清琴键。','我把愿望写在纸背了。','那你可别把乐谱翻过来。'
  ],
  stairs:[
    '楼梯又在动了！','等它停稳再走。','去塔顶吗？','走月亮那边。',
    '你数过有多少级吗？','数到一半就转弯了。','上次我把帽子掉下去了。','它比你先到一楼。',
    '脚步放轻一点。','知道啦，下面在试琴。','风从哪边来？','从塔顶，还带着雪呢。'
  ],
  lounge:[
    '听见那段旋律了吗？','是炉边的留声机。','猫又睡着了。','嘘，轻一点。',
    '下一盘换你先走。','那我就下在正中间。','茶凉了吗？','给你留的那杯还热着。',
    '你织的围巾好长！','冬天可以两个人一起用。','壁炉里有颗小星星。','是刚才许的愿吧。'
  ],
  library:[
    '星图放在哪儿了？','上层，蓝书旁边。','这本书会自己翻页！','它读得比我快。',
    '借书卡上怎么有爪印？','昨晚有只猫来还书。','这一页怎么是空的？','拿到月光下试试。',
    '你听，楼下有琴声。','我先把这页折起来。','这本游记写到哪了？','作者还在路上呢。',
    '书签又跑了。','它总爱藏在结尾。','有写鹈鹕的书吗？','有，放在飞行课那一排。'
  ],
  gallery:[
    '画像刚才眨眼了！','它在跟你打招呼。','院长怎么又不在画里？','去塔顶骑车了吧。',
    '这面旗以前是蓝色的。','它会跟着天色变。','盔甲里有动静。','也许又有猫钻进去了。',
    '从这儿能看见琴谱吗？','只能看见他翻页。','画里的人在笑什么？','我刚给他讲了个笑话。'
  ],
  classroom:[
    '咒语的最后一个音呢？','轻轻念，像风一样。','谁把羽毛变成花了？','我只想换个颜色。',
    '先画圆，再点亮星星。','糟了，我画了个鸡蛋。','老师，粉笔飞走了！','它想自己写作业。',
    '等下去听琴吗？','给我留个靠栏杆的位置。','你的小火花呢？','在我袖子里睡着了。',
    '纸飞机能飞多远？','昨天那架刚从塔顶回来。','要不一起念？','好，数到三。'
  ],
  alchemy:[
    '多加一滴会怎样？','上次下了三天的雨。','雾散了！','看，窗外有雪。',
    '瓶子里装的是晚霞吗？','嗯，开了盖就天黑。','怎么有股糖味？','我拿错勺子了。',
    '这团云一直跟着我。','把口袋里的雨水倒掉。','快看，水面在跳舞！','是礼堂传来的低音。',
    '谁动过天气瓶？','我只想给花浇点水。','配方上说要一勺月光。','去塔顶借一勺吧。'
  ],
  observatory:[
    '天上有颗星在骑车！','是鹈鹕带院长出门啦。','快看，有流星！','许个愿吧。',
    '借我看看远处那一点。','小心，镜头上有雪。','看到月亮旁边的影子吗？','好像一辆自行车。',
    '从这么高也能听见琴声？','风把它送上来了。','把星星连起来像什么？','像一把打开的琴盖。',
    '今晚轮到谁记星图？','我来，你负责找鹈鹕。','你许了什么愿？','说出来就不灵啦。'
  ],
  stage:[
    '这一段，送给你。','听，下一句要来了。','你能听见左手的旋律吗？','等回声散一点再落键。',
    '这句轻些，像落雪。','脚尖还要照顾踏板呢。','我喜欢这里的长音。','最后一个音，多留一拍。'
  ],
  duet:[
    '低音交给我。','这半张琴凳给你留着。','看我的手，一起落键。','听，我们的节拍合上了。',
    '先让高音走在前面。','这一段我们换着弹。','四只手也要留点空隙。','还好今天有人帮忙。'
  ],
  helper:[
    '我来接高音！','这句跟着你的左手走。','琴凳刚好坐下两个人。','下一拍，一起！',
    '这里要收一点力。','有几个音差点追不上。','你弹低音，我来答。','我最喜欢两个人弹这一段。'
  ],
  balcony:[
    '从这儿看，手指像在跳舞。','留点位置，我也想看。','我从塔上一路赶来的。','幸好赶上了开头。',
    '一楼的烛光也在晃呢。','这里连踏板都看得见。','你听，回声从拱顶落下来了。','栏杆也在跟着低音震。',
    '再靠近一点就能看见谱了。','我把最好的位置留给你了。','刚才差点把帽子掉下去。','这个角度刚好看清琴键。'
  ],
  listening:[
    '嘘，听这一句。','蛋糕等会儿再吃吧。','我也想学这首。','这段我会唱！',
    '我在桌子底下打拍子呢。','他低头的时候，琴声也轻了。','这首让我想起下雪的夜晚。','再弹一次就好了。',
    '二楼都站满了！','等最后一个音散了再拍手。','你听到那个低音了吗？','我差点忘了手里还拿着茶。'
  ],
  together:['你看，他叫来助手了！','两个人居然弹得这么齐。','右边那位接得真快。','听，低音在回答高音。','四只手，一架琴！','刚才换手你看清了吗？'],
  before:['已经把琴凳摆好啦。','这儿能看清他鞠躬。','等一下就开演了。','把杯子放轻些。','他走上台了！','我猜第一句会很轻。'],
  after:['再来一首吧！','我还在心里唱着呢。','听完才发现茶都凉了。','刚才最后那一拍真好。','下次还坐在一起吧。','我得去找找这首的谱。'],
  beads:['还差一颗蓝色的。','这颗给你。','把月亮拼在这里吧。','别碰桌子呀！','下一幅拼只鹈鹕。','数一数，刚好一整排。'],
  piano:['这一段要轻一点。','下一首想听什么？','我在练左手。','节拍器可不会等我。','再来一遍就好。','去礼堂听一场吧。'],
  deskmate:['忙完了一起去散步吧。','记得喝水呀。','我给你留了张纸条。','今天也见到你啦。','要不要歇一会儿？','窗外好像下雪了。'],
  aegis:['让我再检查一遍。','今天也很平安。','夜里也有人值班。','这盏灯一直亮着。','门口有只猫。','原来是风吹动了窗。'],
  sql:['少了一个条件。','这次结果对了！','让我再看一眼表。','这里有一行重复了。','先从简单的开始。','找到那条记录啦。'],
  pinball:['球要落下来了！','接住了！','往左一点！','这回能破纪录吗？','刚才差一点。','再给我一颗球。'],
  gomoku:['该你落子了。','我还在想呢。','当心右边那一排。','这步下得漂亮！','再来一盘吧。','你是不是藏了一手？'],
  harmony:['听到和声了吗？','我再试一次。','这两个音很合。','别急，等一拍。','轮到你来接啦。','我把这段记下来了。'],
  campus:['要一起去礼堂吗？','听说塔顶有只鹈鹕。','你好呀！','钟楼今天准时吗？','去书阁坐坐吧。','刚才有辆车飞过去了！',
    '沿着河一直走就到啦。','我在等人一起听琴。','今天想逛哪家店？','有人看见我的围巾吗？','小心脚下的台阶。','我给你带了热茶。']
}
const visitorLines={
  library:'索性把书带上来听了。',lounge:'我把留声机关小了。',stairs:'楼梯转过来时正好开演。',
  gallery:'画像里的人也在听呢。',classroom:'下课铃一响我就来了。',alchemy:'水晶瓶还在跟着唱呢。',observatory:'从塔顶也听得见这一段。'
}

export function dialogue(el){
  let active,next=0,turn=0,timer,recital,prompt,pair
  const replies=new Map(),conversations=new Map()
  function draw(pool,key,paired=false){
    const deck=paired?conversations:replies
    if(!deck.has(key)){
      const choices=paired?pool.filter((_,i)=>!(i%2)).map((_,i)=>i*2):pool
      deck.set(key,{pick:bag(choices,500+deck.size*2),index:0})
    }
    const entry=deck.get(key)
    return entry.pick(entry.index++)
  }
  const clear=()=>{
    clearTimeout(timer)
    active=null
    el.hidden=true
  }
  function reset(){
    clear()
    recital=prompt=undefined
    next=turn=0
  }
  function show(person,text,manual,now){
    clear()
    active={person,manual}
    el.setAttribute('aria-live',manual?'polite':'off')
    el.textContent=text
    if(!prompt||manual)timer=setTimeout(clear,manual?4300:3030)
    next=now+(manual?9500:turn%2?3270:11100)
  }
  function say(actors,id,room){
    const person=room?actors?.speakers?.[id-speakerBase]:actors?.people?.[id-pickBase]
    if(!person)return
    let topic=person.zone||room||'campus'
    let script=lines[topic]||lines.campus
    if(topic==='stage'){
      topic=person.role===6?'helper':piece.duet?'duet':'stage'
      script=lines[topic]
    }else if(Number.isFinite(recital)){
      topic=recital<0?'before':recital>=piece.duration?'after':topic==='balcony'?'balcony':'listening'
      script=lines[topic]
      if(topic==='balcony')script=script.concat(visitorLines[person.origin])
      if(piece.duet && recital>=0 && recital<piece.duration)script=script.concat(lines.together)
    }
    turn=0
    const key=[topic,id,script.length].join('/')
    show(person,draw(script,key),true,performance.now())
  }
  function anchor({data},view,person){
    const i=16*(person.head-actorBase)
    const size=Math.hypot(data[i+1],data[i+5],data[i+9])*view.unit
    const [x,y]=view.project(...[3,7,11].map(k=>data[i+k]+.38*data[i+k-2]))
    if(size<1||x<0||x>=view.w||y<0||y>=view.h)return
    const hat=[0,2,3,4,7].includes(person.role)
    return {x,y,top:y-size*(hat?1.27:.924),below:y+size*.81}
  }
  function update(scene,room,view,now,paused,time){
    const {actors}=scene
    if(!next)next=now+2140
    recital=sharesRecital(room)?time:undefined
    const performing=Number.isFinite(recital)&&recital<piece.duration
    const age=recital+partnerDuration
    const cue=piece.cue?.join && age>=.12 && age<3.96?
      age<1.95?'一起弹这首吧！':'来了，高音交给我！':undefined
    if(cue!==prompt){
      if(active&&!active.manual)clear()
      prompt=cue
      if(cue&&!active){
        const person=actors.speakers.find(p=>p.zone==='stage'&&p.role===(age<1.95?8:6))
        if(person)show(person,cue,false,now)
      }
    }
    if(performing||paused||!sharesRecital(room)&&Number.isFinite(time)){
      if(!prompt&&active&&!active.manual)clear()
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
        if(turn%2===0)pair=draw(script,room,true)
        show(person,script[pair+turn++%2],false,now)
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
    const panel=document.getElementById('recital')
    const edge=panel.hidden?null:panel.getBoundingClientRect()
    const below=top<height+65 || !!edge&&x-width/2<edge.right&&top-height-17<edge.bottom
    const y=below?pt.below*h/view.h+15:top-17-height
    el.classList.toggle('below',below)
    const left=Math.round(Math.min(w-width-10,Math.max(10,x-width/2)))
    el.style.setProperty('--tail',Math.round(Math.max(11,Math.min(width-17,x-left-3)))+'px')
    el.style.transform='translate('+left+'px,'+Math.round(y)+'px)'
  }
  return {reset,say,update}
}
