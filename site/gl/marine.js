import { header, shared } from './light.js';
import { dz, levels, side, spacing } from '../marine.js';
import { height, width } from '../wash.js';

// The texture holds the local extinction per metre and optical thickness
// to space. The last sample continues upwards as a decaying tail.
export const transport = `
#ifdef MARINE
uniform sampler3D fogField;
uniform vec2 lowTravel;
uniform sampler2D upper;
#ifdef DESERT
const float limit=7400.;
#else
const float limit=1800.;
#endif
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
// Relative radiance under the overcast. Treat repeated scattering as
// diffuse transmission through the local overhead column. Cold water
// returns less red light into the lowest few metres.
vec4 airPath(vec3 origin,vec3 ray,float distanceM){
  vec3 down=direct(.18,sun.y)*max(0.,sun.y)*.31831;
  vec3 high=.25*(texture(upper,vec2(.39,.83)).rgb+texture(upper,vec2(.87,.54)).rgb+
    texture(upper,vec2(.13,.55)).rgb+texture(upper,vec2(.59,.38)).rgb);
#ifdef DESERT
  vec3 source=.42*down+1.25*diffuse()+.61*high;
#else
  vec3 source=.32*down+1.5*diffuse()+.55*high;
#endif
  vec3 added=vec3(0);
  float through=1.;
  float stop=min(limit,distanceM);
  float last=0.;
#ifdef DESERT
  int steps=stop<2.?1:16;
  for(int i=1;i<=16;i++){
    float f=float(i)/float(steps);
    float next=stop*f*(.62+.38*f);
#else
  for(int i=1;i<=32;i++){
    float f=float(i)/32.;
    float next=min(stop,limit*f*f*f);
#endif
    vec3 p=origin+ray*(.5*(last+next));
    vec2 m=mist(p);
    float transmission=exp(-m.x*(next-last));
    vec3 fill=mix(vec3(.7,.865,1.),vec3(1.),1.-exp(-p.y*.044));
#ifdef DESERT
    float flux=1./(1.+1.6*m.y);
#else
    float flux=.94/(1.+.54*m.y)+2.86*exp(-.43*m.y);
#endif
    vec3 lit=source*fill*flux;
    added+=through*(1.-transmission)*lit;
    through*=transmission;
    if(next>=stop||through<.00001)break;
    last=next;
  }
  return vec4(added,through);
}
#endif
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
#ifdef MARINE
#ifdef DESERT
// Share an upper cloud column between land and surf. Estimate slant
// depth in the marine layer from the local vertical optical thickness.
float sunFraction(vec3 surface){
  float tau=texture(fogField,vec3(.5+surface.xz/${side * spacing}.,surface.y/${dz * levels}.)).g;
  return texture(solarPath,vec2(.5)).a*exp(-tau/max(.05,sun.y));
}
#endif
uniform sampler2D wash;
vec2 surf(vec2 p) {
  vec2 st=(p+vec2(12.,-5.))/vec2(${width * .2}.,${height * .2}.);
  vec2 fade=smoothstep(vec2(0.),vec2(.07),min(st,1.-st));
  return texture(wash,st).rg*fade.x*fade.y;
}
vec3 overcast(){
  return .31*texture(sky,vec2(.82,.34)).rgb+.26*texture(sky,vec2(.23,.48)).rgb
        +.43*texture(sky,vec2(.47,.93)).rgb;
}
// Weathered sandstone and dark seams in a common bedding coordinate.
// Evaluate the same material at the refracted bed hit and the dry face.
vec3 shale(vec3 p,float plane){
  float bed=p.y-plane;
  float beds=texture(detail,vec3(.014*p.x,bed*.098,.015*p.z)).r;
  float shale=texture(detail,vec3(.052*p.x,bed*.48,.029*p.z)).r;
  float thin=texture(detail,vec3(.074*p.x,bed*1.21,.07*p.z)).r;
  float silt=texture(detail,p*.14).r+.37*texture(detail,p*.38).r;
  float seam=.43*beds+.38*shale+.19*thin;
  vec3 lith=mix(vec3(.019,.011,.007),vec3(.475,.29,.138),smoothstep(.23,.76,seam));
  lith*=.39+.79*silt+.37*thin;
  return lith;
}
#endif
`;
