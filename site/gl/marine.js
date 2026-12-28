import { header } from './screen.js';
import { shared } from './light.js';
import { dz, levels, side, spacing } from '../marine.js';
import { dx, height, start, width } from '../wash.js';

// The texture holds the local extinction per metre and optical thickness
// to space. The last sample continues upwards as a decaying tail.
export const transport = `
uniform sampler3D fogField;
uniform vec2 lowTravel;
uniform sampler2D upper;
uniform bool hasFog;
const float limit=7400.;
vec2 mist(vec3 p){
  // Lift the column with the unresolved, wind-carried relief of the
  // inversion. Translate both the local value and its integral.
  vec2 pos=p.xz-lowTravel;
  float curl=texture(detail,vec3(pos*.00043,.43)).r-.5;
  vec2 q=pos+curl*29.;
  float lift=32.*curl+17.*(texture(detail,vec3(q*.00105,.82)).r-.5)
    +6.*(texture(detail,vec3(q*.0024,.19)).r-.5);
  float h=p.y+lift;
  vec2 a=texture(fogField,vec3(.5+p.xz/${side * spacing}.,h/${dz * levels}.)).rg;
  a.y+=a.x*max(0.,7.-h);
  return a*exp(-max(0.,h-${dz * (levels - .5)}.)/54.);
}
// Quadrature on the actual path in metres. The background upper sky
// already includes the clear column. Only finite targets need airlight.
vec4 airPath(vec3 origin,vec3 ray,float distanceM){
  vec3 added=vec3(0);
  float stop=min(limit,distanceM),through=1.;
  if(hasFog){
    vec3 down=direct(.18,sun.y)*max(0.,sun.y)*.31831;
    vec3 high=.25*(texture(upper,vec2(.39,.83)).rgb+texture(upper,vec2(.87,.54)).rgb+
      texture(upper,vec2(.13,.55)).rgb+texture(upper,vec2(.59,.38)).rgb);
    vec3 source=.35*down+1.4*diffuse()+.57*high;
    float last=0.;
    for(int i=1;i<=24;i++){
      float f=float(i)/24.;
      float next=stop*f*f*f;
      vec3 p=origin+ray*(.5*(last+next));
      vec2 m=mist(p);
      float transmission=exp(-m.x*(next-last));
      vec3 fill=mix(vec3(.7,.865,1.),vec3(1.),1.-exp(-max(0.,p.y)*.044));
      float flux=1./(1.+.51*m.y)+2.65*exp(-.43*m.y)*(1.-exp(-m.y));
      added+=through*(1.-transmission)*source*fill*flux;
      through*=transmission;
      if(through<.00001)break;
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
uniform sampler3D detail;
` + transport + `
void main(){
  vec4 path=airPath(vec3(0,eye,0),skyDir(uv),limit);
  vec4 incident=texture(upper,uv);
  frag=vec4(path.rgb+path.a*incident.rgb,path.a*incident.a);
}`;

export const coastal = `
uniform sampler2D solarPath, shadowMap, overhead;
uniform vec4 shadowFrame;
// Highest depth on the projection normal to the sun, and straight up.
// A bias of a few texels prevents a face from shadowing itself.
float castAt(vec3 p){
  vec2 q=p.xz-(p.y-shadowFrame.w)*sun.xz/max(.05,sun.y);
  vec2 st=.5+.5*(q-shadowFrame.xy)/shadowFrame.z;
  if(any(lessThan(st,vec2(0.)))||any(greaterThan(st,vec2(1.))))return 0.;
  float v=0.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    float dz=texture(shadowMap,st+vec2(i,j)/768.).r-(p.y-shadowFrame.w);
    v+=smoothstep(.003,.011,dz/shadowFrame.z);
  }
  return v/9.;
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
  float depth=hasFog?mist(p).y:0.;
  return texture(solarPath,vec2(.5)).a*exp(-depth/max(.05,sun.y))*(1.-castAt(p));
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
vec3 overcast(){
  return .31*texture(sky,vec2(.82,.34)).rgb+.26*texture(sky,vec2(.23,.48)).rgb
        +.43*texture(sky,vec2(.47,.93)).rgb;
}
`;
