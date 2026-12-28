import { header, shared } from './light.js';
import { coastal, transport } from './marine.js';

export const water = header + shared + `
uniform vec2 size, pixels,center;
uniform sampler2D sky, land, mirror, pool, relief;
uniform sampler3D detail;
uniform vec4 waves[32], ripples[8];
uniform float seaLevel;
uniform vec2 poolShift;
#ifdef POLLEN
uniform sampler2D pollen;
#endif
#if defined(ISLAND) || defined(DESERT)
uniform sampler2D solarPath;
#endif
#ifdef READ_RAY
uniform vec2 probe;
vec4 reflectedRay=vec4(0);
#ifdef POLLEN
vec4 grainData=vec4(0);
#endif
vec4 surfaceData=vec4(0),reflectedData=vec4(0),throughData=vec4(0),hitData=vec4(0),entryData=vec4(0);
#endif
uniform float eye;
` + transport + coastal + `
#ifdef MARINE
float rangeM=limit;
#ifdef READ_RAY
vec4 returnPath=vec4(0.),foamLayer=vec4(0.);
vec3 sparkle=vec3(0.);
#endif
#endif
float rand(vec2 p){return texture(detail,vec3(p,.374)).r;}
vec3 distant(vec3 d){
  vec2 st=address(d);
  vec3 light=texture(sky,st).rgb;
#ifdef MARINE
  return light;
#else
  float x=d.x/d.z, y=d.y/d.z;
  float f=rand(vec2(x*.074,.26))+.43*rand(vec2(x*.27,.06))+.18*rand(vec2(x*.87,.5))+.088*rand(vec2(x*2.7,.3));
  float r=.029+.083*smoothstep(.29,1.02,x)+.1*smoothstep(.18,.98,-x);
#ifdef ISLAND
  float shelf=smoothstep(-.84,-.35,x)*(1.-smoothstep(.18,.59,x));
  float cliff=shelf*(.009+.016*f+.006*sin(x*17.)+.005*rand(vec2(1.2*x,.34)))-.013;
  float back=smoothstep(y-.001,y+.001,cliff);
  float near=smoothstep(y-.001,y+.001,.54*cliff-.009+.009*rand(vec2(.4*x,.146)));
  return mix(light,vec3(.14,.36,.46)*light,.46*back+.27*near);
#else
  float cliff=r*max(0.,f-.26)-.019;
  float back=smoothstep(y-.001,y+.001,cliff);
  float near=smoothstep(y-.001,y+.001,.66*cliff-.018+.018*rand(vec2(.4*x,.146)));
  return mix(light,diffuse()*.25,.24*back+.23*near);
#endif
#endif
}
#ifdef DESERT
float slopeVariance=0.;
#endif
vec3 environment(vec3 p, vec3 d,float level) {
  // Project the reflected ray from the mirrored eye, correcting for parallax at 12 m.
  vec2 slope=d.xy/max(.1,d.z);
#ifdef MARINE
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
  bool covered=trees.a>p.z && all(greaterThan(st,vec2(.0))) && all(lessThan(st,vec2(1.)));
#else
  vec2 st=center+(p.xy+vec2(0,eye-2.*level)+slope*(12.-p.z))/(size*12.);
  vec4 trees=texture(mirror,st);
  bool covered=trees.a>.2 && all(greaterThan(st,vec2(.0))) && all(lessThan(st,vec2(1.)));
#endif
#ifdef READ_RAY
  reflectedRay=vec4(d,covered?1.:0.);
#endif
#ifdef MARINE
  vec3 r=vec3(d.x,abs(d.y),d.z);
  // From the wave onward the atmosphere starts at p. Reusing the sky
  // seen from the seat would integrate the nearby fog twice at grazing.
#ifdef DESERT
  // Integrate the reflected headland over the slopes missing at this
  // footprint. Reflection doubles the angular spread. Use the mean
  // distance of the intercepted rays to trace one representative path.
  float sigma=2.*sqrt(.5*slopeVariance);
  vec4 hits=vec4(0.);
  float count=0.;
  for(int i=0;i<15;i++){
    float k=float(i);
    vec2 q=sqrt((k+.5)/15.)*vec2(cos(2.39996*k),sin(2.39996*k));
    vec2 uvM=st+vec2(max(.08,r.y),1.)*q*2.*sigma/size;
    vec4 hit=texture(mirror,uvM);
    if(hit.a>p.z && all(greaterThan(uvM,vec2(.0))) && all(lessThan(uvM,vec2(1.)))){
      hits+=hit;
      count+=1.;
    }
  }
  vec4 path=airPath(p,r,limit);
  vec3 reflected=path.rgb+path.a*texture(upper,address(r)).rgb;
  if(count>0.){
    hits/=count;
    vec4 foot=airPath(p,r,(hits.a-p.z)/max(.01,r.z));
    reflected=mix(reflected,foot.rgb+foot.a*hits.rgb,count/15.);
    path=mix(path,foot,count/15.);
  }
#ifdef READ_RAY
  returnPath=path;
  reflectedRay=vec4(r,count/15.);
#endif
  return reflected;
#else
  vec4 path=airPath(p,r,covered?(trees.a-p.z)/max(.01,r.z):limit);
#ifdef READ_RAY
  returnPath=path;
  reflectedRay.xyz=r;
#endif
  return path.rgb+path.a*(covered?trees.rgb:texture(upper,address(r)).rgb);
#endif
#else
  if(covered) return trees.rgb;
  return distant(vec3(d.x,abs(d.y),d.z));
#endif
}
vec3 bed(vec2 xz) {
  vec4 r=texture(relief,(xz*vec2(32,40)+vec2(256.5,.5))/513.);
  return r.rgb;
}
// First crossing of the refracted ray and the sampled relief. The
// two fixed study beds fit within 0.54 m of travel below the surface.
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
  vec3 reflected=environment(p,reflect(d,n),0.);
  vec3 ray=refract(d,n,1./1.333);
  float distanceInWater=bedDistance(p,ray);
  vec2 hit=p.xz+ray.xz*distanceInWater;
  vec3 floor=bed(hit);
  float depth=max(0.,p.y-floor.x);
  vec3 stone=mix(vec3(.054,.047,.037),vec3(.49,.315,.17),
    smoothstep(.19,1.5,rand(hit*.34)+.5*rand(hit*.073)+.37*rand(hit*.85)));
  vec3 a=normalize(vec3(floor.y,1.,floor.z));
  vec3 env=diffuse()+texture(sky,vec2(.5,.3)).rgb*.29;
#ifdef MARINE
  rangeM=length(p-vec3(0,eye,0));
  float plane=texture(relief,(hit*vec2(32,40)+vec2(256.5,.5))/513.).a;
  stone=shale(vec3(hit.x,floor.x,hit.y),plane)*vec3(.67,.65,.56);
  env=overcast();
  vec3 beam=direct(0.,sun.y)*texture(sky,address(sun)).a;
#elif defined(ISLAND)
  stone*=vec3(.29,.54,.44);
  vec3 beam=direct(0.,sun.y)*texture(solarPath,vec2(.5)).a;
#else
  vec3 beam=direct(0.,sun.y)*texture(sky,address(sun)).a;
#endif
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
#ifdef MARINE
  if(z>=limit)return vec3(0.);
#endif
  float h=0.;
  vec2 slope=vec2(0.);
  float crest=0.;
  float footprint=z*z/(eye-seaLevel)*size.y/pixels.y;
  for(int i=0;i<32;i++){
    vec4 w=waves[i];
    float a=dot(dir.xz*z,w.xy)+w.w;
    float k=length(w.xy);
    float f=w.z*(1.-smoothstep(.61,5.2,k*footprint));
#ifdef DESERT
    slopeVariance+=.5*k*k*(w.z*w.z-f*f);
#endif
    h+=f*cos(a);
    slope-=w.xy*f*sin(a);
    crest+=k*f*cos(a);
  }
  z+=(h/dir.y);
  if(solid.a>.1 && solid.a<z)return solid.rgb;
  vec3 p=vec3(dir.x*z,seaLevel+h,z);
#ifdef MARINE
  rangeM=z*length(dir);
#endif
  // Residual roughness in the last retained octave.
  vec2 capillary=vec2(0);
  for(int j=22;j<32;j++){
    vec4 m=waves[j];
    capillary+=normalize(m.xy)*.119*sin(3.61*dot(m.xy,p.xz)+2.*m.w);
  }
  slope+=.08*capillary*(1.-smoothstep(.12,2.6,footprint));
  vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
  vec3 r=reflect(d,n);
  float rough=smoothstep(.16,3.8,footprint);
#ifdef DESERT
  // The spectrum has already been filtered to the pixel footprint.
  // Keep every resolved slope. The missing variance broadens the reflection.
  rough=clamp(4.*sqrt(slopeVariance),0.,1.);
#elif defined(MARINE)
  // The unresolved slope distribution tends to its mean normal.
  r=normalize(mix(r,vec3(d.x,-d.y,d.z),rough));
#endif
  vec3 reflection=environment(p,r,seaLevel);
  float fres=.021+.979*pow(1.-clamp(dot(n,-d),0.,1.),5.);
  vec3 scatter=vec3(.067,.19,.21)*(diffuse()+.21*texture(sky,vec2(.5,.37)).rgb);
#ifdef MARINE
  vec3 ambient=overcast();
  scatter=ambient*vec3(.041,.137,.139);
#elif defined(ISLAND)
  // Invert the shelf's expanding z mesh. Beyond the last row we
  // continue its downward slope rather than illuminating a flat card.
  float reach=clamp((sqrt(4.8*4.8+144.*max(0.,z-8.))-4.8)/72.,0.,1.);
  vec2 grid=vec2(p.x/(1.+5.*reach),min(z,8.)+4.8*reach);
  vec4 reef=texture(relief,(grid*vec2(32,40)+vec2(256.5,.5))/513.);
  float depth=max(0.,seaLevel-reef.r+.073*max(0.,z-48.8));
  vec3 bottom=mix(vec3(.34,.41,.32),vec3(.74,.62,.48),clamp(reef.a,0.,1.));
  vec3 incoming=direct(0.,sun.y)*texture(solarPath,vec2(.5)).a*max(sun.y,0.)*.31831;
  incoming+=diffuse()+.21*texture(sky,vec2(.5,.37)).rgb;
  float inward=1./max(.65,-refract(-sun,vec3(0.,1.,0.),1./1.333).y);
  float outward=1./max(.65,-refract(d,n,1./1.333).y);
  vec3 pass=exp(-vec3(1.05,.19,.115)*depth*(inward+outward));
  scatter+=incoming*mix(vec3(.007,.057,.091),bottom,pass);
#endif
#ifdef DESERT
  float weight=fres;
#elif defined(MARINE)
  // Unresolved roughness approaches the radiance at grazing incidence.
  float weight=mix(fres,.021+.979*pow(1.+d.y,5.),rough);
#else
  reflection=mix(reflection,distant(vec3(r.x,.18,r.z)),.45*rough);
  float weight=fres*(1.-.29*rough);
#endif
#ifdef READ_RAY
  surfaceData=vec4(n,2.);
  reflectedData=vec4(reflection,weight);
  throughData=vec4(scatter,rough);
  hitData=vec4(p,0.);
#endif
  vec3 L=mix(scatter,reflection,weight);
  float glitter=pow(max(dot(r,sun),0.),2400.);
  vec3 glint=glitter*direct(0.,sun.y)*texture(sky,address(sun)).a*1.8;
  L+=glint;
  vec2 q=p.xz;
#ifdef DESERT
  // Project the footprint onto the submerged beach. At this distance
  // individual breakers are smaller than a brush contact.
  float row=log2(z/90.)/5.;
  vec4 bedAt=texture(relief,(vec2(256.+160.*dir.x,512.*row)+.5)/513.);
  float depth=max(.0,h-bedAt.r)+max(0.,z-2880.);
  vec3 sand=vec3(.63,.49,.32);
  vec3 bottom=mix(vec3(.088,.047,.032),sand,bedAt.a);
  vec3 pass=exp(-vec3(.85,.30,.21)*depth*2.36);
  scatter=ambient*mix(vec3(.086,.229,.211),bottom,pass);
  float foam=1.-smoothstep(.19,.71+.17*bedAt.a,depth-1.55*h);
  // Surface foam catches the direct beam as well as diffuse skylight.
  float beam=sunFraction(vec3(p.x,0.,p.z));
  vec3 sunward=direct(0.,sun.y)*max(.0,sun.y)*.31831*beam;
  vec3 broken=1.12*ambient+.59*sunward;
#ifdef READ_RAY
  throughData=vec4(scatter,rough);
  sparkle=glint;
  foamLayer=vec4(broken,foam);
#endif
  return mix(mix(scatter,reflection,weight)+glint,broken,foam);
#elif defined(MARINE)
  float bubbles=surf(q).r;
  float froth=rand(q*.043)+.43*rand(q*.175)+.28*rand(q*.39);
  float foam=smoothstep(.17,1.1,bubbles*(.16+froth)+.93*crest);
  vec3 broken=ambient*(.73+.29*froth);
#ifdef READ_RAY
  sparkle=glint;
  foamLayer=vec4(broken,foam);
#endif
  return mix(L,broken,foam);
#else
  if(z<12. && abs(q.x)<7.95){
    float depth=p.y-bed(q).x;
    float a=rand(q*.035)+.4*rand(q*.19);
    float breaker=1.-smoothstep(.04,.43,depth+.17*(1.-a)-.6*crest);
    vec3 light=diffuse()+.4*texture(sky,vec2(.5,.17)).rgb;
#ifdef ISLAND
    light+=.13*direct(0.,sun.y)*texture(solarPath,vec2(.5)).a;
#endif
    L=mix(L,light*.91,breaker*smoothstep(.37,1.25,a));
  }
  vec3 horizon=texture(sky,vec2(.5+dir.x/3.2,.001)).rgb;
  return mix(L,horizon,1.-exp(-z*.0012*haze));
#endif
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
#ifdef MARINE
  if(solid.a>.1)rangeM=solid.a*length(dir);
  if(d.y>=0.) {
    L=solid.a>.1 ? solid.rgb : texture(upper,address(d)).rgb;
#else
  if(d.y>=0.) {
    L=solid.a>.1?solid.rgb:distant(dir);
#endif
  } else {
    float z=-eye/dir.y;
#ifdef DESERT
    if(solid.a>.1 && solid.a<z) L=solid.rgb;
    else L=openSea(d,dir,solid);
#else
    vec2 b=basin(dir.xz*z);
    bool nearPool=all(greaterThan(b,vec2(-.05)))&&all(lessThan(b,vec2(1.05)));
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
#endif
  }
#ifdef MARINE
  vec4 path=airPath(vec3(0,eye,0),d,rangeM);
  L=path.rgb+path.a*L;
#endif
#ifdef READ_RAY
  int i=int(gl_FragCoord.x);
  frag=i==0?surfaceData:i==1?reflectedData:i==2?throughData:i==3?hitData:entryData;
  if(i==5)frag=reflectedRay;
#ifdef MARINE
  if(i==7)frag=path;
  if(i==8)frag=vec4(rangeM,sparkle);
  if(i==9)frag=returnPath;
  if(i==10)frag=foamLayer;
#endif
#ifdef POLLEN
  if(i==6)frag=grainData;
#endif
#else
  frag=vec4(L,1.);
#endif
}`;
