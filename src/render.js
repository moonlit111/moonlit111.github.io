import {city} from './model.js'

const vert = `#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 paint;
layout(location=2) in float surface;
uniform vec3 rightAxis,upAxis,depthAxis,origin;
uniform vec4 lens;
uniform float time;
out vec3 p,col;
flat out int kind,houseId;
void main(){
  p=point; col=paint; kind=int(surface)%100; houseId=int(surface)/100;
  if(kind>=10 && kind<17){
    float j=surface-10.;
    p.z+=.11*j*sin(time*4.-j*.9);p.y+=.045*j*cos(time*3.-j*.7);
  }
  if(kind==9)p.y+=.32*sin(time*1.6+p.x*.03);
  if(kind==17 || kind==18){
    float angle=kind==17 ? -time*.024 : 1.65-time*.002;
    vec2 center=vec2(0.,2.8+.71*18.3);
    p.xy=center+mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*(p.xy-center);
  }
  if(kind==19)p.y+=.32*sin(time*1.6)+.36*sin(time*1.25+p.x*1.24+p.z);
  if(kind>=20 && kind<=25){
    float life=fract(time*.25+(surface-20.)/6.);
    p.y+=.4+3.4*life;
    p.x-=life*life*2.;
    p.z+=.28*sin(time+life*3.);
    col*=1.24-life*.31;
  }
  if(kind==26){
    p.y+=.61*sin(time*.49+point.x*.33);
    p.x+=.6*cos(time*.62+point.z*.12);
  }
  if(kind>=50){
    float i=surface-50., v=time*.89+i*9.67;
    float d=mod(v,44.);
    float a=3.14159*step(22.,d);
    vec3 loc=vec3((2.*mod(i,2.)-1.)*(3.46+.42*mod(i,3.)),.08,2.+abs(22.-d));
    // Lanes diverge around the fountain. Uniform spacing avoids bunching.
    float direction=d<22.?1.:-1.;
    loc.x=(2.*mod(i,2.)-1.)*(2.14+direction*.83+1.6*exp(-abs(loc.z-13.)*.25));
    if(i>=20.){
      float f=mod(i,2.)*2.-1.;
      a=-f*1.5708+3.14159*step(22.,d);
      loc=vec3(f*(3.75+.51*abs(22.-d)),.08,(mod(i,4.)>=2.?31.:12.7)+direction*.45);
      if (i>=30.) {
        loc.x=f*(16.45+.245*abs(22.-d));
        loc.z=(mod(i,4.)>=2.?29.:14.)+direction*.67;
        loc.y=.62;
      }
    }
    if(i>=40.){
      a=v*.075+3.14159;
      loc=vec3(-cos(a)*36.,16.+sin(a*4.+i)*3.,27.-sin(a)*27.);
    }else if(point.y<=.54 && paint.r<35. && point.y>=0.) {
      p.z+=sign(p.x)*sin(v*5.)*.2;
    }
    if(p.y>.15)p.y+=.069*abs(sin(v*5.));
    p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
    p*=vec3(1.17,1.04,1.17);
    p+=loc;
  }
  vec3 v=p-origin;
  gl_Position=vec4(vec2(dot(rightAxis,v),dot(upAxis,v))*lens.xy+lens.zw,dot(depthAxis,v)/135.,1.);
}`
// Bake static shadows once per season. Dynamic actors never leave a frozen shadow.
const shadowVertex=`#version 300 es
layout(location=0) in vec3 point;
layout(location=2) in float surface;
void main(){
  gl_Position=vec4((point.xz-vec2(0.,27.)+vec2(.55,.38)*point.y)/68.,-point.y/65.,1.);
  if(int(surface)%100>=8)gl_Position=vec4(2.,2.,2.,1.);
}`
const frag = `#version 300 es
precision highp float;
in vec3 p,col;
uniform highp sampler2D shadows;
flat in int kind,houseId;
uniform float street;
uniform int selected;
uniform bool inside;
uniform int season;
uniform float time;
layout(location=0) out vec4 outColor;
layout(location=1) out vec4 pick;
float hash(vec2 p){
  vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
void main(){
  vec3 c=col;
  float x=abs(p.x), z=p.z;
  float n=hash(floor(p.xz*4.)+floor(p.y*4.));
  float night=float(season==3);
  if(kind==4){
    vec2 grid=vec2(p.x*.57,z*.81);
    grid.x+=mod(floor(grid.y),2.)*.5;
    float brick=hash(floor(grid));
    vec2 f=abs(fract(grid)-.5);
    float edge=step(.425,max(f.x,f.y));
    float high=step(.39,f.y)*step(.5,fract(grid.y));
    float shade=.86+.18*brick-.13*edge+.16*high;
    c=mix(vec3(165,114,108),vec3(155,162,210),night)*shade;
    c+=vec3(135,60,8)*exp(-abs(x-4.58)*.84-abs(mod(z,.7e1)-3.5)*.49);
    c+=vec3(46,125,155)*exp(-abs(length(vec2(x,z-13.))-3.)*1.46);
  }else if(kind==2){
    c*=1.08+.08*sin(floor(p.x)*3.+time*2.);
  }else if(kind==7 || kind==8){
    float down=kind==8?p.y+time*8.:p.z+time*2.;
    float t=hash(vec2(floor(p.x*3.),floor(down*.55)));
    c+=vec3(50,65,57)*step(.7,t);
    if(kind==8){
      float drop=smoothstep(1.,23.,-p.y);
      if(hash(floor(gl_FragCoord.xy))<drop)discard;
      c=mix(c,vec3(87,76,151),drop);
    }
  }else if(kind==9 || kind==19 || kind==26){
    c*=1.35+.3*sin(time*2.);
  }else if(kind>=20 && kind<=25){
    if(hash(floor(gl_FragCoord.xy/2.))>.42)discard;
  }else if(kind<50){
    if((kind==1 || kind==3 || kind==6) && length(fwidth(p))<.32){
      float a=kind==1?1.1:kind==3?.83:1.;
      vec2 uv=vec2((p.x+p.z)*.67,p.y)/a;
      uv.x+=mod(floor(uv.y),2.)*.5;
      c*=.96+floor(hash(floor(uv))*3.)*.032;
      if(fract(uv.y)<.11)c*=.91;
      if(kind==3)c+=vec3(11,10,19)*step(.77,fract(uv.y));
    }
    if(kind==1){
      vec2 block=vec2((p.x+p.z)*1.12,p.y*1.82);
      block.x+=.5*mod(floor(block.y),2.);
      float slab=hash(floor(block));
      c*=.93+floor(slab*4.)*.044;
      if(fract(block.x)<.05 || fract(block.y)<.06)c*=.91;
    }
    if(kind==5)c*=.93;
    if(p.y>=-.06){
      c*=.85+.22*smoothstep(0.,8.,p.y);
      c+=vec3(36,14,5)*exp(-.93*abs(p.y-1.6));
      c+=vec3(34,12,4)*exp(-abs(p.y-5.3))*(1.-smoothstep(8.,11.,x));
    }else c*=.84;
  }
  if(kind==27){
    float band=fract((p.z-26.)*.8);
    c=vec3(155.,112.,149.)+floor(p.y*1.6)*6.;
    if(x<2.1)c=vec3(152.,52.,86.)+floor(p.y*2.)*5.;
    if(abs(x-2.)<.12)c=vec3(242.,167.,75.);
    c*=band<.33?.78:1.;
  }
  vec3 normal=normalize(cross(dFdx(p),dFdy(p)));
  if(kind!=2 && kind!=7 && kind!=8 && kind!=9 && (kind<20||kind>26)){
    vec2 suv=(p.xz-vec2(0.,27.)+vec2(.55,.38)*p.y)/136.+.5;
    float incidence=abs(dot(normal,normalize(vec3(-.55,1.,-.38))));
    float bias=min(.97,.087/max(incidence,.01));
    float shade=0.;
    for(int s=0;s<4;s++){
      vec2 offset=(vec2(s&1,s>>1)-.5)/2048.;
      float ceiling=(.5-texture(shadows,suv+offset).r)*130.;
      shade+=.25*step(p.y+bias,ceiling);
    }
    c*=mix(vec3(1.),vec3(.69,.73,.89),shade);
    if(!inside && p.y<.3 && p.y>-.1 && kind<8){
      vec2 cell=vec2(abs(p.x)-4.7,mod(p.z+3.5,7.)-3.5);
      c+=vec3(80,40,9)*exp(-length(cell)*.97);
    }
  }
  if(inside){
    vec3 room=vec3(p.x,p.y,p.z-13.)*.25;
    float lantern=length(room-vec3(-2.98,4.35,2.28));
    float glow=length(room-vec3(-3.62,2.1,3.66));
    if(kind!=2){
      c+=vec3(93,56,11)*(exp(-lantern*.64)+exp(-glow*.92));
      c+=vec3(31,49,78)*exp(-length(room-vec3(-4.4,2.84,3.5))*.51);
    }
  }
  if(street>0.){
    float side=smoothstep(14.,21.,abs(p.x))+smoothstep(32.,39.,p.z)+smoothstep(2.,9.,-p.z);
    if(houseId==0)c=mix(c,vec3(25,21,55),street*min(.66,side*.6));
    if(houseId!=0 && houseId==selected)c=c*1.17+vec3(46,27,6);
  }
  pick=vec4(float(houseId)/255.,0.,0.,1.);
  outColor=vec4(floor(c/9.+.5)*9./255.,gl_FragCoord.z);
}`
const quad=`#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`
const post=`#version 300 es
precision highp float;
uniform sampler2D building,sky;
uniform vec2 size;
uniform vec2 shift;
uniform bool roomBackground;
uniform int season;
in vec2 uv;
out vec4 pixel;
vec3 bright(vec4 c) {
  return c.rgb*smoothstep(.71,1.,max(c.r,c.g));
}
void main(){
  vec4 b=texture(building,uv);
  vec2 q=vec2((uv.x-.5)*size.x/size.y,.5-uv.y);
  vec2 st=vec2(.5+q.x*.44,.5+q.y)+shift;
  vec3 air=texture(sky,st).rgb;
  if(season==0)air=air*vec3(1.16,.93,1.08)+vec3(.055,.014,.028);
  if(season==1)air=air*vec3(.57,1.06,1.25)+vec3(.0,.078,.068);
  if(season==3)air=air*vec3(.68,1.04,1.23)+vec3(.03,.065,.14);
  float mx=min(.345,.28*size.x/size.y);
  vec2 m=q+vec2(mx,.295)+shift;
  float r=length(m);
  air+=vec3(.55,.38,.16)*floor(15.*exp(-r*17.))/15.;
  if(r<.067 && length(m-vec2(.025,-.017))>.054)air=vec3(1.,.945,.707);
  if(r<.058 && length(m-vec2(.025,-.017))>.058)air=vec3(1.,1.,.835);
  air=floor(air*31.+.5)/31.;
  if(roomBackground)air=air*.31+vec3(.039,.024,.094);
  vec3 c=b.rgb;
  vec3 halo=vec3(0);
  float occlusion=0.;
  float border=0.;
  for(int j=0;j<8;j++){
    float a=float(j)*.7854;
    vec2 v=vec2(cos(a),sin(a))/size;
    vec4 n=texture(building,uv+v);
    halo+=bright(n)*.035+bright(texture(building,uv+v*3.))*.021+bright(texture(building,uv+v*6.))*.015;
    occlusion+=step(.011,b.a-n.a)*step(.1,n.a)*.055;
    if(n.a>.1 && (b.a<.1 || b.a-n.a>.019))border=.85;
  }
  if(b.a<.1)c=air;
  else c=mix(c,vec3(.44,.29,.69),smoothstep(.54,.79,b.a)*.4);
  c=mix(c,vec3(.095,.059,.19),max(occlusion,border)*(1.-smoothstep(.8,1.,c.r)));
  if(b.a>.1){
    c=mix(vec3(dot(c,vec3(.28,.55,.17))),c,1.15);
    c=floor(c*19.+.5)/19.;
  }
  c+=halo*vec3(1.,.56,.31)*(roomBackground?.34:1.);
  if(!roomBackground)c=mix(c,air,smoothstep(.82,1.,1.-uv.y)*.86);
  c*=1.-.59*dot(uv-.5,uv-.5);
  pixel=vec4(floor(c*31.+.5)/31.,1.);
}`

// Orthographic basis is shared with the HTML markers and spell layer.
export function camera(w,h,a,e,unit,cx,cy,target){
  const ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e)
  const right=[ca,0,-sa],up=[sa*se,ce,ca*se],depth=[sa*ce,-se,ca*ce]
  function project(x,y,z){
    x-=target[0];y-=target[1];z-=target[2]
    return [cx+unit*(ca*x-sa*z),cy-unit*(ce*y+se*(sa*x+ca*z))]
  }
  return {w,h,right,up,depth,target,unit,cx,cy,project}
}
export function renderer(canvas){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
  if(!gl)return null
  function program(v,f){
    const p=gl.createProgram()
    for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,src)
      gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(p,shader)
    }
    gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
    return p
  }
  const main=program(vert,frag), screen=program(quad,post)
  const shade=program(shadowVertex,`#version 300 es
    precision highp float;
    void main(){}`)
  const light=gl.createFramebuffer()
  const frame=gl.createFramebuffer(),depth=gl.createRenderbuffer()
  function texture(slot){
    gl.activeTexture(gl.TEXTURE0+slot)
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
    for(const p of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST)
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
  }
  texture(0);texture(1);texture(2)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,2048,2048,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
  gl.bindFramebuffer(gl.FRAMEBUFFER,light)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0)
  gl.drawBuffers([gl.NONE])
  gl.readBuffer(gl.NONE)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,i*12)
  }
  texture(3)
  const ids=gl.getParameter(gl.TEXTURE_BINDING_2D)
  let count,season,inside
  function resize(w,h){
    canvas.width=w;canvas.height=h
    gl.viewport(0,0,w,h)
    gl.activeTexture(gl.TEXTURE0)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h)
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
    gl.activeTexture(gl.TEXTURE3)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,ids,0)
    gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])
  }
  function load(index,image,room=null){
    inside=!!room
    season=index
    const {mesh,homes}=city(season,room)
    count=mesh.length/7
    gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW)
    gl.activeTexture(gl.TEXTURE1)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
    gl.useProgram(shade)
    gl.bindFramebuffer(gl.FRAMEBUFFER,light)
    gl.viewport(0,0,2048,2048)
    gl.enable(gl.DEPTH_TEST)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES,0,count)
    gl.viewport(0,0,canvas.width,canvas.height)
    return homes
  }

  function draw({w,h,right,up,depth,target,unit,cx,cy},time,street=0,selected=0){
    gl.useProgram(main)
    gl.uniform1i(gl.getUniformLocation(main,"inside"),inside)
    gl.uniform1i(gl.getUniformLocation(main,"selected"),selected)
    gl.uniform1f(gl.getUniformLocation(main,"street"),street)
    gl.uniform1i(gl.getUniformLocation(main,'shadows'),2)
    gl.enable(gl.DEPTH_TEST)
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.uniform4f(gl.getUniformLocation(main,'lens'),unit*2/w,unit*2/h,cx*2/w-1,1-cy*2/h)
    gl.uniform3fv(gl.getUniformLocation(main,'rightAxis'),right)
    gl.uniform3fv(gl.getUniformLocation(main,'upAxis'),up)
    gl.uniform3fv(gl.getUniformLocation(main,'depthAxis'),depth)
    gl.uniform3fv(gl.getUniformLocation(main,'origin'),target)
    gl.uniform1i(gl.getUniformLocation(main,'season'),season)
    gl.uniform1f(gl.getUniformLocation(main,'time'),time)
    gl.drawArrays(gl.TRIANGLES,0,count)
    gl.disable(gl.DEPTH_TEST)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.useProgram(screen)
    gl.uniform1i(gl.getUniformLocation(screen,"roomBackground"),inside)
    gl.uniform1i(gl.getUniformLocation(screen,'season'),season)
    gl.uniform1i(gl.getUniformLocation(screen,'building'),0)
    gl.uniform1i(gl.getUniformLocation(screen,'sky'),1)
    gl.uniform2f(gl.getUniformLocation(screen,'size'),w,h)
    gl.uniform2f(gl.getUniformLocation(screen,'shift'),right[2]*.03,up[1]*.03-.02)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
  // The G-buffer stores linear depth in alpha. Read only once at the
  // start of an orbit, keeping the visible surface under the pivot.
  function pivot(view){
    const rgba=new Uint8Array(4)
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
    gl.readPixels(Math.floor(view.cx),Math.floor(view.h-view.cy),1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    return rgba[3]?(rgba[3]/255*2-1)*135:0
  }
  // A second framebuffer attachment tracks visible house fragments through
  // occlusion, so any visible wall or tile works from any camera angle.
  function hit(x,y){
    const rgba=new Uint8Array(4)
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
    gl.readBuffer(gl.COLOR_ATTACHMENT1)
    gl.readPixels(x,canvas.height-y-1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
    gl.readBuffer(gl.COLOR_ATTACHMENT0)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    return rgba[0]
  }
  return {resize,load,draw,pivot,hit}
}
