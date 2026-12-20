// The dean's carriage. Model in the bicycle's frame, with +X forward.
// Crank, pedals and spokes share the wheel phase; the trailer lags the climb.
export function makeRide({t,lift},g){
  const {box,cone,beam,face,local}=g
  const {PI,cos,sin}=Math
  const ink=0x211c38,blue=0x246ca5,red=0xe13948,wood=0x6d343d,cream=0xffeed1
  const yellow=0xffcb2a,orange=0xff8024,white=0xfff8ea,purple=0x592f94,gold=0xfebf39
  const spin=t*6.4
  function ball(x,y,z,rx,ry,rz,col){
    const point=(i,j)=>{
      const a=i*PI/6,b=j*PI/7
      return [x+rx*cos(a)*sin(b),y+ry*cos(b),z+rz*sin(a)*sin(b)]
    }
    for(let i=0;i<12;i++)for(let j=0;j<7;j++)
      face([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],col,.87+.23*cos(j*.45)+.09*cos(i*.53+1))
  }
  function ring(x,y,z,r,w,color,phase=0){
    for(let j=0;j<24;j++){
      const p=a=>[x+cos(a*PI/12+phase)*r,y+sin(a*PI/12+phase)*r]
      beam(...p(j),...p(j+1),z,w,color)
    }
  }
  function wheel(x,y,z,r){
    ring(x,y,z+.09,r,.166,ink)
    ring(x,y,z,r,.154,ink)
    ring(x,y,z-.03,r-.1,.059,gold)
    for(let j=0;j<10;j++){
      let a=j*PI/5-spin/r
      beam(x,y,x+(r-.12)*cos(a),y+(r-.12)*sin(a),z,.029,cream)
    }
    ball(x,y,z,.17,.17,.19,gold)
  }
  for(const a of [-1,1])wheel(1.63*a,1,0,1)
  for(const [x,y,u,v] of [[-1.63,1,0,1.08],[-1.63,1,-.53,2.52],[0,1.08,-.53,2.52],[0,1.08,1.19,2.36],[1.19,2.36,-.53,2.52],[1.63,1,1.12,2.75]]){
    beam(x,y,u,v,-.13,.185,ink)
    beam(x,y,u,v,-.16,.11,red)
  }
  beam(-.53,2.52,-.65,2.87,0,.14,cream)
  box(-.65,2.81,0,.99,.18,.6,ink)
  beam(1.1,2.6,.95,3.29,-.13,.122,cream)
  box(1,3.23,0,.15,.13,1.31,ink)
  ball(1.18,3.31,-.42,.156,.12,.16,yellow)
  ring(0,1.08,-.23,.37,.09,cream)
  for(let dy of [-1,1])beam(-1.63,1+dy*.12,0,1.08+dy*.37,-.24,.058,ink)
  // Two articulated legs pedal half a revolution apart.
  for(const a of [-1,1]){
    let z=a*.48,x=a*.51*sin(spin),y=1.08+a*.51*cos(spin)
    const knee=.59+.19*a*cos(spin),ky=2.15+.22*a*cos(spin)
    beam(0,1.08,x,y,z*.76,.11,ink)
    box(x,y,z,.46,.115,.39,ink)
    beam(-.55,3.39,knee,ky,z,.22,orange)
    beam(knee,ky,x-.17,y+.22,z,.185,orange)
    ball(x+.075,y+.195,z,.42,.13,.245,yellow)
  }
  const bob=.075*sin(spin*2)
  ball(-.55,3.73+bob,0,1.53,1.04,.924,white)
  for(let i=0;i<3;i++)beam(-1.24,3.57+bob,-2.61+i*.12,4.27-i*.34+bob,0,.42,i===0?ink:cream)
  ball(.58,4.44+bob,0,.72,1.39,.66,cream)
  ball(.87,5.48+bob,0,.91,.85,.82,white)
  // Pelican's characteristic long bill with a deep, rounded throat pouch.
  for(const e of [-1,1]){
    const z=e*.43
    face([[1.2,5.42+bob,z],[4.43,5.02+bob,z],[4.06,4.64+bob,z],[3.32,4.19+bob,z],[2.52,4.02+bob,z],[1.77,4.25+bob,z],[1.23,4.83+bob,z]],orange)
    beam(1.31,5.37+bob,4.45,5.035+bob,z,.24,yellow)
    beam(1.43,5.21+bob,4.38,4.95+bob,z*1.03,.059,0x983933)
    ball(1.22,5.69+bob,e*.71,.214,.255,.112,ink)
    ball(1.29,5.78+bob,e*.804,.071,.075,.045,white)
  }
  face([[1.26,5.45+bob,-.43],[4.42,5.13+bob,-.43],[4.42,5.13+bob,.43],[1.26,5.45+bob,.43]],0xffdf62)
  ball(4.39,4.99+bob,0,.139,.177,.457,yellow)
  for(let i=0;i<3;i++)beam(.4,5.85+bob,.21-i*.22,6.51+bob-i*.17,0,.19,cream)
  cone(.55,4.61+bob,0,.79,.31,.79,red)
  for(let i=0;i<10;i++){
    const u=.47-i*.34
    beam(u,4.79+.16*sin(i*.88-t*5),u-.355,4.79+.16*sin((i+1)*.88-t*5),-.68,.257,i===8?yellow:red)
  }
  // Wing spars and layered primary feathers are animated in depth.
  for(const a of [-1,1]){
    const angle=.13+lift*(.41+.84*sin(t*6.6))
    const feather=(u,i)=>[-.71-u*(.54+i*.061),4.09+bob+u*sin(angle)-i*.105,a*(.64+u*cos(angle))]
    for(let i=0;i<7;i++){
      const span=.92+lift*(2.64-.19*i)
      for(let j=0;j<3;j++){
        const s0=j*span/3,s1=(j+1)*span/3
        face([feather(s0,i),feather(s1,i),feather(s1,i+1.6),feather(s0,i+1.6)],
          j===2?(i>3?ink:0x5a6081):i%2?0xd4e1f4:0xf9f8ff)
      }
    }
  }
  // Hitch, copper-bound carriage and the dean.
  const v=.12*sin(t*8.2)*lift
  beam(-1.6,1,-3.69,1.47+v,-.15,.167,gold)
  for(let a of [-1,1]){
    wheel(-4.83,.72+v,a*.76,.702)
    box(-4.86,1.19+v,a*.68,2.51,.94,.13,purple)
    for(let h of [1.19,2.13])box(-4.86,h+v,a*.68,2.72,.123,.16,gold)
    for(let x of [-5.98,-3.74])box(x,1.22+v,a*.69,.104,.89,.16,0xce7030)
    for(let i=0;i<4;i++){
      const aa=i*PI/2
      beam(-4.86,1.69+v,-4.86+.32*cos(aa),1.69+v+.32*sin(aa),a*.79,.133,yellow)
    }
  }

  box(-4.83,1.15+v,0,2.49,.24,1.52,wood)
  for(let x of [-6.01,-3.66])box(x,1.19+v,0,.12,1.06,1.43,wood)
  cone(-4.89,1.71+v,0,.88,1.48,.46,purple,10)
  ball(-4.79,3.46+v,0,.73,.756,.693,0xffbb84)
  ball(-5.09,3.43+v,.07,.63,.77,.71,white)
  cone(-4.62,2.24+v,-.423,.04,1.078,.61,white)
  for(let x of [-4.94,-4.38]){
    ball(x,3.57+v,-.665,.057,.086,.036,ink)
    ring(x,3.56+v,-.721,.219,.044,ink)
  }
  beam(-4.75,3.54+v,-4.59,3.54+v,-.74,.045,ink)
  ball(-4.61,3.37+v,-.722,.105,.093,.092,0xf28c64)
  ball(-4.81,3.94+v,0,.994,.12,.986,purple)
  cone(-4.81,3.97+v,0,.71,1.47,.03,purple,12)
  cone(-4.81,4.02+v,0,.736,.19,.61,gold,12)
  ball(-4.81,5.42+v,0,.137,.137,.137,gold)
  const hand=-3.76+.22*sin(t*5)
  beam(-4.56,2.62+v,hand,3.02+v,-.51,.34,purple)
  ball(hand,3.02+v,-.51,.152,.173,.16,0xffbe86)
  beam(hand,3+v,hand+.28,3.98+v,-.52,.083,wood)
  ball(hand+.28,3.98+v,-.52,.19,.19,.195,blue)
}

// The transparent pass keeps vehicle geometry independent of the island's
// zoom and makes it visible even with the software fallback.
export function initFlight(button,canvas,camera,software){
  const sprite=document.createElement('canvas')
  const vehicle=software(sprite,true)
  const ctx=canvas.getContext('2d')
  const clamp=x=>Math.max(0,Math.min(x,1))
  const smooth=x=>clamp(x)**2*(3-2*clamp(x))
  let start=0,last=0,raf=0
  function stop(){
    cancelAnimationFrame(raf)
    button.setAttribute('aria-pressed','false')
    document.body.classList.remove('flying')
    canvas.hidden=true
    raf=0
  }
  function frame(now){
    const t=(now-start)*.001
    if(t>8.6){stop();return}
    raf=requestAnimationFrame(frame)
    if(now-last<1000/28)return
    last=now
    const w=canvas.width,h=canvas.height
    const lift=smooth((t-2.85)/2.1)
    const away=smooth((t-4.9)/3.7)
    const scale=Math.min(w/14,h/12)*(1-.72*away)
    const x=w*(.4+.067*(t-2.8)+.24*away)-scale*10*(1-smooth(t/2.95))
    const y=h*(.602-.104*lift-.673*away)+Math.sin(t*4.4)*scale*.077
    const a=-.1+.36*Math.sin(t*.75)
    const view=camera(sprite.width,sprite.height,a,.16+.15*Math.sin(t*.64),scale,
      sprite.width/2,sprite.height/2,[0,3.55,0])
    vehicle.ride(view,t,lift)
    ctx.clearRect(0,0,w,h)
    ctx.fillStyle='rgba(16,10,40,'+(.31*smooth(t/.9)*(1-away))+')'
    ctx.fillRect(0,0,w,h)
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(-.07*lift-.66*away)
    for(let i=0;i<64;i++){
      const u=(t*1.3+i*.073)%1
      const px=Math.floor((-4.85-u*5)*scale)
      const py=Math.floor((1.89+Math.sin(i*1.36+u*2)*u*1.63)*scale)
      ctx.globalAlpha=lift*(1-u)
      ctx.fillStyle=i%2?'#ffdc62':'#8cfeff'
      ctx.fillRect(px,py,3,1)
      ctx.fillRect(px+1,py-1,1,3)
    }
    ctx.globalAlpha=1
    ctx.drawImage(sprite,-sprite.width/2,-sprite.height/2)
    ctx.restore()
  }
  button.addEventListener('click',()=>{
    if(raf){stop();return}
    const k=Math.max(1,Math.round(innerHeight/450))
    canvas.width=Math.ceil(innerWidth/k)
    canvas.height=Math.ceil(innerHeight/k)
    vehicle.resize(2*Math.ceil(Math.min(canvas.width/14,canvas.height/12)*7.5),2*Math.ceil(Math.min(canvas.width/14,canvas.height/12)*6))
    canvas.hidden=false
    document.body.classList.add('flying')
    button.setAttribute('aria-pressed','true')
    start=performance.now()
    raf=requestAnimationFrame(frame)
  })
  window.addEventListener('hashchange',stop)
  window.addEventListener('resize',stop)
  return stop
}
