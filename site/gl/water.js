import { chart } from './surface.js';
import { header } from './screen.js';
import { shared } from './light.js';
import { coastal, transport } from './marine.js';

export const water = header + shared + `
uniform vec2 size, pixels,center;
uniform sampler2D sky, land, mirror, pool;
uniform sampler3D detail;
uniform vec4 waves[32], ripples[8];
uniform float seaLevel;
uniform vec2 poolShift;
#ifdef POLLEN
uniform sampler2D pollen;
#endif
uniform bool hasPool;
#ifdef READ_RAY
uniform vec2 probe;
vec4 reflectedRay=vec4(0);
#ifdef POLLEN
vec4 grainData=vec4(0);
#endif
vec4 surfaceData=vec4(0),reflectedData=vec4(0),throughData=vec4(0),hitData=vec4(0),entryData=vec4(0);
#endif
uniform float eye;
` + transport + coastal + chart + `
float rangeM=limit;
#ifdef READ_RAY
vec4 returnPath=vec4(0.),foamLayer=vec4(0.);
vec3 sparkle=vec3(0.);
#endif
float slopeVariance=0.;
vec3 environment(vec3 p,vec3 d){
  vec2 slope=d.xy/max(.1,d.z);
  // Start on the unrefracted mirror ray. Use the measured depth to
  // correct parallax from a tilted facet, rejecting hits behind it.
  vec2 origin=vec2(center.x,1.-center.y);
  vec2 shift=p.xy+vec2(0.,eye)-slope*p.z;
  vec2 st=origin+(slope+shift/max(8.,p.z))/size;
  vec4 trees=texture(mirror,st);
  if(trees.a>p.z) {
    st=origin+(slope+shift/trees.a)/size;
    trees=texture(mirror,st);
  }
  vec3 r=vec3(d.x,abs(d.y),d.z);
  // Integrate the reflected headland over the slopes missing at this
  // footprint. Reflection doubles the angular spread. Use the mean
  // distance of the intercepted rays to trace one representative path.
  float sigma=2.*sqrt(.5*slopeVariance);
  vec4 hits=vec4(0.);
  vec3 skySum=vec3(0.);
  float count=0.;
  int rays=sigma>0.?15:1;
  for(int i=0;i<15;i++){
    if(i>=rays)break;
    float k=float(i);
    vec2 q=sqrt((k+.5)/15.)*vec2(cos(2.39996*k),sin(2.39996*k));
    vec2 uvM=st+vec2(max(.08,r.y),1.)*q*2.*sigma/size;
    vec4 hit=texture(mirror,uvM);
    vec2 offset=vec2(max(.08,r.y),1.)*q*2.*sigma;
    skySum+=texture(upper,address(r)+offset/vec2(3.2,1.54)).rgb;
    if(hit.a>p.z && all(greaterThan(uvM,vec2(.0))) && all(lessThan(uvM,vec2(1.)))){
      hits+=hit;
      count+=1.;
    }
  }
  vec4 path=airPath(p,r,limit);
  vec3 reflected=path.rgb+path.a*skySum/float(rays);
  if(count>0.){
    hits/=count;
    vec4 foot=toSurface(p,r,(hits.a-p.z)/max(.01,r.z));
    reflected=mix(reflected,foot.rgb+foot.a*hits.rgb,count/float(rays));
    path=mix(path,foot,count/float(rays));
  }
#ifdef READ_RAY
  returnPath=path;
  reflectedRay=vec4(r,count/float(rays));
#endif
  return reflected;
}
vec3 bed(vec2 xz) {return texture(relief,chartAt(xz)).rgb;}
// First crossing with the relief, searching 0.54 m below the surface.
float bedDistance(vec3 p,vec3 ray){
  float lo=0.,hi=0.;
  for(int i=1;i<=12;i++){
    hi=float(i)*.045;
    vec3 q=p+hi*ray;
    if(q.y<=bed(q.xz).x)break;
    lo=hi;
  }
  for(int i=0;i<9;i++){
    float t=.5*(lo+hi);
    vec3 q=p+t*ray;
    if(q.y>bed(q.xz).x)lo=t;
    else hi=t;
  }
  return .5*(lo+hi);
}
vec2 basin(vec2 xz) {return (xz-poolShift-vec2(-2.56,2.))/vec2(5.12,3.2);}
vec4 waterAt(vec2 xz){return texture(pool,basin(xz));}
vec2 gradient(vec2 p) {
  vec2 h=vec2(.047,0.);
  return vec2(waterAt(p+h).r-waterAt(p-h).r,waterAt(p+h.yx).r-waterAt(p-h.yx).r)/.094;
}
vec3 tide(vec3 p,vec3 d) {
  vec4 fluid=waterAt(p.xz);
  vec2 base=gradient(p.xz), s=base;
  mat2 curvature=mat2(0.);
  for(int i=0;i<8;i++){
    vec4 mode=ripples[i];
    float a=dot(p.xz-fluid.ba,mode.xy)+mode.w;
    float amp=mode.z*smoothstep(.025,.11,fluid.g);
    s+=mode.xy*amp*sin(a);
    curvature+=outerProduct(mode.xy,mode.xy)*amp*cos(a);
  }
  vec3 n=normalize(vec3(-s.x,1.,-s.y));
  vec3 reflected=environment(p,reflect(d,n));
  vec3 ray=refract(d,n,1./1.333);
  float distanceInWater=bedDistance(p,ray);
  vec2 hit=p.xz+ray.xz*distanceInWater;
  vec3 floor=bed(hit);
  float depth=max(0.,p.y-floor.x);
  vec3 stone=texture(matter,chartAt(hit)).rgb;
  vec3 a=normalize(vec3(floor.y,1.,floor.z));
  vec3 env=overcast();
  rangeM=length(p-vec3(0,eye,0));
  vec3 beam=sunlight(p);
  vec2 ex=vec2(.08,0.);
  float lap=(gradient(p.xz+ex).x+gradient(p.xz+ex.yx).y-base.x-base.y)/.08;
  // Small-slope Jacobian of the refracted pencil on a local horizontal bed.
  mat2 map=mat2(1.)+.25*depth*(curvature+mat2(.5*lap));
  float focus=clamp(1./max(.2,abs(determinant(map))),.25,4.);
  vec3 extinction=vec3(2.8,1.68,1.39);
  vec3 down=refract(-sun,vec3(0.,1.,0.),1./1.333);
  vec3 lit=stone*(env*exp(-extinction*depth)*(.19+.76*max(0.,a.y))+
    .25*beam*exp(-extinction*depth/max(.65,-down.y))*focus*max(0.,dot(a,-down)));
  vec3 trans=exp(-extinction*distanceInWater);
  float fres=.021+.979*pow(1.-clamp(dot(-d,n),0.,1.),5.);
  vec3 fromBed=lit*trans+.063*env*(1.-trans);
#ifdef READ_RAY
  surfaceData=vec4(n,1.);
  reflectedData=vec4(reflected,fres);
  throughData=vec4(fromBed,focus);
  hitData=vec4(hit.x,floor.x,hit.y,depth);
  entryData=vec4(p,distanceInWater);
#endif
  vec3 waterLight=mix(fromBed,reflected,fres);
#ifdef POLLEN
  float fraction=clamp(texture(pollen,basin(p.xz)).r,0.,1.);
  vec3 reflectedGrain=vec3(.55,.42,.09)*(env+beam*max(0.,sun.y)*.31831);
#ifdef READ_RAY
  grainData=vec4(reflectedGrain,fraction);
#endif
  waterLight=mix(waterLight,reflectedGrain,fraction);
#endif
  return waterLight;
}
vec3 openSea(vec3 d,vec3 dir,vec4 solid) {
  float z=(seaLevel-eye)/dir.y;
  if(z>=limit){
    if(solid.a>.1)return solid.rgb;
    return texture(upper,address(d)).rgb;
  }
  float variance=0.;
  float h=0.;
  vec2 slope=vec2(0.);
  float crest=0.;
  float footprint=z*z/(eye-seaLevel)*size.y/pixels.y;
  for(int i=0;i<32;i++){
    vec4 w=waves[i];
    float a=dot(dir.xz*z,w.xy)+w.w;
    float k=length(w.xy);
    float f=w.z*(1.-smoothstep(.61,5.2,k*footprint));
    variance+=.5*w.z*w.z;
    slopeVariance+=.5*k*k*(w.z*w.z-f*f);
    h+=f*cos(a);
    slope-=w.xy*f*sin(a);
    crest+=k*f*cos(a);
  }
  z+=(h/dir.y);
  if(solid.a>.1 && solid.a<z)return solid.rgb;
  vec3 p=vec3(dir.x*z,seaLevel+h,z);
  rangeM=z*length(dir);
  // Residual roughness in the last retained octave.
  vec2 capillary=vec2(0);
  for(int j=22;j<32;j++){
    vec4 m=waves[j];
    capillary+=normalize(m.xy)*.119*sin(3.61*dot(m.xy,p.xz)+2.*m.w);
  }
  slope+=.08*capillary*(1.-smoothstep(.12,2.6,footprint));
  vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
  vec3 r=reflect(d,n);
  // Keep the variance removed by the finite footprint in the angular
  // spread of reflected light, even as the individual waves disappear.
  slopeVariance=max(0.,slopeVariance);
  float rough=clamp(4.*sqrt(slopeVariance),0.,1.);
  vec3 reflection=environment(p,r);
  float fres=.021+.979*pow(1.-clamp(dot(n,-d),0.,1.),5.);
  vec3 ambient=overcast();
  vec3 beam=sunlight(p);
  vec3 sunward=beam*max(.0,sun.y)*.31831;
  vec2 st=chartAt(p.xz);
  vec4 floor=texture(relief,st);
  // Continue the bottom beyond the sampled shore, fading out the last
  // measured material instead of extending the end row to the horizon.
  float outside=max(0.,z-section(512.).x)+max(0.,depthChart.x-z);
  float depth=max(.0,p.y-floor.r)+.11*outside;
  vec3 bottom=texture(matter,st).rgb;
  float inward=1./max(.65,-refract(-sun,vec3(0.,1.,0.),1./1.333).y);
  float outward=1./max(.65,-refract(d,n,1./1.333).y);
  vec3 pass=exp(-vec3(1.05,.24,.16)*depth*(inward+outward));
  vec3 scatter=(ambient+sunward)*mix(vec3(.029,.111,.124),bottom,pass);
  float glitter=pow(max(dot(r,sun),0.),2400.);
  vec3 glint=glitter*beam*1.8;
  float steepness=min(1.,length(floor.gb));
  float height=sqrt(variance)*(1.+.42*steepness);
  float breaking=1.-smoothstep(1.5*height,5.*height+.001,depth-1.55*h);
  float bubbles=surf(p.xz).r;
  float foam=clamp(max(breaking,bubbles)+.38*crest,0.,1.);
  vec3 broken=1.04*ambient+.59*sunward;
#ifdef READ_RAY
  surfaceData=vec4(n,2.);
  reflectedData=vec4(reflection,fres);
  throughData=vec4(scatter,rough);
  hitData=vec4(p,0.);
  sparkle=glint;
  foamLayer=vec4(broken,foam);
#endif
  return mix(mix(scatter,reflection,fres)+glint,broken,foam);
}
void main(){
#ifdef READ_RAY
  vec2 image=probe;
#else
  vec2 image=uv;
#endif
  vec3 dir=vec3((image-center)*size,1.);
  vec3 d=normalize(dir);
  vec4 solid=texture(land,image);
  vec3 L;
  if(solid.a>.1)rangeM=solid.a*length(dir);
  if(d.y>=0.) {
    L=solid.a>.1 ? solid.rgb : texture(upper,address(d)).rgb;
  } else {
    float z=-eye/dir.y;
    vec2 b=basin(dir.xz*z);
    bool nearPool=hasPool&&all(greaterThan(b,vec2(-.05)))&&all(lessThan(b,vec2(1.05)));
    if(nearPool){
      // Small-slope fixed point. The short band contributes to the
      // normal only. Compare visibility against the displaced surface.
      for(int i=0;i<3;i++)z=(waterAt(dir.xz*z).r-eye)/dir.y;
      b=basin(dir.xz*z);
    }
    vec3 p=dir*z+vec3(0.,eye,0.);
    if (solid.a>.1 && solid.a<z) L=solid.rgb;
    else if(nearPool&&all(greaterThan(b,vec2(0.)))&&all(lessThan(b,vec2(1.)))&&waterAt(p.xz).g>.012)L=tide(p,d);
    else L=openSea(d,dir,solid);
  }
  vec4 path=rangeM==limit?airPath(vec3(0,eye,0),d,limit):toSurface(vec3(0,eye,0),d,rangeM);
  L=path.rgb+path.a*L;
#ifdef READ_RAY
  int i=int(gl_FragCoord.x);
  frag=i==0?surfaceData:i==1?reflectedData:i==2?throughData:i==3?hitData:entryData;
  if(i==5)frag=reflectedRay;
  if(i==7)frag=path;
  if(i==8)frag=vec4(rangeM,sparkle);
  if(i==9)frag=returnPath;
  if(i==10)frag=foamLayer;
#ifdef POLLEN
  if(i==6)frag=grainData;
#endif
#else
  frag=vec4(L,1.);
#endif
}`;
