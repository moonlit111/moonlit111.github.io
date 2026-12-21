// Chimney plumes are instanced camera-facing quads, in world units. The same
// wind bends every plume. Eddies move with each parcel of hot air.
const vert=`#version 300 es
uniform vec3 rightAxis,upAxis,depthAxis,origin;
uniform vec4 lens,weather;
uniform vec3 chimney[16];
uniform float time;
uniform int season;
out vec2 uv;
out vec3 parcel;
void main(){
  int n=gl_InstanceID/24;
  float seed=float(n)*7.437;
  float age=fract((float(gl_InstanceID%24)+.5)/24.+time*(.143+.022*cos(seed))+seed);
  float stamp=time-age*4.4;
  float eddy=stamp*1.83+seed;
  float wind=.88+.26*sin(stamp*.62)+.47*weather.y;
  vec3 p=chimney[n];
  p.y+=age*(8.1+sin(eddy)*.39)*(season==3?1.12:1.);
  p.x+=age*(.74*sin(eddy)+age*wind*(3.94+.76*cos(stamp)));
  p.z+=age*(.71*cos(eddy*.72)+1.2*sin(stamp*.53));
  vec3 v=p-origin;
  float radius=.37+age*(1.84+.56*sin(eddy*1.43));
  vec2 corner=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:-1.,gl_VertexID==0||gl_VertexID==1||gl_VertexID==3?-1.:1.);
  uv=corner;
  parcel=vec3(age,eddy,float(n));
  gl_Position=vec4((vec2(dot(rightAxis,v),dot(upAxis,v))+corner*radius)*lens.xy+lens.zw,dot(depthAxis,v)/135.,1.);
}`
const frag=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D building;
uniform vec2 frameScale;
uniform vec4 light;
uniform int season;
in vec2 uv;
in vec3 parcel;
out vec4 outColor;
float hash(vec2 p){
  vec3 a=fract(vec3(p.xyx)*.1031);
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
  vec2 a=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
}
void main(){
  if(dot(uv,uv)>1.)discard;
  float d=texelFetch(building,ivec2(gl_FragCoord.xy*frameScale),0).a;
  if(d>.1 && d+.002<gl_FragCoord.z)discard;
  float age=parcel.x;
  vec2 p=uv*1.87+vec2(parcel.y,parcel.z);
  float roll=noise(p+noise(p*.7+age*3.));
  float cloud=.61*roll+.26*noise(2.4*p+roll)+.13*noise(5.1*p+age);
  float r=length(uv)+.74*(cloud-.5);
  float density=(1.-smoothstep(.06,.91,r))*smoothstep(0.,.072,age)*pow(1.-age,1.42);
  float a=density*(season==3?.52:season==1?.28:.432)*(.48+cloud);
  vec3 tint=vec3(.87,.75,.84)+vec3(.035,.14,.08)*light.x-vec3(.35,.25,.13)*light.y;
  tint+=vec3(.16,.095,.03)*uv.y+.18*(cloud-.5);
  outColor=vec4(tint,a);
}`

export function plumes(gl,program){
  const pass=program(vert,frag)
  let count=0
  function load(points=[]){
    count=points.length
    if(!count)return
    gl.useProgram(pass)
    gl.uniform3fv(gl.getUniformLocation(pass,'chimney[0]'),points.flat())
  }
  function draw(uniforms){
    if(!count)return
    gl.useProgram(pass)
    uniforms(pass)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    gl.drawArraysInstanced(gl.TRIANGLES,0,6,count*24)
    gl.disable(gl.BLEND)
  }
  return {load,draw}
}
