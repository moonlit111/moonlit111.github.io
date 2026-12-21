import {windowDirection} from './clock.js'
import {surfaceLight,localLights,bloom} from './illumination.js'
import {layers,sceneryBuffers,mirrorRegions,sceneCache} from './sceneCache.js'
import {materialTile} from './textures.js'
import {plumes} from './atmosphere.js'
import {city} from './model.js'
import {actorBase} from './actors.js'
import {castleRooms,castleScale,sharesRecital,cutaway,cutDepth} from './castleMap.js'

// Both passes fetch the same pose so a moving hand casts a moving shadow.
const joints = `
uniform highp sampler2D poses;
vec3 transformJoint(int j,vec3 point){
  vec4 q=vec4(point,1.);
  return vec3(dot(texelFetch(poses,ivec2(0,j),0),q),
              dot(texelFetch(poses,ivec2(1,j),0),q),
              dot(texelFetch(poses,ivec2(2,j),0),q));
}`
const projection=`
layout(location=0) in vec3 point;
uniform vec3 rightAxis,upAxis,depthAxis,origin;
uniform vec4 lens;
invariant gl_Position;
vec4 project(vec3 p){
  vec3 v=p-origin;
  return vec4(vec2(dot(rightAxis,v),dot(upAxis,v))*lens.xy+lens.zw,dot(depthAxis,v)/135.,1.);
}`
const vert = `#version 300 es
${projection}
layout(location=1) in vec3 paint;
layout(location=2) in float surface;
uniform float time,hour;
${joints}
out vec3 p,col;
flat out int kind,houseId;
void main(){
  p=point; col=paint; kind=int(surface)%100; houseId=int(surface)/100;
#ifndef SCENERY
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
  if(kind>=43 && kind<=46){
    vec2 d=p.xz-vec2(0.,13.);
    float a=atan(d.y,d.x);
    vec2 dir=vec2(cos(floor(a/.785398+.5)*.785398),sin(floor(a/.785398+.5)*.785398));
    float t=fract(time*.94+float(kind-43)*.25+dir.x*.29);
    p.xz+=dir*1.42*t;
    p.y+=1.75*t-2.81*t*t;
    kind=2;
  }
  if(kind==19)p.y+=.32*sin(time*1.6)+.36*sin(time*1.25+p.x*1.24+p.z);
  if(kind==26){
    p.y+=.61*sin(time*.49+point.x*.33);
    p.x+=.6*cos(time*.62+point.z*.12);
  }
  if(surface>=${actorBase}.){
    int j=int(surface)-${actorBase};
    p=transformJoint(j,point);
    vec2 meta=texelFetch(poses,ivec2(3,j),0).xy;
    houseId=int(meta.x);
    kind=meta.y==0.?48:int(meta.y);
  }
#endif
  gl_Position=project(p);
}`
// Track the sun with the same shear used when sampling the depth map.
const shadowVertex=`#version 300 es
layout(location=0) in vec3 point;
layout(location=2) in float surface;
uniform vec2 shear;
uniform bool inside,castActors,hall;
out vec3 caster;
${joints}
void main(){
  vec3 p=point;
  if(surface>=${actorBase}.)p=transformJoint(int(surface)-${actorBase},point);
  else if(int(surface)%100>=8){
    gl_Position=vec4(2.,2.,2.,1.);
    return;
  }
  caster=p;
  gl_Position=vec4((p.xz-vec2(0.,hall?5.3625:27.)+shear*p.y)/(hall?58.:(inside||castActors)?44.:68.),-p.y/65.,1.);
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
#ifdef SCENERY
const bool inside=false;
#else
uniform bool inside;
#endif
uniform float cut;
uniform sampler2D grain,contact;
uniform int selected;
uniform bool castle,hall;
uniform float nearCut;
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
  if((houseId==${cutaway} && gl_FragCoord.z<nearCut) || (kind==31 && p.y<cut))discard;
  if(mirror && (p.y<.04 || kind==4 || kind==7 || kind==8 || kind==36))discard;
  vec3 c=col;
  float x=abs(p.x), z=p.z;
  float day=light.x, night=light.y, dusk=light.z, lamps=light.w;
  float clouds=weather.x, wet=weather.y;
  vec3 normal=normalize(cross(dFdy(p),dFdx(p)))*(mirror?-1.:1.);
  vec2 uv=abs(normal.y)>.68?p.xz:vec2(abs(normal.x)>.68?p.z:p.x,p.y);
  vec4 texel=texture(grain,uv*.17);
  float reflection=0.;
  float spec=0.;
#ifndef SCENERY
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
    reflection=normal.y>.95?wet*(.11+.57*smoothstep(.38,.655,texel.b))*(1.-edge*.56):0.;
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
  }else
#endif
  if(kind==36 || kind==37 || kind==38){
    // Frost patterns are fixed to the crystal faces, even during rainfall.
    float vein=abs(fract(uv.x*1.76+uv.y*.34+texel.b*.8)-.5);
    float facets=floor(5.*texel.b)/5.;
    c*=.72+.29*facets;
    if(kind!=38)c+=vec3(51,54,60)*(.26+smoothstep(.467,.5,vein));
    if(kind==36 && normal.y>.9 && p.y<.83)reflection=.31;
    spec=kind==38?.1:1.24;
#ifndef SCENERY
  }else if(kind==7 || kind==8){
    if(kind==7 && normal.y>.9 && p.y<.83){
      // Low-contrast moving light on the bed. The surface normals and
      // reflection distortion are sampled in world space in the final pass.
      float caustic=texture(grain,p.xz*.08+vec2(.014,-.023)*time).b;
      c=mix(vec3(21,83,151),vec3(44,188,203),smoothstep(.19,.81,caustic));
      reflection=.66;
      spec=.19;
    }else if(kind==7){
      c+=vec3(35.,43.,55.)*sin(8.*time+12.*length(p.xz-vec2(0.,13.)));
    }else{
      float streak=hash(floor(vec2(p.x*7.,(p.y+time*8.)*.61)));
      c+=vec3(50,65,57)*step(.76,streak);
      float drop=smoothstep(1.,23.,-p.y);
      if(hash(floor(vec2(p.x*17.,(p.y+time*8.)*13.)))<drop)discard;
      c=mix(c,vec3(87,76,151),drop);
    }
  }else if(kind==9 || kind==19 || kind==26){
    c*=1.35+.3*sin(time*2.);
  }else if(kind==28){
    c=mix(vec3(42,43,123),c,day)+vec3(145,60,29)*dusk;
    vec2 pane=vec2(p.z*2.,p.y*.37);
    float drip=fract(pane.y+time*.41+hash(vec2(floor(pane.x),2.)));
    float trail=step(abs(fract(pane.x)-.5),.064)*(1.-smoothstep(.006,.49,drip));
    vec3 glassPoint=vec3(p.x,p.y,p.z-13.)*.25;
    float rim=smoothstep(.56,.64,abs(glassPoint.z-3.5))*smoothstep(2.39,2.51,glassPoint.y);
    c=mix(c,c*vec3(.47,.81,1.4),rim*.86);
    float gleam=abs(fract((glassPoint.z-.36*glassPoint.y)*1.61)-.5);
    c+=vec3(38.,32.,41.)*step(.448,gleam);
    c=mix(c,vec3(101.,137.,181.),weather.x*.52)+vec3(86.,98.,128.)*trail*wet;
  }else if(kind==29){
    if(lamps<.3)discard;
    c*=lamps;
#endif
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
    if(kind==5){
      vec2 leaves=floor(uv*5.);
      float tuft=hash(leaves);
      float vein=step(.73,tuft)*step(.51,texel.g);
      c*=.81+.14*texel.b+.116*floor(tuft*3.)*.5;
      c+=vec3(20.,27.,9.)*vein;
    }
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
    vec2 suv=(p.xz-vec2(0.,hall?5.3625:27.)+shear*p.y)/(hall?116.:inside?88.:136.)+.5;
    float incidence=abs(dot(normal,sun));
    float bias=min(.97,(inside?.048:.087)/max(incidence,.01));
    for(int s=0;s<4;s++){
      vec2 offset=(vec2(s&1,s>>1)-.5)/vec2(textureSize(shadows,0));
      float ceiling=(.5-texture(shadows,suv+offset).r)*130.;
      shade+=.25*step(p.y+bias,ceiling);
    }
    if(hall && any(greaterThan(abs(suv-.5),vec2(.5))))shade=0.;
    c*=mix(vec3(1.),vec3(.65,.71,.875),shade*(inside?1.:(1.-clouds*.65)));

  }
  if(!inside && kind!=31){
    if(!luminous && kind!=26 && kind!=9 && kind!=19){
      vec3 ambient=day*vec3(1.05,1.08,1.08)+dusk*vec3(1.,.945,1.03)+night*vec3(.45,.525,.83);
      float incidence=max(dot(normal,sun),0.);
      c*=ambient*(1.-clouds*.17);
      c+=incidence*(1.-shade)*(1.-clouds)*(.13*day*c+vec3(35.,12.,.5)*dusk+night*vec3(10.,16.,31.));
      c+=vec3(3.,4.,11.)*night;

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
    vec3 room=p/(castle?float(${castleScale}):4.)-vec3(0.,0.,3.25);
    float lantern=length(room-vec3(-2.98,4.35,2.28));
    if(kind!=2 && kind!=28 && kind!=29){
      c*=mix(vec3(.943,.938,1.),vec3(.524,.563,.785),night);
      c*=1.-.087*clouds;
      if(hall){
        // Warm stage light and coloured reflections from the clerestory.
        float pool=length(vec2(room.x,room.z+1.8)*vec2(.93,.86));
        c+=vec3(29,17,6)*(1.-smoothstep(2.,5.8,pool))*(1.-smoothstep(4.,8.,room.y));
        if(kind==49){
          // Glancing bands of skylight on the lacquer of the open lid.
          vec3 ray=reflect(depthAxis,normal);
          float band=abs(fract((room.x+.76*room.z)*.32+ray.x*.52+ray.y*.76)-.5);
          float gloss=(1.-smoothstep(.043,.21,band))*.71+(1.-smoothstep(.015,.026,abs(band-.24)))*.35;
          c=col+vec3(24,25,38)*gloss;
        }
        float side=abs(room.x);
        float strip=abs(mod(room.z+room.x*.19+room.y*.21,8.5)-4.25);
        float glass=(1.-smoothstep(2.1,3.1,strip))*smoothstep(9.,21.,side);
        vec3 hue=mix(vec3(52,38,98),vec3(18,65,119),step(1.26,strip));
        c+=hue*glass*(.16+.38*day)*(1.-clouds*.62);
      }else{
        c+=vec3(60,79,107)*day*exp(-length(room-vec3(-4.3,3.8,3.5))*.35);
        c+=vec3(45,28,8)*exp(-lantern*.77);
        c+=vec3(31,49,78)*exp(-length(room-vec3(-4.4,2.84,3.5))*.51);
      }
      if(room.y<.102 && normal.y>.9){
        float cover=texture(contact,castle?room.xz/56.+.5:(room.xz+vec2(6.,5.))*.0625).r;
        c*=1.-cover*vec3(.48,.53,.42);
      }
      c-=max(c-vec3(178.),vec3(0.))*.60;
    }
  }
  if(street>0.){
    float side=smoothstep(14.,21.,abs(p.x))+smoothstep(32.,39.,p.z)+smoothstep(2.,9.,-p.z);
    if(houseId==0)c=mix(c,vec3(25,21,55),street*min(.66,side*.6));
  }
  int targetId=!inside && kind==42?9:houseId==${cutaway}?0:houseId;
  if(houseId>0 && (inside||houseId<16) && houseId==selected)c=c*1.17+vec3(46,27,6);
  bool lit=luminous || kind==28 || kind==29 || kind==9 || kind==19 || kind==26;
  // The blue channel distinguishes water, ice and visible emitters.
  bool emits=lit && kind!=28 && !(kind==2 && spec>.25);
  pick=vec4(float(targetId)/255.,reflection,kind==7?1.:kind==36?.5:emits?.25:0.,lit?0.:kind==49?.16:1.-.91*shade);
  outColor=vec4(floor(c/9.+.5)*9./255.,mirror?1.:gl_FragCoord.z);
}`
const quad=`#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`
const post=`#version 300 es
precision highp float;
uniform sampler2D building,sky,materials,reflectionMap,clouds,emission;
uniform highp sampler2D sceneDepth,actorShadow;
uniform vec3 corner,across,above,along;
uniform vec4 light,weather;
uniform float hour,time;
uniform vec2 size;
uniform vec2 shift;
uniform bool roomBackground,hall;
uniform int season;
in vec2 uv;
out vec4 pixel;
${surfaceLight}
void main(){
  vec4 b=texture(building,uv);
  vec2 q=vec2((uv.x-.5)*size.x/size.y,.5-uv.y);
  vec2 st=vec2(.5+q.x*.44,.5+q.y)+shift;
  vec3 air=vec3(0);
  vec3 mist=vec3(.68,.76,.88)*light.x+vec3(.61,.49,.69)*light.z+vec3(.18,.22,.46)*light.y;
  if(b.a<.1 || (!roomBackground && uv.y<.18)){
    air=texture(sky,st).rgb;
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
    // Measure from the bright crescent, keeping the eclipsed centre dark.
    float inner=length(m-vec2(.025,-.017));
    float arc=max(0.,max(r-.067,.054-inner));
    air+=vec3(.205,.155,.084)*exp(-arc*42.)*lunar;
    if(r<.067 && inner>.054)air=mix(air,vec3(1.,.945,.707),lunar);
    if(r<.058 && inner>.058)air=mix(air,vec3(1.,1.,.835),lunar);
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
  }
  vec3 c=b.rgb,shaft=vec3(0);
  if(b.a>.1){
    vec4 info=texture(materials,uv);
    vec3 p=worldPosition();
    if(roomBackground && !hall)shaft=lightShaft(p);
    if(info.a>.0){
      float occlusion=movingShadow(p);
      if(roomBackground){
        if(!hall)c=windowLight(c,p,info.a*(1.-occlusion));
      }else if(weather.x>.01 && p.y>-.16){
        float cloud=textureLod(clouds,p.xz*.018+vec2(.008,-.012)*time,0.).b;
        c*=1.-.26*weather.x*light.x*smoothstep(.25,.68,cloud)*info.a;
      }
      float darkness=occlusion*info.a*(roomBackground?1.:.96-.55*weather.x);
      c*=mix(vec3(1),vec3(.636,.69,.816),darkness);
    }
    if(hasMirror && info.g>.02)c=reflectedLight(c,p,uv,info.rgb);
  }
  // With nearest sampling these are the exact eight neighbours of the pixel.
  vec4 sides=vec4(textureOffset(building,uv,ivec2(1,0)).a,textureOffset(building,uv,ivec2(0,1)).a,
                  textureOffset(building,uv,ivec2(-1,0)).a,textureOffset(building,uv,ivec2(0,-1)).a);
  vec4 corners=vec4(textureOffset(building,uv,ivec2(1,1)).a,textureOffset(building,uv,ivec2(-1,1)).a,
                    textureOffset(building,uv,ivec2(-1,-1)).a,textureOffset(building,uv,ivec2(1,-1)).a);
  vec4 validS=step(.1,sides),validC=step(.1,corners);
  float occlusion=dot(step(.011,b.a-sides)*validS+step(.011,b.a-corners)*validC,vec4(.055));
  vec4 nearest=min(mix(vec4(2.),sides,validS),mix(vec4(2.),corners,validC));
  float front=min(min(nearest.x,nearest.y),min(nearest.z,nearest.w));
  float border=(b.a<.1?front<=1.:b.a-front>.019)?.85:0.;
  if(hall && b.a>.1)border*=.45;
  if(b.a<.1)c=air;
  else c=mix(c,vec3(.44,.29,.69),smoothstep(.54,.79,b.a)*.4);
  c=mix(c,vec3(.095,.059,.19),max(occlusion,border)*(1.-smoothstep(.8,1.,c.r)));
  if(b.a>.1){
    c=mix(vec3(dot(c,vec3(.28,.55,.17))),c,1.15);
    c=floor(c*19.+.5)/19.;
  }
  c+=shaft*(1.-c*.87);
  vec3 halo=texture(emission,uv*size/(3.*vec2(textureSize(emission,0)))).rgb;
  c+=halo*(1.-clamp(c,0.,1.))*(roomBackground?.44:.26+.39*light.w);
  if(!roomBackground && b.a>.1)c=mix(c,mist,weather.z*smoothstep(.31,.71,b.a)*.87);
  if(!roomBackground)c=mix(c,air,smoothstep(.82,1.,1.-uv.y)*.86);
  c*=1.-.59*dot(uv-.5,uv-.5);
  pixel=vec4(floor(c*31.+.5)/31.,1.);
}`

// Orthographic basis is shared with the HTML markers and spell layer.
export const reflectionScale=({unit,up,h})=>unit*up[1]/h

export function camera(w,h,a,e,unit,cx,cy,target){
  const ca=Math.cos(a),sa=Math.sin(a),ce=Math.cos(e),se=Math.sin(e)
  const right=[ca,0,-sa],up=[sa*se,ce,ca*se],depth=[sa*ce,-se,ca*ce]
  function project(x,y,z){
    x-=target[0];y-=target[1];z-=target[2]
    return [cx+unit*(ca*x-sa*z),cy-unit*(ce*y+se*(sa*x+ca*z))]
  }
  return {w,h,right,up,depth,target,unit,cx,cy,project}
}
// Orthographic zoom keeps the same point under the cursor at any depth.
// Pass both actual scales because several wheel events can precede a draw.
export function zoomFocus(view,focus,x,y,before,after){
  const dx=x*view.w-view.cx,dy=view.cy-y*view.h
  const shift=1/before-1/after
  return focus.map((p,i)=>p+shift*(dx*view.right[i]+dy*view.up[i]))
}

export function renderer(canvas){
  const gl=canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false,preserveDrawingBuffer:true})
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
  const scenery=src=>src.replace('#version 300 es','#version 300 es\n#define SCENERY')
  const opaque=program(scenery(vert),scenery(frag))
  const solid=program(`#version 300 es
    ${projection}
    void main(){gl_Position=project(point);}`,`#version 300 es
    void main(){}`)
  const shade=program(shadowVertex,`#version 300 es
    precision highp float;
    in vec3 caster;
    uniform bool inside,hall;
    void main(){
      // Backing panel behind the lancet window.
      if(inside && !hall && caster.x< -16.12 && abs(caster.z-27.)<5.4 &&
         caster.y>6.48 && caster.y<20.95)discard;
    }`)
  const locations=new Map()
  function at(pass,name){
    if(!locations.has(pass))locations.set(pass,new Map())
    const uniforms=locations.get(pass)
    if(!uniforms.has(name))uniforms.set(name,gl.getUniformLocation(pass,name))
    return uniforms.get(name)
  }
  const glow=localLights(gl,program,at)
  const halos=bloom(gl,program,quad,at)
  const smoke=plumes(gl,program)
  for(const pass of [main,opaque]){
    gl.useProgram(pass)
    gl.uniform1i(at(pass,'grain'),5)
    gl.uniform1i(at(pass,'shadows'),2)
  }
  gl.useProgram(main)
  gl.uniform1i(at(main,'poses'),6)
  gl.uniform1i(at(main,'contact'),9)
  const reflection=gl.createFramebuffer(),mirrorDepth=gl.createRenderbuffer()
  const light=gl.createFramebuffer()
  const frame=gl.createFramebuffer(),movingLight=gl.createFramebuffer()
  const cache=sceneCache(gl),mirrorCache=sceneCache(gl,false)
  const contactSize=768
  const elements=gl.createBuffer()
  let outdoor,regions,background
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
  for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR)
  texture(5)
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.REPEAT)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  let count,season,inside,hall,mw,mh,shadowKey,lid,raised=false
  texture(6)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,4,1,0,gl.RGBA,gl.FLOAT,null)
  texture(7)
  const depth=gl.getParameter(gl.TEXTURE_BINDING_2D)
  texture(8)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,contactSize,contactSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
  gl.bindFramebuffer(gl.FRAMEBUFFER,movingLight)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0)
  gl.drawBuffers([gl.NONE])
  gl.readBuffer(gl.NONE)
  texture(9)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1,1,0,gl.RED,gl.UNSIGNED_BYTE,null)
  for(const param of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,param,gl.LINEAR)
  let shadowSize,actors,fixtures,fixed,firstJoint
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
    if(canvas.width===w && canvas.height===h && mw)return
    cache.resize(w,h)
    halos.resize(w,h)
    canvas.width=w;canvas.height=h
    gl.viewport(0,0,w,h)
    gl.activeTexture(gl.TEXTURE0)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0)
    gl.activeTexture(gl.TEXTURE7)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0)
    gl.activeTexture(gl.TEXTURE3)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,ids,0)
    gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])
    mw=Math.ceil(w/2);mh=Math.ceil(h/2)
    mirrorCache.resize(mw,mh)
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
    hall=sharesRecital(room)
    gl.useProgram(main)
    gl.uniform1i(at(main,'inside'),inside)
    gl.uniform1i(at(main,'hall'),hall)
    gl.uniform1i(at(main,'castle'),Object.hasOwn(castleRooms,room))
    season=index
    const {mesh,homes,smoke:points,lid:hatch,actors:cast,lights,contacts}=city(season,room)
    actors=cast
    fixtures=lights
    if(contacts){
      gl.activeTexture(gl.TEXTURE9)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,contacts)
    }
    if(actors){
      gl.activeTexture(gl.TEXTURE6)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,4,actors.data.length/16,0,gl.RGBA,gl.FLOAT,null)
    }
    lid=hatch;raised=false
    smoke.load(points)
    shadowKey=null
    const ranges=layers(mesh)
    fixed=ranges.fixed
    firstJoint=ranges.firstJoint
    if(outdoor)gl.deleteBuffer(outdoor.elementBuffer)
    outdoor=inside?null:sceneryBuffers(gl,mesh,ranges.indices.subarray(0,fixed))
    regions=inside?null:mirrorRegions(mesh)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ranges.indices,gl.STATIC_DRAW)
    count=mesh.length/7
    gl.bufferData(gl.ARRAY_BUFFER,mesh.byteLength+(inside?0:640000*4),gl.DYNAMIC_DRAW)
    gl.bufferSubData(gl.ARRAY_BUFFER,0,mesh)
    if(image!==background){
      gl.activeTexture(gl.TEXTURE1)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
      background=image
    }
    return homes
  }
  function shadows(shear){
    const refresh=!shadowKey || shadowKey[0]!==shear[0] || shadowKey[1]!==shear[1]
    if(refresh){
      cache.invalidate()
      mirrorCache.invalidate()
      shadowKey=shear
    }
    gl.useProgram(shade)
    gl.uniform1i(at(shade,'poses'),6)
    gl.uniform1i(at(shade,'inside'),inside)
    gl.uniform1i(at(shade,'hall'),hall)
    gl.uniform2fv(at(shade,'shear'),shear)
    gl.enable(gl.DEPTH_TEST)
    if(refresh){
      gl.uniform1i(at(shade,'castActors'),false)
      gl.bindFramebuffer(gl.FRAMEBUFFER,light)
      gl.viewport(0,0,shadowSize,shadowSize)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.drawElements(gl.TRIANGLES,firstJoint,gl.UNSIGNED_INT,0)
    }
    {
      gl.uniform1i(at(shade,'castActors'),true)
      gl.bindFramebuffer(gl.FRAMEBUFFER,movingLight)
      gl.viewport(0,0,contactSize,contactSize)
      gl.clear(gl.DEPTH_BUFFER_BIT)
      gl.drawElements(gl.TRIANGLES,count-firstJoint,gl.UNSIGNED_INT,firstJoint*4)
    }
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
    const shear=hall?[sky.shadow[0]*.46,sky.shadow[1]*.52]:inside?windowDirection(sky.shadow):sky.shadow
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
    if(actors){
      const rows=actors.update(time,sky,weather,view)
      gl.activeTexture(gl.TEXTURE6)
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,4,rows.length/16,gl.RGBA,gl.FLOAT,rows)
    }
    shadows(shear)
    function surfaces(pass,mirror){
      gl.useProgram(pass)
      uniforms(pass,mirror)
      gl.uniform1i(at(pass,'mirror'),mirror)
      gl.uniform2fv(at(pass,'shear'),shear)
      gl.uniform1f(at(pass,'cut'),show?.cut??-100)
      gl.uniform1f(at(pass,'nearCut'),hall?.5-cutDepth(view)/270:0)
      gl.uniform1i(at(pass,'selected'),selected)
      gl.uniform1f(at(pass,'street'),street)
    }
    const wet=weather[1]>0
    const hasMirror=!inside && !show
    const rects=hasMirror?regions(view,wet):[]
    const key=[selected,street,Number(wet),day,night,dusk,lamps,...weather]
    function geometry(buffer,width,height,mirror){
      gl.bindFramebuffer(gl.FRAMEBUFFER,buffer)
      gl.viewport(0,0,width,height)
      const layer=mirror?mirrorCache:cache
      function drawScenery(){
        if(mirror)gl.clearDepth(0)
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
        if(mirror){
          // Depth zero rejects every mirror fragment except in the projected
          // regions. The same depth mask also applies to animated reflections.
          gl.clearDepth(1)
          gl.enable(gl.SCISSOR_TEST)
          for(const rect of rects){
            gl.scissor(...rect)
            gl.clear(gl.DEPTH_BUFFER_BIT)
          }
          gl.disable(gl.SCISSOR_TEST)
          surfaces(opaque,true)
          outdoor.reflect(unit*.5)
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements)
        }else{
          if(!inside){
            // Bias only the preliminary depth. The complete colour pass
            // still draws every visible triangle in the original layer order.
            gl.useProgram(solid)
            uniforms(solid)
            gl.drawBuffers([gl.NONE])
            gl.enable(gl.POLYGON_OFFSET_FILL)
            gl.polygonOffset(0,2)
            outdoor.prepass()
            gl.disable(gl.POLYGON_OFFSET_FILL)
            gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])
            surfaces(opaque,false)
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements)
          }
          gl.drawElements(gl.TRIANGLES,fixed,gl.UNSIGNED_INT,0)
        }
      }
      if(inside)surfaces(main,false)
      if(show || !layer.restore(buffer,view,key,drawScenery))drawScenery()
      if(!inside)surfaces(main,mirror)
      gl.drawElements(gl.TRIANGLES,count-fixed,gl.UNSIGNED_INT,fixed*4)
      if(show?.ride)gl.drawArrays(gl.TRIANGLES,count,show.ride.length/7)
    }
    // A cached reflected colour/depth pair allows people and their
    // reflections to use the exact same pose every frame.
    if(rects.length)geometry(reflection,mw,mh,true)
    geometry(frame,w,h,false)
    gl.disable(gl.DEPTH_TEST)
    halos.draw()
    gl.viewport(0,0,w,h)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.useProgram(screen)
    uniforms(screen)
    gl.uniform1i(at(screen,'sceneDepth'),7)
    gl.uniform1i(at(screen,'emission'),10)
    gl.uniform1i(at(screen,'hasMirror'),hasMirror)
    gl.uniform1f(at(screen,'reflectionScale'),reflectionScale(view))
    gl.uniform2fv(at(screen,'shear'),shear)
    gl.uniform1f(at(screen,'span'),hall?116:88)
    gl.uniform1i(at(screen,'hall'),hall)
    gl.uniform1i(at(screen,'actorShadow'),8)
    {
      gl.uniform3fv(at(screen,'corner'),target.map((v,i)=>v-right[i]*cx/unit-up[i]*(h-cy)/unit-depth[i]*135))
      gl.uniform3fv(at(screen,'across'),right.map(v=>v*w/unit))
      gl.uniform3fv(at(screen,'above'),up.map(v=>v*h/unit))
      gl.uniform3fv(at(screen,'along'),depth.map(v=>v*270))
    }
    gl.uniform1i(at(screen,'materials'),3)
    gl.uniform1i(at(screen,'clouds'),5)
    gl.uniform1i(at(screen,'reflectionMap'),4)
    gl.uniform1i(at(screen,"roomBackground"),inside)
    gl.uniform1i(at(screen,'season'),season)
    gl.uniform1i(at(screen,'building'),0)
    gl.uniform1i(at(screen,'sky'),1)
    gl.uniform2f(at(screen,'size'),w,h)
    gl.uniform2f(at(screen,'shift'),right[2]*.03,up[1]*.03-.02)
    gl.drawArrays(gl.TRIANGLES,0,3)
    glow(view,time,sky,fixtures,actors,inside)
    smoke.draw(uniforms)
  }
  // A second framebuffer attachment tracks visible house fragments through
  // occlusion, so any visible wall or tile works from any camera angle.
  const rgba=new Uint8Array(4)
  function pixel(x,y,destination){
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,frame)
    gl.readBuffer(gl.COLOR_ATTACHMENT1)
    gl.readPixels(x,canvas.height-y-1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,destination)
    gl.readBuffer(gl.COLOR_ATTACHMENT0)
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null)
  }
  function hit(x,y){
    pixel(x,y,rgba)
    return rgba[0]
  }
  // Queue the press pixel without stalling the next drag. A click consumes
  // it on release. Hover waits for the GPU asynchronously in a separate slot.
  const pack=gl.PIXEL_PACK_BUFFER
  const press=gl.createBuffer(),hover=gl.createBuffer()
  let pending
  function capture(x,y,notify){
    const buffer=notify?hover:press
    gl.bindBuffer(pack,buffer)
    gl.bufferData(pack,4,gl.STREAM_READ)
    pixel(x,y,0)
    gl.bindBuffer(pack,null)
    function read(){
      gl.bindBuffer(pack,buffer)
      gl.getBufferSubData(pack,0,rgba)
      gl.bindBuffer(pack,null)
      return rgba[0]
    }
    if(!notify)return read
    if(pending)gl.deleteSync(pending)
    const fence=pending=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    function poll(){
      if(pending!==fence || !fence || gl.isContextLost())return
      const status=gl.clientWaitSync(fence,0,0)
      if(status===gl.TIMEOUT_EXPIRED){requestAnimationFrame(poll);return}
      gl.deleteSync(fence)
      pending=null
      if(status!==gl.WAIT_FAILED)notify(read())
    }
    requestAnimationFrame(poll)
  }
  return {limit,resize,load,draw,hit,capture,greet:(id,t)=>actors?.greet?.(id,t),get actors(){return actors},get walkers(){return actors?.walkers},get lid(){return lid}}
}
