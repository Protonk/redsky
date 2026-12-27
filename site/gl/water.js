import { header, shared } from './light.js';

export const water = header + shared + `
uniform vec2 size, pixels,center;
uniform sampler2D sky, land, mirror, pool, relief;
uniform sampler3D detail;
uniform vec4 waves[32], ripples[8];
uniform float seaLevel;
uniform vec2 poolShift;
#ifdef ISLAND
uniform sampler2D solarPath;
#endif
#ifdef READ_RAY
uniform vec2 probe;
vec4 surfaceData=vec4(0),reflectedData=vec4(0),throughData=vec4(0),hitData=vec4(0);
#endif
const float eye=1.15;
float rand(vec2 p){return texture(detail,vec3(p,.374)).r;}
vec3 distant(vec3 d){
  vec2 st=address(d);
  vec3 light=texture(sky,st).rgb;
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
}
vec3 environment(vec3 p, vec3 d,float level) {
  // Project the reflected ray from the mirrored eye, correcting for parallax at 12 m.
  vec2 slope=d.xy/max(.1,d.z);
  vec2 st=center+(p.xy+vec2(0,eye-2.*level)+slope*(12.-p.z))/(size*12.);
  vec4 trees=texture(mirror,st);
  if(trees.a>.2 && all(greaterThan(st,vec2(.0))) && all(lessThan(st,vec2(1.)))) return trees.rgb;
  return distant(vec3(d.x,abs(d.y),d.z));
}
vec3 bed(vec2 xz) {
  vec4 r=texture(relief,(xz*vec2(32,40)+vec2(256.5,.5))/513.);
  return r.rgb;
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
  float breeze=clamp(length(fluid.ba)*130.,0.,1.);
  mat2 curvature=mat2(0.);
  for(int i=0;i<8;i++){
    vec4 mode=ripples[i];
    float a=dot(p.xz,mode.xy)+mode.w;
    float amp=mode.z*(.35+breeze);
    s+=mode.xy*amp*sin(a);
    curvature+=outerProduct(mode.xy,mode.xy)*amp*cos(a);
  }
  vec3 n=normalize(vec3(-s.x,1.,-s.y));
  vec3 reflected=environment(p,reflect(d,n),0.);
  vec3 ray=refract(d,n,1./1.333);
  float depth=fluid.g;
  vec2 hit=p.xz+ray.xz*depth/(-ray.y);
  vec3 floor=bed(hit);
  hit=p.xz+ray.xz*max(0.,-floor.x)/(-ray.y);
  floor=bed(hit);
  vec3 stone=mix(vec3(.054,.047,.037),vec3(.49,.315,.17),
    smoothstep(.19,1.5,rand(hit*.34)+.5*rand(hit*.073)+.37*rand(hit*.85)));
  vec3 a=normalize(vec3(floor.y,1.,floor.z));
  vec3 env=diffuse()+texture(sky,vec2(.5,.3)).rgb*.29;
#ifdef ISLAND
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
  vec3 lit=stone*(env*(.19+.76*max(0.,a.y)) + .25*beam*focus*max(0.,dot(a,sun)));
  vec3 trans=exp(-vec3(2.8,1.68,1.39)*depth*1.63);
  float fres=.021+.979*pow(1.-max(0.,dot(-d,n)),5.);
  vec3 fromBed=lit*trans+.063*env*(1.-trans);
#ifdef READ_RAY
  surfaceData=vec4(n,1.);
  reflectedData=vec4(reflected,fres);
  throughData=vec4(fromBed,focus);
  hitData=vec4(hit.x,floor.x,hit.y,depth);
#endif
  return mix(fromBed,reflected,fres);
}
vec3 openSea(vec3 d,vec3 dir,vec4 solid) {
  float z=(seaLevel-eye)/dir.y;
  float h=0.;
  vec2 slope=vec2(0.);
  float crest=0.;
  float footprint=z*z/(eye-seaLevel)*size.y/pixels.y;
  for(int i=0;i<32;i++){
    vec4 w=waves[i];
    float a=dot(dir.xz*z,w.xy)+w.w;
    float k=length(w.xy);
    float f=w.z*(1.-smoothstep(.61,5.2,k*footprint));
    h+=f*cos(a);
    slope-=w.xy*f*sin(a);
    crest+=k*f*cos(a);
  }
  z+=(h/dir.y);
  if(solid.a>.1 && solid.a<z)return solid.rgb;
  vec3 p=vec3(dir.x*z,seaLevel+h,z);
  // Residual roughness in the last retained octave.
  vec2 capillary=vec2(0);
  for(int j=22;j<32;j++){
    vec4 m=waves[j];
    capillary+=normalize(m.xy)*.119*sin(3.61*dot(m.xy,p.xz)+2.*m.w);
  }
  slope+=.08*capillary*(1.-smoothstep(.12,2.6,footprint));
  vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
  vec3 r=reflect(d,n);
  vec3 reflection=environment(p,r,seaLevel);
  float fres=.021+.979*pow(1.-clamp(dot(n,-d),0.,1.),5.);
  vec3 scatter=vec3(.067,.19,.21)*(diffuse()+.21*texture(sky,vec2(.5,.37)).rgb);
#ifdef ISLAND
  float access=texture(solarPath,vec2(.5)).a;
  vec3 shallow=vec3(.001,.068,.075)*(.34+.66*access);
  scatter+=shallow*exp(-.043*z)+vec3(.001,.004,.011);
  fres*=.46;
#endif
  float rough=smoothstep(.16,3.8,footprint);
  reflection=mix(reflection,distant(vec3(r.x,.18,r.z)),.45*rough);
#ifdef READ_RAY
  surfaceData=vec4(n,2.);
  reflectedData=vec4(reflection,fres*(1.-.29*rough));
  throughData=vec4(scatter,rough);
  hitData=vec4(p,0.);
#endif
  vec3 L=mix(scatter,reflection,fres*(1.-.29*rough));
  float glitter=pow(max(dot(r,sun),0.),2400.);
  L+=glitter*direct(0.,sun.y)*texture(sky,address(sun)).a*1.8;
  vec2 q=p.xz;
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
  if(d.y>=0.) {
    L=solid.a>.1?solid.rgb:distant(dir);
  } else {
    float z=-eye/dir.y;
    vec3 p=dir*z;
    p.y=0.;
    if (solid.a>.1 && solid.a<z) L=solid.rgb;
    else if(z-poolShift.y<5.2 && z-poolShift.y>2. && abs(p.x-poolShift.x)<2.56 && waterAt(p.xz).g>.012) L=tide(p,d);
    else L=openSea(d,dir,solid);
  }
#ifdef READ_RAY
  int i=int(gl_FragCoord.x);
  frag=i==0?surfaceData:i==1?reflectedData:i==2?throughData:hitData;
#else
  frag=vec4(L,1.);
#endif
}`;
