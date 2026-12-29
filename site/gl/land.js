import { shared } from './light.js';
import { coastal, transport } from './marine.js';
import { mineral } from './bed.js';
import { header } from './screen.js';
import { chart, poolGrid, poolSlopes } from './surface.js';
import { canopy, movement } from './canopy.js';

export const landVertex = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 size,center,station;
uniform float facing;
uniform vec3 sun;
uniform vec4 shadowFrame, groundFrame;
uniform float eye;
uniform sampler2D finishes;
uniform bool mesh,fromAbove;
layout(location=0) in vec3 position;
layout(location=1) in vec3 member;
out vec3 p,normal;
out vec4 material;
` + chart + movement + `
void main(){
  if(mesh) {
    p=displaced(position,member);
    normal=vec3(0,1,0);
    material=texture(finishes,vec2((member.x+4.)/16.,.5));
  } else {
    int i=gl_VertexID%513, j=gl_VertexID/513;
    vec4 r=texelFetch(relief,ivec2(i,j),0);
    vec2 row=section(float(j));
    p=vec3((float(i)-256.)*row.y/256.,r.r,row.x);
    normal=vec3(r.g,1.,r.b);
    material=texelFetch(matter,ivec2(i,j),0);
  }
#ifdef CAST
  float h=p.y-shadowFrame.w;
  vec2 projected=p.xz-h*sun.xz/max(.05,sun.y);
  gl_Position=vec4((projected-shadowFrame.xy)/shadowFrame.z,-h/(6.*shadowFrame.z),1.);
  p.y=h;
#else
  if(fromAbove){
    gl_Position=vec4((p.xz-groundFrame.xy)/groundFrame.z,-(p.y-groundFrame.w)/(6.*groundFrame.z),1.);
    return;
  }
  vec2 view=(p.xz-station)*facing;
  vec2 screen=vec2(view.x,p.y-eye)/size;
  gl_Position=vec4(2.*screen+(center*2.-1.)*view.y,view.y-.24,view.y);
#endif
}`;

export const shadowFragment = `#version 300 es
precision highp float;
in vec3 p;
out vec4 frag;
void main(){frag=vec4(p.y,0.,0.,1.);}`;

const illumination = `#version 300 es
precision highp float;
precision highp sampler3D;
precision highp sampler2D;
in vec3 p,normal;
in vec4 material;
out vec4 frag;
uniform bool mesh;
uniform sampler3D detail;
uniform sampler2D sky;
uniform float eye,seaLevel;
` + shared + transport + coastal + canopy + mineral + `
vec3 facet(){
  vec3 plane=-cross(dFdx(p),dFdy(p));
  return normalize(mesh && dot(plane,plane)>1.e-18?plane:normal);
}
uniform vec2 poolShift;
uniform bool hasPool;
uniform sampler2D pool;
uniform vec4 ripples[8];
` + poolGrid + `
bool basinCell(){
  vec2 b=basin(p.xz);
  return hasPool && all(greaterThan(b,vec2(0.))) && all(lessThan(b,vec2(1.))) && waterAt(p.xz).g>.012;
}
float damp(){
  // The wash is a memory of the ground. A high surface crossing a
  // previously flooded column stays dry.
  if(basinCell())return 1.-smoothstep(.0,.05,p.y-waterAt(p.xz).r);
  float height=p.y-seaLevel;
  return max(surf(p.xz).g*(1.-smoothstep(.12,.45,height)),1.-smoothstep(-.09,.105,height));
}
float visible(vec3 point,vec3 a,float thin){
  return (1.-.72*coveredSky(point))*skyThrough(point,a,thin);
}
vec3 incident(vec3 a,float thin,vec3 ambient){
  float cosine=dot(a,sun);
  float projected=max(0.,cosine)+thin*max(0.,-cosine);
  float skyView=.5*(1.+a.y)+.5*thin*(1.-a.y);
  return ambient*skyView*visible(p,a,thin)+.31831*sunlight(p)*projected;
}
`;

// Project just the relief and solid ground triangles. Save light leaving
// the upper face and its height relative to the datum. No recursion.
export const groundFragment = illumination + `
void main(){
  vec3 a=facet(),ambient=overcast(p);
  float y=max(p.y,seaLevel);
  vec3 L;
  if(basinCell() && waterAt(p.xz).r>p.y){
` + poolSlopes + `
    vec3 n=normalize(vec3(-s.x,1.,-s.y));
    y=fluid.r;
    vec3 surface=vec3(p.x,y,p.z);
    float depth=y-p.y;
    // Equivalent upward diffuse radiance. The return to air includes
    // near-normal exit from the same bed and a hemispheric reflection.
    vec3 skyIn=overcast(surface)*visible(surface,n,0.);
    vec3 beam=sunlight(surface);
    vec3 returned=bedLight(material.rgb,a,n,skyIn,beam,depth,depth,1.);
    L=(1.-fresnel(n.y))*returned+.066*skyIn+
       fresnel(max(0.,dot(sun,n)))*beam*max(0.,dot(sun,n))*.31831;
  }else if(p.y<seaLevel){
    // Mean water level, vertical exit and the refracted solar direction.
    // This diffuse estimate omits glints, foam and wave curvature.
    vec3 surface=vec3(p.x,y,p.z);
    float inward=1./max(.65,-refract(-sun,vec3(0.,1.,0.),1./1.333).y);
    vec3 light=ambient*visible(surface,vec3(0.,1.,0.),0.)+.31831*sunlight(surface)*max(0.,sun.y);
    L=.979*shallowReturn(material.rgb,(y-p.y)*(1.+inward),light);
  }else{
    L=wetGrain(material.rgb,damp())*incident(a,0.,ambient);
  }
  frag=vec4(L,y-groundFrame.w);
}`;

// Integrate directions over the lower hemisphere. Normalisation is the
// analytic projected solid angle, including light through the back.
// A miss contributes zero, and retains its share of the denominator.
const gather = `
uniform sampler2D groundLight;
vec4 below(vec2 xz){
  vec2 st=onGround(xz);
  if(any(greaterThan(abs(st-.5),vec2(.5))))return vec4(0.,0.,0.,-600.);
  return texture(groundLight,st);
}
vec3 lowerLight(vec3 origin,vec3 a,float thin){
  float view=.5*(1.-a.y)+.5*thin*(1.+a.y);
  if(view<.0001)return vec3(0.);
  float y=origin.y-groundFrame.w;
  float bed=below(origin.xz).a;
  // Intersect a local tangent plane. Use the datum only for an initial
  // estimate where the survey has a hole, then correct the landing once.
  float fall=y-(bed< -100.?0.:bed);
  if(fall<=0.)return vec3(0.);
  vec3 sum=vec3(0.);
  float total=0.;
  const int count=12;
  for(int i=0;i<count;i++){
    float m=(float(i)+.5)/float(count);
    float t=2.399963*float(i);
    vec3 ray=vec3(sqrt(1.-m*m)*vec2(cos(t),sin(t)),-m).xzy;
    float c=dot(a,ray);
    float weight=max(0.,c)+thin*max(0.,-c);
    total+=weight;
    if(weight<=0.)continue;
    vec2 slope=ray.xz/m;
    vec4 first=below(origin.xz+slope*fall);
    if(first.a< -100.||first.a>=y)continue;
    vec2 pos=origin.xz+slope*(y-first.a);
    vec4 hit=below(pos);
    if(hit.a< -100.||hit.a>=y)continue;
    float mid=below(mix(origin.xz,pos,.5)).a;
    if(mid>.5*(y+hit.a))continue;
    vec3 q=vec3(pos.x,hit.a+groundFrame.w,pos.y);
    sum+=weight*plantTransmission(origin,q)*hit.rgb;
  }
  return sum*(view/max(.0001,total));
}`;

export const landFragment = illumination + gather + `
uniform vec2 station;
void main(){
  vec3 a=facet();
  if(eye<0. && p.y<=seaLevel)discard;
  vec3 ambient=overcast(p);
  float wet=damp();
  vec3 light=incident(a,material.a,ambient)+lowerLight(p,a,material.a);
  vec3 L=wetGrain(material.rgb,wet)*light;
  L+=wet*ambient*.054*pow(max(0.,a.y),6.);
  frag=vec4(L,(p.z-station.y)*facing);
}`;

// Integrate the actual upper surfaces over a small footprint before
// returning them to the air. A hole in the chart admits no ground light.
export const lift = header + `
uniform sampler2D groundLight,plantArea;
void main(){
  vec3 sum=vec3(0.);
  ivec2 start=4*ivec2(gl_FragCoord.xy);
  for(int y=0;y<4;y++)for(int x=0;x<4;x++){
    vec4 v=texelFetch(groundLight,start+ivec2(x,y),0);
    sum+=v.rgb;
  }
  float area=dot(texture(plantArea,uv),vec4(1.));
  frag=vec4(sum*(exp(-.5*area)/16.),1.);
}`;
