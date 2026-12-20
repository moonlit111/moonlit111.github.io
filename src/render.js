import {roles,seats} from './rooms.js'
import {materialTile} from './textures.js'
import {plumes} from './atmosphere.js'
import {city} from './model.js'

const vert = `#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 paint;
layout(location=2) in float surface;
uniform vec3 rightAxis,upAxis,depthAxis,origin;
uniform vec4 lens;
uniform float time,hour;
uniform highp sampler2D poses;
uniform vec3 seated;
uniform int activity;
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
    float angle=-6.2831853*(kind==17 ? fract(hour) : hour/12.);
    vec2 center=vec2(0.,2.8+.71*18.3);
    p.xy=center+mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*(p.xy-center);
  }
  if(activity>=0 && kind>=32 && kind<=41){
    bool opponent=activity==6 && p.z>26.84;
    vec3 seat=opponent?vec3(2.14,6.048,37.68):seated;
    float u=time+(opponent?3.1:0.);
    bool rightHand=kind==33||kind==39;
    float beat=sin(u*5.6+(rightHand?0.:2.12));
    if(kind==32 || kind==35){
      float glance=.165*sin(u*1.13)+.081*sin(u*.5);
      if(activity==7)glance+=.33*cos(time*.91);
      if(kind==35)p.y=mix(p.y,seat.y,.92*smoothstep(.987,1.,cos(u*1.653)));
      p.xz=seat.xz+mat2(cos(glance),sin(glance),-sin(glance),cos(glance))*(p.xz-seat.xz);
      p.y+=.051*sin(u*1.65)+.043*sin(u*3.46)*float(activity==1);
    }else if(kind==33||kind==34){
      if(activity==0){
        float reach=.5+.5*sin(u*1.75);
        p.y+=.56*sin(reach*3.14159);
        p.x+=.35*reach;
        p.z+=rightHand?.97*reach:.18*reach;
      }else if(activity==1){
        p.y+=.17*beat+.049;
        p.x+=.175*sin(u*2.4);
      }else if(activity==6){
        float play=smoothstep(-.12,.84,sin(u))*float(rightHand);
        p.y+=.37*sin(play*3.14);
        p.z+=(opponent?-1.:1.)*play*1.69;
      }else if(activity==7){
        p.x+=.183*sin(u*3.5);
        p.z+=.148*cos(u*5.);
      }else{
        p.y+=.11*sin(u*(activity==5?4.3:8.4)+float(kind)*2.76);
        p.x+=.125*sin(u*1.9);
      }
    }else if(kind==39||kind==40){
      p.y-=.183*smoothstep(.57,.91,-beat);
    }else if(kind==41){
      float a=fract(time*.427);
      vec2 q=mix(vec2(-.85,-1.15),vec2(.95,-.58),1.-abs(a*2.-1.));
      q.y+=.45*(1.-abs(fract(a*3.)*2.-1.));
      p.xz+=4.*mat2(.9759,-.2182,.2182,.9759)*q;
    }
  }
  if(kind==19)p.y+=.32*sin(time*1.6)+.36*sin(time*1.25+p.x*1.24+p.z);
  if(kind==26){
    p.y+=.61*sin(time*.49+point.x*.33);
    p.x+=.6*cos(time*.62+point.z*.12);
  }
  if(surface>=1000.){
    int j=int(surface)-1000;
    vec4 q=vec4(point,1.);
    p=vec3(dot(texelFetch(poses,ivec2(0,j),0),q),
           dot(texelFetch(poses,ivec2(1,j),0),q),
           dot(texelFetch(poses,ivec2(2,j),0),q));
    houseId=int(texelFetch(poses,ivec2(3,j),0).x);
    kind=48;
  }
  vec3 v=p-origin;
  gl_Position=vec4(vec2(dot(rightAxis,v),dot(upAxis,v))*lens.xy+lens.zw,dot(depthAxis,v)/135.,1.);
}`
// Track the sun with the same shear used when sampling the depth map.
const shadowVertex=`#version 300 es
layout(location=0) in vec3 point;
layout(location=2) in float surface;
uniform vec2 shear;
void main(){
  gl_Position=vec4((point.xz-vec2(0.,27.)+shear*point.y)/68.,-point.y/65.,1.);
  if(surface>=1000. || int(surface)%100>=8)gl_Position=vec4(2.,2.,2.,1.);
}`
const frag = `#version 300 es
precision highp float;
in vec3 p,col;
uniform highp sampler2D shadows;
flat in int kind,houseId;
uniform float street;
uniform vec4 light,weather;
uniform vec2 shear;
uniform vec3 depthAxis;
uniform bool mirror;
uniform float cut;
uniform sampler2D grain;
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
  if(kind==31 && p.y<cut)discard;
  if(mirror && (p.y<.17 || kind==7 || kind==8 || kind==36))discard;
  vec3 c=col;
  float x=abs(p.x), z=p.z;
  float day=light.x, night=light.y, dusk=light.z, lamps=light.w;
  float clouds=weather.x, wet=weather.y;
  vec3 normal=normalize(cross(dFdy(p),dFdx(p)))*(mirror?-1.:1.);
  vec2 uv=abs(normal.y)>.68?p.xz:vec2(abs(normal.x)>.68?p.z:p.x,p.y);
  vec4 texel=texture(grain,uv*.17);
  float reflection=0.;
  float spec=0.;
  if(kind==4){
    vec2 grid=vec2(p.x*.57,z*.81);
    grid.x+=mod(floor(grid.y),2.)*.5;
    float brick=hash(floor(grid));
    vec2 f=abs(fract(grid)-.5);
    float edge=step(.425,max(f.x,f.y));
    float high=step(.39,f.y)*step(.5,fract(grid.y));
    float shade=.86+.18*brick-.13*edge+.16*high;
    c=mix(vec3(165,114,108),vec3(155,162,210),float(season==3))*shade;
    c*=.81+.34*texel.r;
    reflection=wet*(.13+.61*smoothstep(.34,.62,texel.b))*(1.-edge*.45);
    spec=.72*wet;
    if(wet>.04){
      // Expanding raindrop rings are locked to the road, including while panning.
      vec2 cell=p.xz*1.13;
      float tick=time*1.94+hash(floor(cell));
      vec2 center=.28+.44*vec2(hash(floor(cell)+floor(tick)),hash(floor(cell)-floor(tick)));
      float age=fract(tick);
      float ring=abs(length(fract(cell)-center)-age*.31);
      float drop=(1.-smoothstep(.009,.051,ring))*(1.-age);
      c+=vec3(145.,174.,203.)*drop*reflection;
      reflection*=1.-drop*.82;
    }
    c+=vec3(135,60,8)*lamps*exp(-abs(x-4.58)*.84-abs(mod(z,.7e1)-3.5)*.49);
    c+=vec3(46,125,155)*exp(-abs(length(vec2(x,z-13.))-3.)*1.46);
  }else if(kind==2){
    c*=1.08+.08*sin(floor(p.x)*3.+time*2.);
    if(!inside && col.r>col.b && col.r>160.){
      float on=smoothstep(.06,.9,lamps+.3*(hash(floor(p.xy*.37))-.5));
      c=mix(vec3(67.,102.,154.)+vec3(54.,59.,66.)*texel.b,c,on);
      spec=.84*(1.-on);
    }
  }else if(kind==42){
    // Twilight seen through the great hall arch. Anchor the pixels to the
    // glass so the reveal, passers-by and rooftops all occlude them in 3D.
    vec2 grid=floor(p.xy*18.), pane=grid/18.;
    float haze=textureLod(grain,pane*vec2(.14,.28)-vec2(.012*time,0.),0.).b;
    float height=pane.y+.63*(haze-.5);
    c=mix(c,vec3(34,31,86),smoothstep(5.,11.,height));
    c+=vec3(29,52,43)*day;
    c=mix(c,vec3(230,131,143),1.-smoothstep(3.6,6.7,height));
    c=mix(c,vec3(255,210,123),1.-smoothstep(3.35,4.25,height));
    vec2 cell=floor(grid/11.);
    float seed=hash(cell);
    vec2 star=2.+floor(7.*vec2(hash(cell+7.),hash(cell+12.)));
    vec2 d=abs(mod(grid,11.)-star);
    if(seed>.52 && d.x+d.y<(seed>.9?1.5:.5))
      c+=vec3(224,184,109)*(.61+.39*sin(1.6*time+seed*53.));
  }else if(kind==36 || kind==37 || kind==38){
    // Frost patterns are fixed to the crystal faces, even during rainfall.
    float vein=abs(fract(uv.x*1.76+uv.y*.34+texel.b*.8)-.5);
    float facets=floor(5.*texel.b)/5.;
    c*=.72+.29*facets;
    if(kind!=38)c+=vec3(51,54,60)*(.26+smoothstep(.467,.5,vein));
    if(kind==36 && normal.y>.9 && p.y<.5)reflection=.23;
    spec=kind==38?.1:1.24;
  }else if(kind==7 || kind==8){
    float down=kind==8?p.y+time*8.:p.z+time*2.;
    float t=hash(vec2(floor(p.x*3.),floor(down*.55)));
    c+=vec3(50,65,57)*step(.7,t);
    if(kind==7 && normal.y>.7 && p.y<.5)reflection=.52;
    spec=.48;
    if(kind==8){
      float drop=smoothstep(1.,23.,-p.y);
      if(hash(floor(gl_FragCoord.xy))<drop)discard;
      c=mix(c,vec3(87,76,151),drop);
    }
  }else if(kind==9 || kind==19 || kind==26){
    c*=1.35+.3*sin(time*2.);
  }else if(kind==28){
    c=mix(vec3(42,43,123),c,day)+vec3(145,60,29)*dusk;
    vec2 pane=vec2(p.z*2.,p.y*.37);
    float drip=fract(pane.y+time*.41+hash(vec2(floor(pane.x),2.)));
    float trail=step(abs(fract(pane.x)-.5),.064)*(1.-smoothstep(.006,.49,drip));
    c=mix(c,vec3(101.,137.,181.),weather.x*.52)+vec3(86.,98.,128.)*trail*wet;
  }else if(kind==29){
    if(lamps<.3)discard;
    c*=lamps;
  }else if(kind<28){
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
    if(kind==3){
      vec2 course=vec2(uv.x*1.72,p.y*1.82);
      course.x+=.5*mod(floor(course.y),2.);
      float join=step(fract(course.x),.068)+step(fract(course.y),.08);
      c*=.87+.28*texel.r-.14*join;
      spec=.17+.67*wet;
    }else if(kind==1)c*=.83+.33*texel.r;
    else if(kind==6 || (kind==0 && col.r>col.g*1.18)){
      c*=.77+.45*texel.g;
      spec=.08+.21*wet;
    }
    if(kind==0 && col.r>170. && col.g>112. && col.b<120.)spec=.35;
    if(p.y>=-.06){
      c*=.85+.22*smoothstep(0.,8.,p.y);
      c+=vec3(36,14,5)*lamps*exp(-.93*abs(p.y-1.6));
      c+=vec3(34,12,4)*lamps*exp(-abs(p.y-5.3))*(1.-smoothstep(8.,11.,x));
    }else c*=.84;
  }
  if(kind==27){
    float band=fract((p.z-26.)*.8);
    c=vec3(155.,112.,149.)+floor(p.y*1.6)*6.;
    if(x<2.1)c=vec3(152.,52.,86.)+floor(p.y*2.)*5.;
    if(abs(x-2.)<.12)c=vec3(242.,167.,75.);
    c*=band<.33?.78:1.;
  }
  vec3 sun=normalize(vec3(-shear.x,1.,-shear.y));
  float shade=0.;
  bool luminous=kind==2 || kind==42;
  if(!luminous && kind!=7 && kind!=8 && kind!=9 && kind!=26 && kind!=28 && kind!=29 && kind!=31){
    vec2 suv=(p.xz-vec2(0.,27.)+shear*p.y)/136.+.5;
    float incidence=abs(dot(normal,sun));
    float bias=min(.97,.087/max(incidence,.01));
    for(int s=0;s<4;s++){
      vec2 offset=(vec2(s&1,s>>1)-.5)/vec2(textureSize(shadows,0));
      float ceiling=(.5-texture(shadows,suv+offset).r)*130.;
      shade+=.25*step(p.y+bias,ceiling);
    }
    c*=mix(vec3(1.),vec3(.65,.71,.875),shade*(inside?1.:(1.-clouds*.65)));
    if(!inside && p.y<.3 && p.y>-.1 && kind<8){
      vec2 cell=vec2(abs(p.x)-4.7,mod(p.z+3.5,7.)-3.5);
      c+=vec3(96,49,12)*lamps*exp(-length(cell)*.97);
    }
  }
  if(!inside && kind!=31){
    if(!luminous && kind!=26 && kind!=9 && kind!=19){
      vec3 ambient=day*vec3(1.05,1.08,1.08)+dusk*vec3(1.,.945,1.03)+night*vec3(.45,.525,.83);
      float incidence=max(dot(normal,sun),0.);
      c*=ambient*(1.-clouds*.17);
      c+=incidence*(1.-shade)*(1.-clouds)*(.13*day*c+vec3(35.,12.,.5)*dusk+night*vec3(10.,16.,31.));
      c+=vec3(3.,4.,11.)*night;
      if(p.y<1.8 && p.y>-.2 && x<8.){
        vec2 post=vec2(x-4.7,mod(z+.03,7.)-3.5);
        c+=lamps*vec3(160.,73.,15.)*exp(-length(post)*.8);
      }
    }
    if(kind==36||kind==37)c+=vec3(15,32,49)*(.42+night*.45);
    if(weather.w>.01 && kind<8 && kind!=2 && p.y>-.1)
      c=mix(c,vec3(202,216,248)*(.54+day*.45+dusk*.35),weather.w*smoothstep(.62,1.,normal.y+.24*(texel.b-.5))*.84);
  }
  if(spec>0.){
    vec3 n=normalize(normal+vec3(texel.r-.5,0.,texel.g-.5)*.11);
    float h=max(0.,dot(n,normalize(sun-depthAxis)));
    float shine=pow(h,48.)*(1.-shade)*(.95-.62*clouds);
    float fresnel=pow(1.-clamp(-dot(n,depthAxis),0.,1.),4.);
    c+=spec*(vec3(143,137,121)*shine+vec3(81,114,195)*fresnel);
  }
  if(inside){
    vec3 room=vec3(p.x,p.y,p.z-13.)*.25;
    float lantern=length(room-vec3(-2.98,4.35,2.28));
    float glow=length(room-vec3(-3.62,2.1,3.66));
    if(kind!=2 && kind!=28 && kind!=29){
      c*=1.-.16*night;
      c+=vec3(60,79,107)*day*exp(-length(room-vec3(-4.3,3.8,3.5))*.35);
      c+=vec3(93,56,11)*(exp(-lantern*.64)+exp(-glow*.92));
      c+=vec3(31,49,78)*exp(-length(room-vec3(-4.4,2.84,3.5))*.51);
    }
  }
  if(street>0.){
    float side=smoothstep(14.,21.,abs(p.x))+smoothstep(32.,39.,p.z)+smoothstep(2.,9.,-p.z);
    if(houseId==0)c=mix(c,vec3(25,21,55),street*min(.66,side*.6));
    if(houseId>0 && houseId<16 && houseId==selected)c=c*1.17+vec3(46,27,6);
  }
  if(kind==48 && col.r>210. && col.g>195. && col.b<160.)c=mix(c,col,lamps*.89);
  pick=vec4(float(houseId)/255.,reflection,float(kind==7),1.);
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
uniform sampler2D building,sky,materials,reflectionMap,clouds;
uniform vec4 light,weather;
uniform float hour,time;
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
  float day=light.x, night=light.y, dusk=light.z;
  float lum=dot(air,vec3(.39,.5,.11));
  // Preserve the pixel edges of the original clouds and distant ridges.
  vec3 clear=mix(vec3(.12,.48,.87),vec3(.77,.94,1.),smoothstep(.0,.48,st.y));
  float cloud=smoothstep(.04,.31,lum-(st.y*1.23+.065));
  clear=mix(clear,vec3(1.,.992,.921),cloud*.88*smoothstep(.15,.39,st.y));
  vec3 peaks=vec3(.03,.065,.21)+lum*vec3(.84,1.24,1.38);
  clear=mix(clear,peaks,smoothstep(.25,.65,st.y+max(0.,st.y*1.38-lum)*.58));
  vec3 dark=air*vec3(.26,.41,.69)+vec3(.006,.025,.112);
  dark+=smoothstep(.63,.98,lum)*(1.-smoothstep(.2,.35,st.y))*vec3(.84,.79,.53);
  air+=vec3(.25,.128,-.04)*step(hour,12.)*smoothstep(.02,.35,st.y);
  air=day*clear+night*dark+dusk*air;
  if(season==0)air=air*vec3(1.16,.93,1.08)+vec3(.055,.014,.028);
  if(season==1)air=air*vec3(.57,1.06,1.25)+vec3(.0,.078,.068);
  if(season==3)air=air*vec3(.68,1.04,1.23)+vec3(.03,.065,.14);
  float a=(hour-6.)*.26179939;
  float sx=min(1.,size.x/size.y*.65);
  vec2 sun=vec2(sx*(-.52*cos(a)+.311*sin(a)),-.185-.146*sin(a));
  vec2 moon=vec2(sx*(.32*cos(a)+.25*sin(a)),-.25+.109*sin(a));
  vec2 pt=floor((q+shift)*480.)/480.;
  float sr=length(pt-sun);
  vec2 m=pt-moon;
  float r=length(m);
  float daylight=smoothstep(-.115,.035,sin(a));
  float lunar=1.-smoothstep(-.13,-.01,sin(a));
  air+=vec3(.94,.54,.196)*exp(-sr*8.)*daylight;
  if(sr<.059)air=mix(air,vec3(1.,.99,.77),daylight);
  air+=vec3(.55,.38,.16)*floor(15.*exp(-r*17.))/15.*lunar;
  if(r<.067 && length(m-vec2(.025,-.017))>.054)air=mix(air,vec3(1.,.945,.707),lunar);
  if(r<.058 && length(m-vec2(.025,-.017))>.058)air=mix(air,vec3(1.,1.,.835),lunar);
  vec3 mist=vec3(.68,.76,.88)*day+vec3(.61,.49,.69)*dusk+vec3(.18,.22,.46)*night;
  air=mix(air,mist*(.48+lum*.76),weather.x*.8);
  if(weather.x>.01 && st.y<.49){
    vec2 drift=(floor(st*vec2(960.,540.))/vec2(960.,540.))*vec2(1.71,2.63);
    float mass=texture(clouds,drift-vec2(.007*time,0.)).b;
    mass+=.25*texture(clouds,drift*2.8-vec2(.014*time,0.)).b;
    float bank=floor(smoothstep(.31,.89,mass)*6.)/6.;
    float cover=weather.x*(1.-smoothstep(.18,.47,st.y));
    air=mix(air,mist*(1.11-.64*bank),cover*bank);
  }
  air=mix(air,mist,weather.z*.65);
  air=floor(air*31.+.5)/31.;
  if(roomBackground)air=air*.31+vec3(.039,.024,.094);
  vec3 c=b.rgb;
  vec3 info=texture(materials,uv).rgb;
  if(info.g>.02 && !roomBackground){
    float ripple=sin(uv.y*size.y*.47+time*2.7+sin(uv.x*size.x*.16));
    vec2 wobble=vec2(.5*ripple,1.6*ripple+sin(uv.x*size.x*.27+time))/size;
    vec4 reflected=texture(reflectionMap,uv+wobble*(season==3?0.:.32+.81*info.b));
    vec3 shine=reflected.a>.1?reflected.rgb:air;
    c=mix(c,shine,info.g*.72);
    c+=vec3(.18,.23,.27)*step(.94,ripple)*info.b;
  }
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
  c+=halo*vec3(1.,.56,.31)*(roomBackground?.34:.24+.8*light.w);
  if(!roomBackground && b.a>.1)c=mix(c,mist,weather.z*smoothstep(.31,.71,b.a)*.87);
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
  const smoke=plumes(gl,program)
  const reflection=gl.createFramebuffer(),mirrorDepth=gl.createRenderbuffer()
  const light=gl.createFramebuffer()
  const frame=gl.createFramebuffer(),depth=gl.createRenderbuffer()
  function texture(slot){
    gl.activeTexture(gl.TEXTURE0+slot)
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
    for(const p of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST)
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
  }
  texture(0);texture(1);texture(2)
  const limit=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),...gl.getParameter(gl.MAX_VIEWPORT_DIMS))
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
  texture(4)
  const mirrorImage=gl.getParameter(gl.TEXTURE_BINDING_2D)
  texture(5)
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  let count,season,inside,mw,mh,shadowKey,lid,raised=false,mirrorView,mirrorTime
  texture(6)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,4,1,0,gl.RGBA,gl.FLOAT,null)
  let shadowSize,actors,activity,anchor
  function resize(w,h,ultra=false){
    const resolution=Math.min(limit,ultra?4096:2048)
    if(resolution!==shadowSize){
      shadowSize=resolution
      shadowKey=null
      gl.activeTexture(gl.TEXTURE2)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,shadowSize,shadowSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
      gl.activeTexture(gl.TEXTURE5)
      const n=ultra?512:256
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,materialTile(n))
      gl.generateMipmap(gl.TEXTURE_2D)
    }
    mirrorView=null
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
    mw=Math.ceil(w/2);mh=Math.ceil(h/2)
    gl.activeTexture(gl.TEXTURE4)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,mw,mh,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.bindFramebuffer(gl.FRAMEBUFFER,reflection)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,mirrorImage,0)
    gl.bindRenderbuffer(gl.RENDERBUFFER,mirrorDepth)
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,mw,mh)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,mirrorDepth)
  }
  function load(index,image,room=null){
    inside=!!room
    activity=roles.indexOf(room)
    const [x,z,,seat]=seats[room]||[0,0,0,0]
    anchor=[4*x,4*((seat||1.02)+1.112),4*z+13]
    season=index
    const {mesh,homes,smoke:points,lid:hatch,actors:cast}=city(season,room)
    actors=cast
    if(actors){
      gl.activeTexture(gl.TEXTURE6)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,4,actors.data.length/16,0,gl.RGBA,gl.FLOAT,null)
    }
    lid=hatch;raised=false
    smoke.load(points)
    shadowKey=null;mirrorView=null
    count=mesh.length/7
    gl.bufferData(gl.ARRAY_BUFFER,mesh.byteLength+(inside?0:640000*4),gl.DYNAMIC_DRAW)
    gl.bufferSubData(gl.ARRAY_BUFFER,0,mesh)
    gl.activeTexture(gl.TEXTURE1)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
    return homes
  }
  function shadows(shear){
    if(shadowKey && shadowKey[0]===shear[0] && shadowKey[1]===shear[1])return
    shadowKey=shear
    gl.useProgram(shade)
    gl.uniform2fv(gl.getUniformLocation(shade,'shear'),shear)
    gl.bindFramebuffer(gl.FRAMEBUFFER,light)
    gl.viewport(0,0,shadowSize,shadowSize)
    gl.enable(gl.DEPTH_TEST)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES,0,count)
    gl.viewport(0,0,canvas.width,canvas.height)
  }

  function draw(view,time,street,selected,sky,weather,show){
    if(show||raised){
      const roof=show?.roof||lid.rest
      if(roof!==lid.rest||raised){
        gl.bufferSubData(gl.ARRAY_BUFFER,lid.start*4,roof)
        shadowKey=null
      }
      raised=roof!==lid.rest
      if(show?.ride)gl.bufferSubData(gl.ARRAY_BUFFER,count*28,show.ride)
    }
    const {w,h,right,up,depth,target,unit,cx,cy}=view
    const {day,night,dusk,lamps,hour}=sky
    const shear=inside?[.55,.38]:sky.shadow
    const at=(pass,name)=>gl.getUniformLocation(pass,name)
    const flip=v=>[v[0],-v[1],v[2]]
    function uniforms(pass,mirror=false){
      gl.uniform1i(at(pass,'season'),season)
      gl.uniform1f(at(pass,'time'),time)
      gl.uniform1f(at(pass,'hour'),hour)
      gl.uniform4f(at(pass,'light'),day,night,dusk,lamps)
      gl.uniform4fv(at(pass,'weather'),weather)
      if(pass===screen)return
      gl.uniform4f(at(pass,'lens'),unit*2/w,unit*2/h,cx*2/w-1,1-cy*2/h)
      for(const [name,v] of [['rightAxis',right],['upAxis',up],['depthAxis',depth],['origin',target]])
        gl.uniform3fv(at(pass,name),mirror?flip(v):v)
    }
    shadows(shear)
    gl.useProgram(main)
    if(actors){
      const rows=actors.update(time,sky,weather,view)
      gl.activeTexture(gl.TEXTURE6)
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,4,rows.length/16,gl.RGBA,gl.FLOAT,rows)
    }
    gl.uniform1i(at(main,'poses'),6)
    gl.uniform1i(at(main,'activity'),activity)
    gl.uniform3fv(at(main,'seated'),anchor)
    gl.uniform2fv(at(main,'shear'),shear)
    gl.uniform1f(at(main,'cut'),show?.cut??-100)
    gl.uniform1i(at(main,'grain'),5)
    gl.uniform1i(gl.getUniformLocation(main,"inside"),inside)
    gl.uniform1i(gl.getUniformLocation(main,"selected"),selected)
    gl.uniform1f(gl.getUniformLocation(main,"street"),street)
    gl.uniform1i(gl.getUniformLocation(main,'shadows'),2)
    gl.enable(gl.DEPTH_TEST)
    function geometry(buffer,width,height,mirror){
      gl.bindFramebuffer(gl.FRAMEBUFFER,buffer)
      gl.viewport(0,0,width,height)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform1i(at(main,'mirror'),mirror)
      uniforms(main,mirror)
      gl.drawArrays(gl.TRIANGLES,0,count+(show?.ride?.length||0)/7)
    }
    // Keep reflections registered with the camera. When it is stationary,
    // only refresh moving figures and the sky at a fraction of the frame rate.
    if(!inside && !show && (mirrorView!==view || time-mirrorTime>.125)){
      geometry(reflection,mw,mh,true)
      mirrorView=view;mirrorTime=time
    }
    geometry(frame,w,h,false)
    gl.disable(gl.DEPTH_TEST)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.useProgram(screen)
    uniforms(screen)
    gl.uniform1i(at(screen,'materials'),3)
    gl.uniform1i(at(screen,'clouds'),5)
    gl.uniform1i(at(screen,'reflectionMap'),4)
    gl.uniform1i(gl.getUniformLocation(screen,"roomBackground"),inside)
    gl.uniform1i(gl.getUniformLocation(screen,'season'),season)
    gl.uniform1i(gl.getUniformLocation(screen,'building'),0)
    gl.uniform1i(gl.getUniformLocation(screen,'sky'),1)
    gl.uniform2f(gl.getUniformLocation(screen,'size'),w,h)
    gl.uniform2f(gl.getUniformLocation(screen,'shift'),right[2]*.03,up[1]*.03-.02)
    gl.drawArrays(gl.TRIANGLES,0,3)
    smoke.draw(uniforms)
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
  return {limit,resize,load,draw,pivot,hit,greet:(id,t)=>actors?.greet(id,t),get lid(){return lid}}
}
