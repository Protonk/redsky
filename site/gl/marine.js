import { header } from './screen.js';
import { shared } from './light.js';
import { dz, levels, side, spacing } from '../marine.js';
import { dx, height, start, width } from '../wash.js';

import { coastGrid } from '../inshore.js';
import { streams } from './streams.js';

// A beam-free hemisphere. Weight the equal solid angles by projected area.
export const meanSky = header + `
uniform sampler2D dome;
void main(){
  vec3 sum=vec3(0.);
  for(int j=0;j<12;j++)for(int i=0;i<48;i++){
    sum+=texelFetch(dome,ivec2(i,j),0).rgb*(float(j)+.5);
  }
  frag=vec4(sum*(2./(48.*12.*12.)),1.);
}`;

const { n, h, dx: widthM, dy: heightM } = coastGrid;
// Both textures hold extinction, depth to space, and whole column depth.
// Blend the columns horizontally. No volume is counted twice.
export const air = streams + `
uniform sampler3D fogField, nearFog;
uniform sampler2D upper, domeMean, solarPath, upward;
uniform vec4 returnFrame;
uniform bool hasFog;
const float limit=7400.;
vec3 mist(vec3 p){
  float y=max(0.,p.y);
  vec3 a=texture(fogField,vec3(.5+p.xz/${side * spacing}.,y/${dz * levels}.)).rgb;
  a.y+=a.x*max(0.,7.-y);
  a.xy*=exp(-max(0.,y-${dz * (levels - .5)}.)/54.);
  float f=1.-smoothstep(48.,98.,length(p.xz));
  if(f>0.){
    vec3 b=texture(nearFog,vec3(.5+p.xz/${n * widthM}.,y/${h * heightM}.)).rgb;
    b.y+=b.x*max(0.,${heightM / 2}.-y);
    b.xy*=exp(-max(0.,y-${heightM * (h - .5)}.)/${heightM / 2}.);
    a=mix(a,b,f);
  }
  return a;
}
float solarCosine(){return max(.001,sun.y);}
vec3 topBeam(){return .318309886*direct(0.,sun.y)*texture(solarPath,vec2(.5)).a;}
vec3 outgoing(vec3 p,vec3 offshore){
  vec2 st=.5+.5*(p.xz-returnFrame.xy)/returnFrame.z;
  float edge=max(abs(st.x-.5),abs(st.y-.5));
  // Beyond the survey use the diffuse return of optically deep water.
  // A raised parcel sees a widening patch of the lower boundary.
  float weight=(1.-smoothstep(.4,.5,edge))/(1.+max(0.,p.y-returnFrame.w)/returnFrame.z);
  return mix(offshore,texture(upward,st).rgb,weight);
}
`;

// Replace these two readings together in a transport study. The
// sightlines, ground return and the hand are independent of the choice.
export const column = `
float beamPass(vec3 p){
  float depth=hasFog?mist(p).y:0.;
  return exp(-depth/solarCosine());
}
void atPoint(vec3 p,vec3 m,vec3 sky,vec3 floorIn,vec3 incident,
             out vec3 down,out vec3 up,out vec3 beam){
  crossing(m.z,m.y,solarCosine(),sky,floorIn,incident,down,up,beam);
}`;
export const transport = air + column + `
vec3 overcast(vec3 p){
  vec3 high=texture(domeMean,vec2(.5)).rgb;
  if(!hasFog)return high;
  vec3 m=mist(p);
  vec3 down,up,beam;
  atPoint(p,m,high,outgoing(p,.07*high),topBeam(),down,up,beam);
  return down;
}
// Along a sightline use the same local streams and phase law. The
// unscattered beam retains its direction. Directions point towards light.
vec4 airPath(vec3 origin,vec3 ray,float distanceM){
  vec3 added=vec3(0.);
  float stop=min(limit,distanceM),through=1.;
  if(hasFog){
    vec3 high=texture(domeMean,vec2(.5)).rgb, solarIn=topBeam();
    float fraction=.5*(1.+gDrop*clamp(2.*ray.y,-1.,1.));
    float forward=3.14159265*phase(gDrop,dot(ray,sun));
    float last=0.;
    for(int i=1;i<=24;i++){
      float f=float(i)/24.;
      float next=stop*f*f*f;
      vec3 p=origin+ray*(.5*(last+next));
      vec3 m=mist(p);
      if(m.x>0.){
        vec3 down,up,beam;
        atPoint(p,m,high,outgoing(p,.07*high),solarIn,down,up,beam);
        vec3 source=omega*(mix(up,down,fraction)+beam*forward);
        float t=exp(-m.x*(next-last));
        added+=through*(1.-t)*source;
        through*=t;
        if(through<.00001)break;
      }
      last=next;
    }
  }
  return vec4(added,through);
}
vec4 toSurface(vec3 origin,vec3 ray,float distanceM){
  vec4 path=airPath(origin,ray,distanceM);
  float clear=exp(-.00056*haze*max(0.,distanceM-16.));
  path.rgb+=path.a*(1.-clear)*texture(upper,address(ray)).rgb;
  path.a*=clear;
  return path;
}
`;

export const fogSky = header + shared + `
uniform float eye;
uniform vec2 station;
uniform sampler3D detail;
` + transport + `
void main(){
  vec4 path=airPath(vec3(station.x,eye,station.y),skyDir(uv),limit);
  vec4 incident=texture(upper,uv);
  frag=vec4(path.rgb+path.a*incident.rgb,path.a*incident.a);
}`;

export const coastal = `
uniform sampler2D shadowMap, outerShadow, overhead;
uniform vec4 shadowFrame, outerFrame;
// Highest depth on the projection normal to the sun, and straight up.
// A bias of a few texels prevents a face from shadowing itself.
float blockage(sampler2D depths,vec2 st,float h,float radius){
  vec2 pixel=1./vec2(textureSize(depths,0));
  float unit=2.*radius*pixel.x;
  float v=0.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    float dz=texture(depths,st+vec2(i,j)*pixel).r-h;
    v+=smoothstep(1.15*unit,4.22*unit,dz);
  }
  return v/9.;
}
float castAt(vec3 p){
  float h=p.y-shadowFrame.w;
  vec2 q=p.xz-h*sun.xz/max(.05,sun.y);
  vec2 st=.5+.5*(q-shadowFrame.xy)/shadowFrame.z;
  vec2 farUV=.5+.5*(q-outerFrame.xy)/outerFrame.z;
  float blend=smoothstep(.46,.498,max(abs(st.x-.5),abs(st.y-.5)));
  float close=blend<1.?blockage(shadowMap,st,h,shadowFrame.z):0.;
  if(blend==0.)return close;
  if(any(greaterThan(abs(farUV-.5),vec2(.498))))return (1.-blend)*close;
  return mix(close,blockage(outerShadow,farUV,h,outerFrame.z),blend);
}
float screening(vec3 p,vec2 d){
  vec2 st=.5+.5*(p.xz+d-shadowFrame.xy)/shadowFrame.z;
  if(any(lessThan(st,vec2(0.)))||any(greaterThan(st,vec2(1.))))return 0.;
  float h=max(0.,texture(overhead,st).r-(p.y-shadowFrame.w)-.002*shadowFrame.z);
  return h*h/(h*h+dot(d,d));
}
float coveredSky(vec3 p){
  float cover=0.;
  for(int i=0;i<6;i++){
    vec2 d=vec2(cos(float(i)*1.0472),sin(float(i)*1.0472))*shadowFrame.z;
    cover+=max(screening(p,.009*d),screening(p,.033*d));
  }
  return cover/6.;
}
// All direct light crosses the same off-camera cloud column, then
// the local marine column and the nearest solid occluders.
float sunFraction(vec3 p){
  return texture(solarPath,vec2(.5)).a*beamPass(p)*(1.-castAt(p));
}
vec3 sunlight(vec3 p){
  return direct(p.y*.001,sun.y)*sunFraction(p);
}
uniform sampler2D wash;
vec2 surf(vec2 p) {
  vec2 st=(p+vec2(${width * dx / 2}.,-${start}.))/vec2(${width * dx}.,${height * dx}.);
  vec2 fade=smoothstep(vec2(0.),vec2(.07),min(st,1.-st));
  return texture(wash,st).rg*fade.x*fade.y;
}
// Diffuse bed and volume return in open water. The two secants are
// lengths in water per metre of depth, including refraction.
vec3 shallowReturn(vec3 bottom, float path, vec3 incident){
  vec3 pass=exp(-vec3(1.05,.24,.16)*path);
  return incident*mix(vec3(.029,.111,.124),bottom,pass);
}
`;
