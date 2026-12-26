// Original bitmap glyphs. Each character encodes one square in a 16px icon.
const art={
  compass:['      g','    ggwwg','  ggobbboog',' gobbbbbwwog',' gobbbbwygbg','gobbbbwygbbog','gwbbbwyybbbw g','gobbrrebbbbog',' gbrrrbbbbog',' grrbbbbbbog','  googbbggg','    ggggg','      g'],
  ribbon:['  rr       rr',' rerrr   rrrer','rewerrr rrereer','reeerryyyrrerer',' rrrrygwgyrrrr','   rrryyyrrr','   reerrrrer','  reerr rrer','  rerr   rerr',' rerr    reerr',' rr r    r rr'],
  mill:['       wyy','       wyy','       wyy','ggggg  gy','owwwyg g','ogggggogggggg','      g gwwwwo','    yyw  ggggg','    yyw','    yyw','    ggg'],
  balloon:['    yyyyy','  yrrewerry',' yrrrewerrry','yrwwrewerrwwy','yrwwrewerrwwy','yrwwrewerrwwy',' yrrrewerrry','  yrryw yrry','   ggwwwgg','   o     o','    o   o','    ggggg','    oyyyo','     ooo'],
  beacon:['       y','      ygy','     ygggy','    ggggggg',' cc  gywyg  cc','     gywyg','    ggggggg','     btttb','     bwwwb','     bwwwb','    btttttb','    btttttb','   cwwrrrwwc',' ccccccccccccc'],
  cycle:['    ggggg','  gg     gg  g',' g         g g','g           gg','g         gggg','g     w','      w      g','gggg         g','gg          g','g g        g','g  gg    gg','     gggg'],
  cloud:['     ww','    wwww','   wwwwcc','  wwwwwwccw',' wwwwwwwcccc','wwwwwwwwccccc','wwwwwwccccccc','ccccccccccccb',' bbbbbbbbbbb'],
  rain:['     ww','    wccc','   wccccc','  wccccccbb',' wcccccccbbb','cccccccbbbbbb','bbbbbbbbbbbbb','','   c  c  c','  c  c  c','    c  c  c','   c  c  c'],
  snow:['     ww','    wwww','   wwwwcc','  wwwwwwccc',' wwwwwwccccc','wwwwwcccccccc','ccccccccccccb','','   w   w  w','  www     w','   w   w','     w   www','  w       w'],
  mist:['  cccccc','     ccccccc','','wwwwwwwwww','   wwwwwwwwww','',' ccccccccc','    ccccccc'],
  sunrise:['      g','  g   g   g','   g     g','     ggg','   ggyyygg','  gyywwwyyg','g gywwwwwyg g','  gyyyyyyyg','ggggggggggggg','  bbbbbbbbb','    ccccc'],
  sunset:['  y       y','   y  y  y','     ggg','   ggyyygg','  gyyyyyyyg','g gyyyyyyyg g','  yoooyoooy','ggggggggggggg','  rrrrrrrrr','    eeeee','      o'],
  sun:['      g','      y','  g       g','   y ggg y','    gywyyg','   gywwyyyg','gy gyyyyyyg yg','   gyyyyyyg','    gyyyyg','   y ggg y','  g       g','      y','      g'],
  moon:['     gggg','   ggwgg    w','  gywgg    gwg',' gywwgg     w',' gywwwg','gywwwwg','gywwwwwg','gywwwwwwgg   g',' gywwwwwwwggg',' gyywwwwwwyg','  gyyyyyyyg','    ggggg'],
  feather:[
    '         gggg',
    '       gywwwg',
    '      gyywwyg',
    '     gwwywyg',
    '    gwwyygg',
    '    gowywyg',
    '   gwwywyg',
    '   gyywgg',
    '   gygg',
    '  go',
    ' g',
    'g'],
  hat:[
    '         vv    g',
    '      vvppv   gyg',
    '     vllpvv    g',
    '    vlpv     g',
    '   vlppv',
    '   vppgppv',
    '  vlpgypvvv  vv',
    '  vpppgpppvvlpv',
    '  vggppppggyppv',
    ' vpyyggggyyvpv',
    ' vlvyygyyvvv',
    'vlppvvvvvppv',
    'vppppppvvv',
    ' vvvvvv'],
  flask:[
    '      bb',
    '     gygg',
    '     obbo',
    '    cwwccc',
    '     wcbb   w',
    '  w  w bb  wcw',
    '    wc  cb  w',
    '   wc   ccb',
    '  wcwwcccttb',
    '  wwcttttgcb',
    '  wctggctttb',
    '  ccttgttbbb',
    '   cttttbbbc',
    '    ccccccc'],
  book:[
    '      rr',
    '    rryyrr',
    '  rryyrrryrr',
    ' ryyrryrrryrrr',
    ' ryrryyyrrryyro',
    ' orrrryrrryyrwo',
    ' oryrrrryyrewwo',
    ' orryryyreywwbo',
    '  orryreewwbbo',
    '   orrewwebro',
    '    oewwbro',
    '     oeb rr',
    '      o   r'],
  spring:[
    '     rr  r',
    '    rwwrrwr',
    '    rweeeer',
    ' rr reeeer rr',
    'rwerrweeerreer',
    'rweeeyyyyeeeer',
    ' rweeyggyeeer',
    '  rreygyyeerr',
    '   reeyyeeerr',
    '  rweeerreeeer',
    '  rweeer rweer',
    '   rrer   rrr'],
  summer:[
    '            n',
    '        nnnnn',
    '     nnhhhhnn',
    '   nhhhhhhhnn',
    '  nhhhnnhhhnn',
    ' nhhhnnhhhnn',
    ' nhhhnnhhhnn',
    ' nhhnnhhhnn',
    ' nhnnhhhnn',
    ' nnhhhnn',
    ' nnnnn',
    'n'],
  fall:[
    '       y',
    '      yyg',
    '   o  yyg  o',
    '   oygyyygyo',
    ' o  oyygyyo  o',
    ' yoyoyyoyyoyoy',
    ' oyyyoyoyoyyyo',
    '  oyyoooyyyyo',
    '   oyyoyyyoo',
    '  oooooyooyoo',
    '      oy',
    '      o',
    '     g'],
  winter:[
    '      c',
    '    c c c',
    '  c  wcw  c',
    '  c   w   c',
    'cccw  w  wccc',
    '    wwcww',
    '     cwc',
    '    wwcww',
    'cccw  w  wccc',
    '  c   w   c',
    '  c  wcw  c',
    '    c c c',
    '      c'],
  notes:['      ggggg','  ggggggggg','  gg     gg','  gg     gg','  gg     gg','  gg     gg',' ggg    ggg','gggg   gggg','ggg    ggg','gg'],
  silent:['  g      g','   g    gg',' gg g  ggg',' gg  g ggg','  ggg g gg','  gggg g g','  ggggg g','    ggg  g','     gg   g','      g    g'],
  eye:['   ggggg','  g     g',' g  ggg  g','g  ggggg  g','g  ggggg  g',' g  ggg  g','  g     g','   ggggg'],
  grid:['gggg  gggg','gggg  gggg','gggg  gggg','gggg  gggg','','','gggg  gggg','gggg  gggg','gggg  gggg','gggg  gggg'],
  reset:['  gggggg',' gggggggg','gg      gg','g        g','         gg','g        gg','gg       gg','ggg     gg','ggggggggg','gggggggg'],
  plus:['    gg','    gg','    gg','    gg','gggggggggg','gggggggggg','    gg','    gg','    gg','    gg'],
  minus:['gggggggggg','gggggggggg'],
  close:['gg      gg','ggg    ggg',' ggg  ggg','  gggggg','   gggg','   gggg','  gggggg',' ggg  ggg','ggg    ggg','gg      gg'],
  pause:['ggg   ggg','ggg   ggg','ggg   ggg','ggg   ggg','ggg   ggg','ggg   ggg','ggg   ggg','ggg   ggg','ggg   ggg'],
  play:['gg','gggg','gggggg','gggggggg','ggggggggg','gggggggg','gggggg','gggg','gg']
}
const colors={p:'#9354df',v:'#493393',l:'#d4a0ff',w:'#fffde6',c:'#8df3ff',b:'#3773af',t:'#16cbb5',g:'#ffe1a0',y:'#ffb335',o:'#d2512b',r:'#ed5477',e:'#ffb5ce',n:'#30946a',h:'#a4e668'}
export function glyph(el,name){
  const ctx=el.getContext('2d'),lines=art[name]
  const x0=Math.floor((18-Math.max(...lines.map(l=>l.length)))/2)
  const y0=Math.floor((18-lines.length)/2)
  ctx.clearRect(0,0,18,18)
  for(const border of [1,0])lines.forEach((s,y)=>[...s].forEach((ch,x)=>{
    if(ch===' ')return
    ctx.fillStyle=border?'#180f2c':colors[ch]
    ctx.fillRect(x+x0-border,y+y0-border,1+2*border,1+2*border)
  }))
}
export function paintIcons(){
  for(const el of document.querySelectorAll('[data-icon]')){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=18
    canvas.setAttribute('aria-hidden','true')
    el.prepend(canvas)
    glyph(canvas,el.dataset.icon)
  }
}
