export const vertex = `#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
export const header = `#version 300 es
precision highp float;
precision highp sampler3D;
precision highp sampler2D;
in vec2 uv;
out vec4 frag;
`;

export const shared = `
uniform vec3 sun;
uniform float irradiance;
uniform float haze;
uniform sampler2D columns, clearLight;
const float R=6371.;
const vec3 beta=vec3(.0058,.0135,.0331);
const vec3 solar=vec3(1.,.955,.92);
vec3 direct(float altitude,float mu){
  // Test the sphere before filtering the lookup across its shadow boundary.
  float h=max(0.,altitude);
  if(mu<0. && mu*mu*(R+h)*(R+h)>h*(2.*R+h))return vec3(0.);
  return irradiance*solar*texture(columns,(vec2(mu+.24,sqrt(h*.01))*vec2(255,127)+.5)/vec2(256,128)).rgb;
}
vec3 skyDir(vec2 st){return normalize(vec3((st.x-.5)*3.2,1.54*st.y,1));}
vec2 address(vec3 d){return vec2(.5,0)+d.xy/max(.01,d.z)/vec2(3.2,1.54);}
float phase(float g,float c){
  return .07958*(1.-g*g)/pow(max(.001,1.+g*g-2.*g*c),1.5);
}
// Isotropic approximation for diffuse illumination in the Earth's shadow.
// Direct illumination always goes through the spherical column integral.
vec3 diffuse(){
  float f=exp(min(0.,sun.y*44.));
  return irradiance*(vec3(.0036,.0064,.0145)*f + vec3(.011,.014,.017)*max(0.,sun.y));
}
`;

export const clearSky = header + shared + `
void main(){
  vec3 d=skyDir(uv);
  float mu=dot(d,sun);
  float len=sqrt(R*R*d.y*d.y+100.*(2.*R+100.))-R*d.y;
  vec3 tr=vec3(1), L=vec3(0);
  for(int i=0;i<44;i++){
    float t=len*pow((float(i)+.5)/44.,2.);
    float ds=len*(2.*float(i)+1.)/(44.*44.);
    float h=t*(t+2.*R*d.y)/(sqrt(R*R+t*(t+2.*R*d.y))+R);
    vec3 light=direct(h,(R*sun.y+t*mu)/(R+h));
    vec3 air=beta*exp(-h/8.);
    float mist=.005*haze*exp(-h/1.25);
    vec3 extinction=air+mist;
    vec3 removed=vec3(1)-exp(-ds*extinction);
    vec3 source=(.05968*(1.+mu*mu)*air+.9*phase(.78,mu)*mist)*light/max(vec3(1e-8),extinction);
    L+=tr*removed*(source+diffuse()*.52);
    tr*=1.-removed;
  }
  frag=vec4(L,1);
}`;

export const clouds = header + shared + `
uniform sampler3D vapor, detail;
uniform vec2 displacement[20];
uniform float opacity;
#if defined(ISLAND) || defined(DESERT)
uniform bool towardSun;
#endif
#ifdef READ_RAY
uniform vec2 probe;
#endif
uniform vec2 pixels;
float material(vec3 r,float a){
#ifdef ISLAND
  r*=vec3(.85,.94,.69);
  vec3 warp=vec3(texture(detail,r*.023).r,texture(detail,r*.027+.45).r,texture(detail,r*.034+.71).r)-.5;
  r+=1.25*warp;
  float grain=texture(detail,r*.063).r+.46*texture(detail,r*.152).r+.24*texture(detail,r*.325).r;
  return max(0.,a*(.93+1.21*(grain-.85))-.084)*opacity;
#else
  r.y+=.21*r.x;
  r*=vec3(1.,1.4,1.75);
  r+=.81*(vec3(texture(detail,r*.033).r,texture(detail,r*.036+.5).r,texture(detail,r*.04-.4).r)-.5);
  float grain=texture(detail,r*.045).r;
  grain+=.53*texture(detail,r*.113).r+.28*texture(detail,r*.269).r+.14*texture(detail,r*.67).r;
  return max(0.,a*(1.+2.72*(grain-1.))-.032)*opacity;
#endif
}
float mass(vec3 p){
  vec3 q=p.xzy/vec3(19.8,19.8,9.)+vec3(.51136,.51136,0.);
  vec4 air=texture(vapor,q);
  float a=air.r;
  if(a<.001)return 0.;
  float h=clamp(p.y/.45-.5,0.,18.999);
#ifdef COUPLED
  // Blend adjacent advected densities. Interpolating their cumulative
  // displacements instead would stretch one noise field without bound.
  vec3 r=p.xzy-air.gba;
  return mix(material(r-vec3(displacement[int(h)],0.),a),
    material(r-vec3(displacement[int(h)+1],0.),a),fract(h));
#else
  vec2 offset=mix(displacement[int(h)],displacement[int(h)+1],fract(h));
  return material(vec3(p.xz-offset,p.y),a);
#endif
}
void main(){
#ifdef READ_RAY
  vec2 image=probe;
  vec4 sampleData=vec4(0.);
#else
  vec2 image=uv;
#endif
  vec3 ray=skyDir(image);
#if defined(ISLAND) || defined(DESERT)
  if(towardSun){
    // This ray starts at the seat. An elevated cloud still evaluates
    // the direct beam from its own altitude in the ordinary sky pass.
    if(sun.y<0.){frag=vec4(0.);return;}
    ray=sun;
  }
#endif
  vec3 background=texture(clearLight,image).rgb;
  float c=dot(ray,sun);
  float sunspot=1.-smoothstep(.003,.008,length(ray-sun));
  background+=direct(0.,sun.y)*sunspot*19.;
  vec3 L=vec3(0);
  float T=1.;
  float maxDist=min(48.,9./max(.001,ray.y));
#ifdef READ_RAY
  float grain=texture(detail,vec3(image*pixels/64.,.13)).r;
#else
  float grain=texture(detail,vec3(gl_FragCoord.xy/64.,.13)).r;
#endif
  vec3 ambient=diffuse();
  for(int i=0;i<52;i++){
    float f=(float(i)+.415+.17*grain)/52.;
    float t=maxDist*f*(.28+.72*f);
    float ds=maxDist*(.28+1.44*f)/52.;
    vec3 p=ray*t;
    p.y+=dot(p.xz,p.xz)/(2.*R);
    if(p.y<.18) continue;
    float rho=mass(p);
    if(rho<.002) continue;
    float tau=0.;
    float mu=sun.y+dot(p.xz,sun.xz)/R;
    vec3 beam=direct(p.y,mu);
    for(int j=0;j<5;j++){
      float k=float(j);
      tau+=mass(p+sun*(.125+.144*k*k))*(.22+.24*k);
    }
    float trans=exp(-rho*ds);
    vec3 sky=ambient*(.29+.64*p.y/9.) + .12*background;
    vec3 bounce=direct(p.y+.65,mu+.014)*.026;
    vec3 lit=sky*(.64+.36*exp(-tau*.45))+bounce*exp(-tau*.38)
      +beam*(.66*phase(.58,c)+.034)*exp(-tau);
#ifdef ISLAND
    // Broad forward scattering and an approximation to repeated scattering
    // in optically thick, sunlit maritime cumulus.
    lit=sky*1.46+beam*(.13*exp(-tau*.19)+.102*exp(-tau*1.15));
#endif
    vec3 veil=exp(-(beta+.009*haze)*t);
    vec3 added=T*(1.-trans)*mix(background,lit,veil);
#ifdef READ_RAY
    if(i==int(gl_FragCoord.x)){
      int row=int(gl_FragCoord.y);
      sampleData=row==0?vec4(t,p.y,rho*ds,tau):
        row==1?vec4(beam,T):vec4(added,trans);
    }
#endif
    L+=added;
    T*=trans;
    if(T<.008) break;
  }
#ifdef READ_RAY
  frag=sampleData;
#else
  frag=vec4(L+T*background,T);
#endif
}`;
