import {actorBase} from './actors.js'

// The depth texture is sampled at the centre of the actual rendered pixel,
// even when the viewport is temporarily reduced during an orbit.
export const surfaceLight=`
uniform vec2 shear;
uniform float span,reflectionScale;
uniform bool hasMirror;
vec3 worldPosition(vec2 uv){
  ivec2 pixel=ivec2(uv*frameScale*size);
  vec2 q=(vec2(pixel)+.5)/(frameScale*size);
  return corner+across*q.x+above*q.y+along*texelFetch(sceneDepth,pixel,0).r;
}
float movingShadow(vec3 p){
  vec2 q=(p.xz-vec2(0.,27.)+shear*p.y)/span+.5;
  if(any(greaterThan(abs(q-.5),vec2(.495))))return 0.;
  // Fade the edge of a penumbra over one shadow texel.
  vec2 res=vec2(textureSize(actorShadow,0)),f=fract(q*res-.5);
  vec2 base=(floor(q*res-.5)+.5)/res;
  vec4 z=vec4(texture(actorShadow,base).r,
              texture(actorShadow,base+vec2(1.,0.)/res).r,
              texture(actorShadow,base+vec2(0.,1.)/res).r,
              texture(actorShadow,base+1./res).r);
  vec4 occ=smoothstep(vec4(.06),vec4(.19),(.5-z)*130.-p.y);
  return mix(mix(occ.x,occ.y,f.x),mix(occ.z,occ.w,f.x),f.y);
}

// Project the mullions and lozenge of the west window along the same
// direction as the caster pass. Occlusion comes from the actual furniture.
float paneMask(vec2 p,float blur){
  vec2 a=abs(p);
  float edge=min(1.295-a.x,min(p.y-1.66,5.22-p.y-1.25*a.x));
  float bars=min(min(a.x-.059,abs(a.x-.57)-.036),
                 min(abs(p.y-2.44),abs(p.y-3.37))-.05);
  float tracery=min(abs(p.y-4.82+1.23*a.x)-.048,abs(p.y-4.)+1.15*a.x-.32);
  return smoothstep(-blur,blur,min(edge,min(bars,tracery)));
}
vec3 windowLight(vec3 c,vec3 p,float visibility){
  vec3 room=(p-vec3(0.,0.,13.))*.25;
  float travel=room.x+4.34;
  if(travel<.1)return c;
  float dy=travel/shear.x;
  vec2 pane=vec2(room.z-3.5-dy*shear.y,room.y+dy);
  float direct=paneMask(pane,.018+dy*.018);
  float falloff=1.-smoothstep(5.5,10.,travel);
  float cloud=textureLod(clouds,room.xz*.084+vec2(-.015*time,.003*time),0.).b;
  float beam=visibility*falloff*(1.-weather.x*.79)*(.73+.4*cloud);
  vec3 sun=vec3(1.,.817,.467)*light.x+vec3(1.,.442,.163)*light.z+vec3(.243,.435,.832)*light.y;
  float jewel=1.-smoothstep(.12,.34,abs(pane.y-4.)+1.15*abs(pane.x));
  vec3 glass=vec3(.19,.62,1.)*jewel*(.42+.58*light.x);
  float side=smoothstep(.57,.71,abs(pane.x));
  vec3 tint=mix(vec3(1.),vec3(.45,.86,1.31),side*smoothstep(2.4,2.52,pane.y));
  // Keep light pieces legible on a board that is already in full sun.
  return c+(sun*direct*tint+glass)*beam*(.126+.21*c)*(1.-.76*c*c);
}

// Integrate lit dust along the visible segment in front of this fragment.
// The rays stop at the nearest tabletop or resident, even during an orbit.
vec3 lightShaft(vec3 p){
  if(weather.x>.96 || light.y>.95)return vec3(0.);
  vec3 point=(p-vec3(0.,0.,13.))*.25;
  if(point.x>2.9 || point.y>5.25 || point.z<.15)return vec3(0.);
  vec3 ray=-normalize(along);
  float top=min((5.22-point.y)/max(ray.y,.05),(2.9-point.x)/max(.04,ray.x));
  float reach=min(5.,max(0.,top));
  float density=0.;
  for(int i=0;i<6;i++){
    vec3 sampleAt=point+ray*(float(i)+.5)*(reach/6.);
    float rise=(sampleAt.x+4.34)/shear.x;
    vec2 hit=vec2(sampleAt.z-3.5-rise*shear.y,sampleAt.y+rise);
    float pane=paneMask(hit,.16+.04*rise);
    density+=pane*max(0.,1.-rise*.23)*smoothstep(0.,.21,rise);
  }
  vec3 hue=light.x*vec3(1.,.839,.566)+light.z*vec3(1.,.446,.208);
  return hue*(density*reach*.016)*(1.-weather.x*.92);
}

// A planar mirror at y=0 already reverses world Y. Move the lookup down
// by the projected 2*h for a lake, cobble or fountain lip at height h.
vec3 reflectedLight(vec3 c,vec3 p,vec2 screen,vec3 info){
  bool water=info.b>.8,ice=info.b>.3 && !water;
  vec2 q=p.xz;
  float a=dot(q,vec2(2.84,5.63))+time*2.37;
  float b=dot(q,vec2(-5.3,3.17))-time*1.72;
  float wind=textureLod(clouds,q*.091+vec2(.008,-.019)*time,0.).b-.5;
  vec2 waves=vec2(sin(a+4.*wind)+.43*cos(b),cos(b+5.*wind)+.62*sin(a*.57+b));
  float height=p.y;
  float ring=0.;
  if(water && p.y>.7){
    // Eight impact points below the brass fountain jets.
    vec2 d=q-vec2(0.,13.);
    float phase=mod(atan(d.y,d.x)+.392699,.785398)-.392699;
    float r=length(vec2(cos(phase),sin(phase))*length(d)-vec2(2.44,0.));
    float jet=cos(atan(d.y,d.x)-phase);
    float hit=fract((time*.94+jet*.29)*4.);
    float echo=cos(27.*r-6.283185*hit);
    ring=(1.-smoothstep(.01,.54,r))*smoothstep(-.4,.95,echo)*.76;
    ring+=(1.-smoothstep(.0,.118,r))*(1.-hit);
    waves.y+=echo*.69*(1.-smoothstep(.21,.75,r));
  }
  vec2 offset=water?waves*(.014+.009*weather.x):ice?vec2(0.):waves*.0027;
  vec2 st=screen+vec2(offset.x*size.y/size.x,offset.y-height*2.)*reflectionScale;
  vec2 border=min(st,1.-st)*size;
  float fade=smoothstep(.5,5.,min(border.x,border.y));
  // Mirror texels carry premultiplied coverage. Blend clear texels with
  // skylight instead of stretching edge texels or copying the upright sky.
  vec4 mirror=texture(reflectionMap,st)*fade;
  vec3 skyColor=light.x*vec3(.48,.78,1.)+light.z*vec3(.93,.51,.47)+light.y*vec3(.12,.17,.445);
  skyColor=mix(skyColor,vec3(.43,.5,.68)*(.45+.55*light.x),weather.x*.8);
  vec3 reflected=mirror.rgb+(1.-mirror.a)*skyColor;
  float glitter=max(0.,waves.x*.63+waves.y*.48+wind*.69);
  float fresnel=1.-abs(normalize(along).y);
  float blend=info.g*(.75+.32*fresnel);
  c=mix(c,reflected,blend);
  if(water){
    float crest=sin(21.*q.y+5.*wind+1.91*time+.57*waves.x);
    float glint=smoothstep(.71,1.,crest)*smoothstep(.79,1.41,glitter);
    c+=vec3(.233,.41,.437)*glint*(.39+.61*light.x);
    c+=vec3(.16,.27,.32)*smoothstep(1.46,1.8,glitter)*(.32+.68*light.x);
    c+=vec3(.29,.564,.628)*ring;
  }
  return c;
}
`


// One instanced quad per source. Reconstruct distance to the visible surface
// from depth instead of looping over every light at every screen pixel.
export const maxLights=96
const vertex=`#version 300 es
uniform vec4 bulbs[${maxLights}],colors[${maxLights}];
uniform vec2 screenSize,frameScale;
uniform highp sampler2D sceneDepth;
uniform float unit;
out vec2 offset;
flat out vec4 glow;
flat out vec2 sphere;
void main(){
  int i=gl_InstanceID;
  vec4 l=bulbs[i];
  vec2 q=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,
              gl_VertexID==0||gl_VertexID==1||gl_VertexID==3?-1.:1.);
  offset=q;
  sphere=l.zw;
  glow=colors[i];
  vec2 center=l.xy/screenSize;
  float front=textureLod(sceneDepth,center*frameScale,0.).r;
  if(any(lessThan(center,vec2(0.))) || any(greaterThan(center,vec2(1.))) ||
     front+.15*l.w/270.<l.z)glow.w=0.;
  gl_Position=vec4((l.xy+q*l.w*unit)/screenSize*2.-1.,0.,1.);
}`
const fragment=`#version 300 es
precision highp float;
uniform highp sampler2D sceneDepth;
uniform vec2 frameScale;
in vec2 offset;
flat in vec4 glow;
flat in vec2 sphere;
out vec4 color;
void main(){
  float radial=dot(offset,offset);
  if(radial>=1.)discard;
  float z=texelFetch(sceneDepth,ivec2(gl_FragCoord.xy*frameScale),0).r;
  float d=(z-sphere.x)*270./sphere.y;
  float falloff=max(0.,1.-radial-d*d);
  float halo=glow.w*exp2(-radial*37.)*smoothstep(-.28,-.06,d);
  // A tighter bright core and a much softer outer pool.
  float power=falloff*falloff*(.326+.217*falloff)+halo*.32;
  color=vec4(glow.rgb*power,0.);
}`

export function localLights(gl,program,at){
  const pass=program(vertex,fragment)
  const bulbs=new Float32Array(maxLights*4),colors=new Float32Array(maxLights*4)
  const {sin}=Math
  return (view,t,sky,fixtures,actors,inside,scaleX,scaleY)=>{
    const {w,h,unit,target,depth}=view
    let count=0
    function add(x,y,z,r,color,power,halo=1){
      if(power<.009 || count>=maxLights)return
      const [u,v]=view.project(x,y,z),s=r*unit
      if(u< -s || u>w+s || v< -s || v>h+s)return
      const dist=(x-target[0])*depth[0]+(y-target[1])*depth[1]+(z-target[2])*depth[2]
      const a=count++*4
      bulbs[a]=u;bulbs[a+1]=h-v;bulbs[a+2]=.5+dist/270;bulbs[a+3]=r
      colors[a]=(color>>16)*power/255
      colors[a+1]=(color>>8&255)*power/255
      colors[a+2]=(color&255)*power/255
      colors[a+3]=halo
    }
    const intensity=inside?.355+.645*sky.lamps:sky.lamps
    for(const {position:[x,y,z],radius,color,strength} of fixtures){
      const f=1+.069*sin(t*4.86+z)+.036*sin(t*10.31+x)
      add(x,y,z,radius,color,strength*intensity*f)
    }
    if(!inside){
      const {people,data}=actors
      // The lanterns hang from animated wrists. Hidden props have a zero
      // scale, which also fades their light when an umbrella goes up.
      function carried(node,y,r,color,strength){
        const i=(node-actorBase)*16
        const scale=Math.hypot(data[i],data[i+4],data[i+8])
        if(scale<.01)return
        add(data[i+3]+y*data[i+1],data[i+7]+y*data[i+5],data[i+11]+y*data[i+9],
          r,color,scale*strength)
      }
      for(const {lantern,spark} of people){
        carried(lantern,-.283,1.66,0xff9638,.693+.089*sin(6.7*t))
        carried(spark,0,2.25,0x52d5ff,.78)
      }
      const dim=.48+.47*sky.lamps
      add(0,3.65+.32*sin(t*1.6),13,4.52,0x49cffd,dim*(.77+.09*sin(t*2.)))
      add(0,1.04,13,4.32,0x2989fe,dim*.784,0)
      add(0,5.1,36.69,5.7,0xb065fc,dim*(.58+.1*sin(t*1.49)),.51)
    }
    if(!count)return
    gl.useProgram(pass)
    gl.uniform1i(at(pass,'sceneDepth'),7)
    gl.uniform2f(at(pass,'frameScale'),scaleX,scaleY)
    gl.uniform2f(at(pass,'screenSize'),w,h)
    gl.uniform1f(at(pass,'unit'),unit)
    gl.uniform4fv(at(pass,'bulbs[0]'),bulbs,0,count*4)
    gl.uniform4fv(at(pass,'colors[0]'),colors,0,count*4)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_COLOR)
    gl.drawArraysInstanced(gl.TRIANGLES,0,6,count)
    gl.disable(gl.BLEND)
  }
}

// Bake a soft contact field once per room from the low furniture in the
// modelling pass. Each footprint uses its actual orientation in the room.
// The 16 x 16 local square starts at (-6,-5) and covers every cutaway.
export function floorContacts(){
  const data=new Uint8Array(256*256)
  function mark(x,z,c,s,w,d,y){
    const blur=.17+.43*y
    const radius=.5*Math.hypot(w,d)+blur
    const startX=Math.max(0,Math.floor((x+6-radius)*16)),endX=Math.min(256,(x+6+radius)*16)
    const startZ=Math.max(0,Math.floor((z+5-radius)*16)),endZ=Math.min(256,(z+5+radius)*16)
    const value=219/(1+1.39*y)
    for(let j=startZ;j<endZ;j++)for(let i=startX;i<endX;i++){
      const a=(i+.5)/16-6-x,b=(j+.5)/16-5-z
      const u=Math.max(0,Math.abs(a*c+b*s)-w*.5)
      const v=Math.max(0,Math.abs(b*c-a*s)-d*.5)
      const fall=Math.max(0,1-(u*u+v*v)/(blur*blur))
      const k=i+j*256
      data[k]=Math.max(data[k],value*fall*fall)
    }
  }
  return {data,mark}
}
