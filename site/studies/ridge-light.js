// One additional sampler in the water, land and observer passes.
// Layer j is the horizontal plane y = 8j. The sole input from above
// is the gallery sky and its separately measured sun behind the eye.
import { header } from '../gl/screen.js';
import { shared } from '../gl/light.js';
import { air } from '../gl/marine.js';
import { streams } from '../gl/streams.js';
import { halfWidth } from './ridge.js';

export const side = 41, layers = 25, spacing = 6, rise = 8;
const layoutGL = `
const int side=${side}, last=${layers - 1};
const float dx=${spacing}.,dy=${rise}.,foot=${halfWidth}.;
uniform vec2 ridge; // crest height and setback
float lit(vec3 p){
  if(ridge.x<=0. || sun.z>=0.)return 1.;
  // Height of the beam above the crest in an x-invariant section.
  float t=max(0.,p.z+ridge.y)/max(.001,-sun.z);
  float penumbra=max(.001,t*.00465);
  return smoothstep(-penumbra,penumbra,p.y+t*sun.y-ridge.x);
}
vec3 location(ivec2 cell){
  return vec3(float(cell.x-side/2)*dx,float(cell.y/side)*dy,float(cell.y%side-side/2)*dx);
}
`;

// The seaward flank replaces a patch of diffuse illumination. Integrate
// cos(theta) dOmega/pi over the directions hitting it. The same fog
// screens the replaced light and its substitute. Use sin²(elevation)
// as coordinate so each elevation interval has equal projected weight.
const pencils = header + shared + air + layoutGL + `
uniform float reach;
float missing(vec3 p){
  float h=ridge.x-p.y,d=ridge.y+p.z;
  if(h<=0. || d<=foot)return 0.;
  float sum=0.;
  for(int i=0;i<8;i++){
    float phi=3.14159265*((float(i)+.5)/8.-.5),c=cos(phi);
    float q=h*c,cap=q*q/(d*d+q*q);
    for(int j=0;j<3;j++){
      float v=cap*(float(j)+.5)/3.;
      vec3 ray=vec3(sin(phi)*sqrt(1.-v),sqrt(v),-c*sqrt(1.-v));
      float run=(d-foot+p.y*foot/ridge.x)/(-ray.z-ray.y*foot/ridge.x);
      float stepM=run/8.,depth=0.;
      for(int k=0;k<8;k++) depth+=mist(p+ray*((float(k)+.5)*stepM)).x*stepM;
      sum+=cap*exp(-depth);
    }
  }
  return sum/48.;
}
void main(){
  vec3 p=location(ivec2(gl_FragCoord.xy));
  // At the far cut extend its last column horizontally above the cut.
  float rangeM=reach/length(sun.xz), depth=0.;
  for(int i=0;i<32;i++){
    float start=float(i)*16.;
    if(start>=rangeM)break;
    float stepM=min(rangeM-start,16.);
    depth+=stepM*mist(p+sun*(start+.5*stepM)).x;
  }
  depth+=mist(p+rangeM*sun).y/solarCosine();
  frag=vec4(depth,mist(p).y,missing(p),1.);
}`;

// Compose layers from each end. For a black sky and floor, state.x is
// the diffuse source arriving at the cut per unit incident solar beam.
// state.y is the fraction of an incoming diffuse stream returned there.
const gather = header + streams + `
uniform vec3 sun;
uniform sampler2D pencils;
` + layoutGL + `
vec2 appendLayer(vec2 state,vec4 layer,float incoming,bool down){
  vec2 source=incoming*(down?layer.zw:layer.wz);
  float gain=layer.x/(1.-state.y*layer.y);
  return vec2(source.x+gain*(state.x+state.y*source.y),layer.y+gain*layer.x*state.y);
}
void main(){
  ivec2 cell=ivec2(gl_FragCoord.xy);
  vec3 p=location(cell);
  int at=cell.y/side;
  ivec2 zero=ivec2(cell.x,cell.y%side);
  vec3 sampleHere=texelFetch(pencils,cell,0).rgb;
  vec2 next=texelFetch(pencils,zero+ivec2(0,last*side),0).rg;
  vec4 cap=slab(next.y,sun.y);
  vec2 above=cap.zy,below=vec2(0.);
  // Use the slant transmission at the illuminated entrance of each
  // slab. Inside that slab the two-stream solution is homogeneous.
  for(int i=last-1;i>=0;i--){
    if(i<at)break;
    vec2 here=texelFetch(pencils,zero+ivec2(0,i*side),0).rg;
    vec4 layer=slab(max(0.,here.y-next.y),sun.y);
    float direct=lit(vec3(p.x,(float(i)+.5)*dy,p.z))*exp(-next.x);
    above=appendLayer(above,layer,direct,true);
    next=here;
  }
  next=texelFetch(pencils,zero,0).rg;
  for(int i=1;i<=last;i++){
    if(i>at)break;
    vec2 here=texelFetch(pencils,zero+ivec2(0,i*side),0).rg;
    vec4 layer=slab(max(0.,next.y-here.y),sun.y);
    float direct=lit(vec3(p.x,(float(i)-.5)*dy,p.z))*exp(-here.x);
    below=appendLayer(below,layer,direct,false);
    next=here;
  }
  float down=(above.x+above.y*below.x)/(1.-above.y*below.y);
  frag=vec4(sampleHere.x,down,below.x+below.y*down,sampleHere.z);
}`;

const local = layoutGL + `
uniform sampler2D sectionLight;
uniform float ridgeLoss;
vec4 atLayer(vec2 cell,float layer){
  vec2 uv=(cell+vec2(.5,.5+layer*float(side)))/vec2(float(side),float(side*(last+1)));
  return texture(sectionLight,uv);
}
vec4 fieldAt(vec3 p){
  vec2 cell=clamp(p.xz/dx+float(side/2),vec2(0.),vec2(float(side-1)));
  float j=clamp(p.y/dy,0.,float(last));
  return mix(atLayer(cell,floor(j)),atLayer(cell,ceil(j)),fract(j));
}
float localWeight(vec3 p){
  return (1.-smoothstep(96.,120.,max(abs(p.x),abs(p.z))))*(1.-smoothstep(160.,192.,p.y));
}
float beamPass(vec3 p){
  float f=localWeight(p);
  return lit(p)*exp(-mix(mist(p).y/solarCosine(),fieldAt(p).x,f));
}
void atPoint(vec3 p,vec3 m,vec3 sky,vec3 floorIn,vec3 incident,
             out vec3 down,out vec3 up,out vec3 beam){
  float f=localWeight(p);
  crossing(m.z,m.y,solarCosine(),sky,floorIn,incident*(1.-f),down,up,beam);
  if(f>0.){
    vec4 field=fieldAt(p);
    down+=incident*f*field.y;
    up+=incident*f*field.z;
    beam+=incident*f*exp(-field.x);
    down*=1.-ridgeLoss*field.w*f;
  }
  beam*=lit(p);
}`;

export class RidgeLight {
  constructor(gpu) {
    this.gpu = gpu;
    this.pencils = gpu.program(pencils);
    this.gather = gpu.program(gather);
    this.paths = gpu.target(side, side * layers);
    this.field = gpu.target(side, side * layers);
    this.source = local;
  }
  set(section, reach = 360, loss = .8) {
    if (![0, 98, 240, 360].includes(reach) || !(loss >= 0 && loss <= 1)) throw RangeError('Invalid air cut');
    this.ridge = [section.height, section.distance];
    this.reach = reach;
    this.loss = loss;
  }
  prepare(env) {
    if (!env.hasFog || env.sun[1] < .1 || env.sun[1] > .65 || env.sun[2] >= 0) {
      throw Error('Outside the morning survey');
    }
    const { gpu, ridge, loss, reach } = this;
    gpu.draw(this.pencils, this.paths, { ...env, ridge, reach });
    gpu.draw(this.gather, this.field, { sun: env.sun, pencils: this.paths, ridge });
    Object.assign(env, { ridge, ridgeLoss: loss, sectionLight: this.field });
  }
}
