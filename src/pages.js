import {glyph} from './icons.js'
import {castleRoute,castleRooms,castlePath} from './castleMap.js'

const profile='https://github.com/moonlit111'
export const projects=[
  {id:'beads',short:'拼豆工坊',name:'拼豆图纸工坊',repo:'PerlerBeadsBlueprintGenerator',stack:'JavaScript · Canvas · IndexedDB',live:'打开工坊',
    text:'从像素画或照片提取拼豆图纸，匹配色卡、精简零散颜色。拼制时可以分板标记进度，最后导出图纸和用量清单。'},
  {id:'piano',short:'PianoPlayer',name:'PianoPlayer',stack:'C# · Windows · Android',
    text:'两款独立的 MIDI 乐曲准备与播放应用，分别面向 Windows 和 Android。'},
  {id:'deskmate',short:'DeskMate',name:'DeskMate',repo:'deskmate',stack:'Vue 3 · FastAPI · TypeScript',
    text:'把讲义、课件、笔记和待办放在同一门课程里。提问后可以沿着回答中的引用回到原文，也可以把复习目标拆成每日任务。'},
  {id:'aegis',short:'AegisAudit',name:'AegisAudit',repo:'aegis-audit',stack:'Rust · Svelte · SQLite',
    text:'面向源码与二进制文件的安全分析项目，由多个智能体协作完成审计与验证。'},
  {id:'sql',short:'SQL 智学',name:'SQL 智学',repo:'sql-coach',stack:'JavaScript · sql.js',live:'开始练习',
    text:'选一个业务场景，生成练习数据库和题目。SQL 在浏览器里执行，判题器比对查询结果，答疑助手解释错题。'},
  {id:'pinball',short:'三维弹球',name:'三维弹球',repo:'WinXPSpaceCadetPinball',stack:'WebAssembly · JavaScript',live:'在线试玩',
    text:'在网页里运行 Windows XP 风格的太空弹球，直接从浏览器进入弹球桌。'},
  {id:'gomoku',short:'五子棋',name:'在线五子棋',stack:'Python',
    text:'Web 开发课程作品，支持在线对战和棋局复盘。'},
  {id:'harmony',short:'鸿蒙商城',name:'鸿蒙校园纸品店',stack:'ArkTS',
    text:'软件工程课程作品，围绕校园纸品选购设计的鸿蒙商城。'},
  {id:'escape',short:'密室解谜馆',name:'密室解谜合集',repo:'EscapeRoomArcade',stack:'JavaScript · Canvas · sql.js',live:'进入游戏厅',
    text:'在《逃脱本色》和《密室逃脱》里寻找线索、组合道具，解开机关。两款中文网页游戏，共 97 关。',
    doors:[
      {id:1,label:'金色机关门',name:'逃脱本色',path:'doors-and-rooms',levels:66},
      {id:2,label:'蓝色星门',name:'密室逃脱',path:'room-break',levels:31}
    ]}
]

const posts=[
  {id:'orbit',title:'转动学院时，招牌怎么跟着屋顶走？',tag:'三维图形',
    lead:'把视角转半圈，工坊会从屏幕左边跑到右边。招牌也得跟着走，字却要一直朝向读者。',
    body:`<h4>给招牌一个三维坐标</h4>
    <p>在这座学院里，街道沿着 Z 轴延伸，高度是 Y 轴。工坊的标记点放在 (−28, 12, 22)。转动镜头时，这三个数字始终不变。变的是镜头眼中的“右边”和“上方”。</p>
    <p>先从标记点减去镜头环绕的中心，就得到一根从中心指向屋顶的箭头。把这根箭头分别投到屏幕的右向量和上向量，就知道屋顶离画面中心多远。</p>
    <pre>u = cx + scale × dot(point − center, right)
v = cy − scale × dot(point − center, up)</pre>
    <p>第二行用减号，因为网页坐标向下递增。把镜头转向街道背后，右向量反过来，工坊的横向位置也自然翻转。</p>
    <h4>两套分辨率</h4>
    <p>城堡先画在一张小画布上，再放大到整个屏幕。招牌是能用键盘选中的网页链接，坐标用的是页面像素。两者需要换算。比如内部画面宽 576 像素，窗口宽 1440 像素，屋顶横坐标 160 对应的页面坐标就是 400。</p>
    <p>最后还有个小麻烦。从侧面看，两栋楼可能刚好前后重合。页面会尽量错开招牌，保留点击空间。想看屋顶的老虎窗，可以用眼睛按钮暂时把招牌收起来。</p>`,
    source:'moonlit111.github.io/blob/master/src/render.js',link:'查看镜头实现'},
  {id:'beads',title:'像素画转拼豆，先数格子再选颜色',tag:'图像处理',
    lead:'一张 580 像素宽的猫咪，可能只需要 29 颗豆就能拼完一行。第一步是找出原图的格子。',
    body:`<h4>先拿一个能算清楚的例子</h4>
    <p>假设画师画了一只 29 × 29 的猫，然后把图放大 20 倍。现在一个逻辑像素占了 20 × 20 个屏幕像素。把这张 580 × 580 的图直接按照片缩小，猫的轮廓可能多出一圈灰边。</p>
    <p>更麻烦的是截图。左右各多出 10 像素白边，即使仍然指定 29 列，最左边的格子也会同时吃进背景和猫耳。越窄的轮廓越容易受影响，胡须往往最先消失。</p>
    <h4>把网格叠回原图</h4>
    <p>在图纸工坊里导入像素画，先看候选尺寸，再观察网格线有没有穿过色块中心。遇到边距或不规则缩放，可以框选一块连续的区域，告诉工具它横竖各有几格。用中间和四角的轮廓一起检查，比只盯着正中央更容易发现偏移。</p>
    <h4>最后才是色卡</h4>
    <p>网格对齐后再比较经典 RGB 和感知色差匹配。用量清单里只有一两颗的颜色值得回看。有的来自截图边缘，有的恰好是眼睛里的高光。合并之前先看它们落在哪里，能少拆好几次豆板。</p>`,
    source:'PerlerBeadsBlueprintGenerator',link:'查看拼豆图纸工坊'},
  {id:'judge',title:'两条 SQL 写法不同，怎样判断答案相同？',tag:'数据库',
    lead:'如果查询结果里有两个同名的学生，只比较出现过哪些名字，就会漏掉一个常见错误。',
    body:`<h4>重复行也有意义</h4>
    <p>题目要求列出选修某门课的学生姓名。参考结果是小林、小林、小陈。假设提交的 SQL 多写了一个 DISTINCT，结果只剩小林和小陈。如果先把两边都放进普通集合，差异就消失了。</p>
    <p>还有一种更隐蔽的情况。提交结果是小林、小陈、小陈。行数相等，出现过的名字也一样。区别藏在每个名字出现的次数里。</p>
    <h4>用一张计数表比对</h4>
    <p>SQL 智学先核对列数，再把每一行规范化成一个键。对于没有排序要求的题，把提交结果里的键逐个计数，拿参考结果逐行扣减。缺少任何一行，或者某个键的次数不够，都会判为不匹配。</p>
    <pre>提交    小林 × 1    小陈 × 2
参考    小林 × 2    小陈 × 1</pre>
    <h4>什么时候要逐行比较</h4>
    <p>如果题目要求按分数降序排列，顺序本身就是答案的一部分。判题器会换成逐行比较模式。出题时还要考虑同分的情况，最好加一条明确的次级排序规则，例如同分按学号升序。</p>
    <p>这种比较能说明两条查询在当前数据上得到相同结果。想让测试更有区分度，还得在数据里放入重复值、空值和刚好落在条件边界上的记录。</p>`,
    source:'sql-coach/blob/main/src/judge/compare.js',link:'查看判题实现'}
]

const outside=(text,link)=>`<a href="${link}" target="_blank" rel="noopener">${text} ↗</a>`
const liveProject=p=>'https://moonlit111.github.io/'+p.repo+'/'
function entrances(p){
  return p.doors.map(d=>`<a data-door="${d.id}" href="${liveProject(p)+d.path}/" target="_blank" rel="noopener">
    <span>${d.name} ↗</span> ${d.label} · ${d.levels} 关</a>`).join('')
}
const about=`<article><div class="intro">
  <img src="assets/moon.svg" alt=""><div><h3>Qingzhuo Guo</h3><small>@moonlit111</small></div></div>
  <p>你好，我是 Moonlit111。这里收藏了我做的东西，也记录它们背后的实现方法。</p>
  <p>我关注安全分析、AI 智能体和轻量的网页交互。有些项目从学习里的小问题开始，比如怎样让课程问答指回讲义原文，或者怎样在浏览器里判断两条 SQL 的结果是否相同。</p>
  <p>我也喜欢音乐和像素画。工坊里有处理 MIDI 的工具，还有一台能把小猫变成拼豆图纸的编辑器。</p>
  </article><footer>${outside('GitHub 主页',profile)}<a href="#projects">项目工坊</a><a href="#blog">博客书阁</a></footer>`
function projectList(filter,items=projects){
  return items.filter(p=>filter===0 || Boolean(p.repo)===(filter===1)).map(p=>`<article>
    <h3>${items.length===1?p.name:'<a href="#projects/'+p.id+'">'+p.name+' ›</a>'}</h3>
    <small>${p.repo?'公开仓库':'私有项目'}　${p.stack}</small>
    <p>${items.length===1 && p.doors?entrances(p):p.text}</p>
    ${p.repo?`<div class="actions">${outside('查看源码',profile+'/'+p.repo)}${p.live?outside(p.live,liveProject(p)):''}</div>`:''}
    </article>`).join('')
}

export function initPages(onScene,onNext){
  const panel=document.querySelector('#panel'),page=document.querySelector('#page'),heading=document.querySelector('#heading')
  const home=document.title
  const titles={about:['关于我','hat'],projects:['项目工坊','flask'],blog:['博客书阁','book']}
  const instrument=document.getElementById('instrument')
  let anchor
  function route(){
    const routeHash=location.hash.slice(1),castle=castleRoute(routeHash)
    const hash=castle?castle.page:routeHash
    const post=posts.find(p=>'blog/'+p.id===hash)
    const street=hash==='projects'||hash.startsWith('projects/')
    const project=!castle&&projects.find(p=>'projects/'+p.id===hash)
    const section=post?'blog':street?'projects':hash
    onScene(!!castle||street,castle?.id||project?.id||null)
    const details=document.querySelector('#room-info')
    details.hidden=!project
    if(project){
      panel.close()
      document.title=project.name+' · Moonlit111'
      details.innerHTML=projectList(0,[project])
      if(project.id==='gomoku'||project.id==='beads'){
        const bar=document.createElement('div')
        bar.id='activity'
        bar.innerHTML='<span></span><button type="button">'+(project.id==='gomoku'?'换一局':'换张图纸')+'</button>'
        bar.querySelector('button').onclick=onNext
        details.querySelector('h3').after(bar)
      }
      if(project.id==='piano'){
        details.prepend(instrument)
        instrument.hidden=false
      }
      details.scrollTop=0
      return
    }
    if(!Object.hasOwn(titles,section) || hash==='projects'){
      panel.close()
      document.title=castle?castleRooms[castle.id].name+' · Moonlit111':street?'项目工坊 · Moonlit111':home
      anchor?.focus({preventScroll:true})
      return
    }
    const [title,icon]=titles[section]
    heading.innerHTML='<canvas aria-hidden="true" width="18" height="18"></canvas>'+title
    glyph(heading.firstChild,icon)
    document.title=(post?.title||title)+' · Moonlit111'
    if(section==='about')page.innerHTML=about
    if(section==='projects'){
      page.innerHTML=`<div class="filters" role="group" aria-label="项目范围"><button>全部</button><button>公开</button><button>私有</button></div><div id="list"></div><footer>${outside('浏览全部公开仓库',profile+'?tab=repositories')}</footer>`
      const filters=[...page.querySelectorAll('button')]
      filters.forEach((b,i)=>b.onclick=()=>{
        filters.forEach((el,k)=>el.setAttribute('aria-pressed',k===i))
        page.querySelector('#list').innerHTML=projectList(i)
      })
      filters[0].click()
    }
    if(section==='blog')page.innerHTML=post?
      `<article class="prose"><a href="#blog">‹ 返回目录</a><h3>${post.title}</h3><small>${post.tag}</small><p>${post.lead}</p>${post.body}</article><footer>${outside(post.link,profile+'/'+post.source)}<a href="#blog">返回目录</a></footer>`:
      posts.map(p=>`<article><a class="post-link" href="#blog/${p.id}"><small>${p.tag}</small><h3>${p.title}</h3><p>${p.lead}</p>阅读全文 ›</a></article>`).join('')
    if(castle)for(const a of page.querySelectorAll('a[href^="#blog"]'))a.hash=castlePath(castle.id)+'/'+a.hash.slice(1)
    if(!panel.open){anchor=document.activeElement;panel.showModal()}
    page.scrollTop=0
    page.focus({preventScroll:true})
  }
  function close(){
    const castle=castleRoute(location.hash.slice(1))
    history.replaceState(null,'',location.pathname+location.search+(castle?castlePath(castle.id):location.hash.startsWith('#projects/')?'#projects':''))
    route()
  }
  panel.oncancel=e=>{e.preventDefault();close()}
  panel.onclick=e=>{if(e.target===panel)close()}
  document.querySelector('#close').onclick=close
  addEventListener('hashchange',route)
  route()
}
