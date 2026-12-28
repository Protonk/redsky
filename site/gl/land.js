import { shared } from './light.js';
import { hills } from './flor.js';
import { coastal } from './marine.js';

export const landVertex = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 size,center;
#ifdef CAST
uniform vec3 sun;
#endif
uniform float eye;
uniform sampler2D joints, relief;
uniform bool wood;
layout(location=0) in vec3 position;
layout(location=1) in vec3 member;
out vec3 p,normal;
out float pigment;
void main(){
  if(wood) {
    int i=int(member.y);
    vec4 joint=texelFetch(joints,ivec2(i,0),0);
#ifdef DESERT
    p=position+vec3(mix(joint.ba,joint.rg,member.z),0.);
#else
    p=position+vec3(joint.rg*member.z,0.);
#endif
    normal=vec3(0,1,0);pigment=member.x;
  } else {
    int i=gl_VertexID%513, j=gl_VertexID/513;
    vec4 r=texelFetch(relief,ivec2(i,j),0);
    p=vec3((float(i)-256.)/32.,r.r,float(j)/40.);
#ifdef DESERT
    p.z=90.*exp2(5.*float(j)/512.);
    p.x=(float(i)-256.)*p.z/160.;
#elif defined(ISLAND) || defined(MARINE)
    float reach=pow(max(0.,(float(j)-320.)/192.),2.);
    p.x*=1.+5.*reach;
    p.z+=36.*reach;
#endif
    normal=vec3(r.g,1.,r.b);
    pigment=r.a;
  }
#ifdef CAST
#ifdef DESERT
  float elevation=p.y-eye+.40;
  vec2 projected=p.xz-elevation*sun.xz/max(.15,sun.y);
  gl_Position=vec4((projected-vec2(0.,.68))/vec2(1.36,.87),-elevation,1.);
  p.y=elevation;
#else
  vec2 projected=p.xz-p.y*sun.xz/max(.05,sun.y);
  gl_Position=vec4(2.*(projected+vec2(4,0))/vec2(16,22)-1.,-p.y/18.,1.);
#endif
#else
  vec2 screen=vec2(p.x,p.y-eye)/size;
#ifdef DESERT
  gl_Position=vec4(2.*screen+(center*2.-1.)*p.z,p.z-.25,p.z);
#else
  gl_Position=vec4(2.*screen+(center*2.-1.)*p.z,.981*p.z-.6,p.z);
#endif
#endif
}`;

// At each point on the horizontal plane keep the highest intercepted
// surface along the solar ray. Moving joints participate in both passes.
export const shadowFragment = `#version 300 es
precision highp float;
in vec3 p;
out vec4 frag;
void main(){frag=vec4(p.y,0.,0.,1.);}`;

export const landFragment = `#version 300 es
precision highp float;
precision highp sampler3D;
precision highp sampler2D;
in vec3 p,normal;
in float pigment;
out vec4 frag;
uniform bool wood;
uniform sampler3D detail;
uniform sampler2D sky;
#ifdef MARINE
uniform float eye;
#endif
#ifdef DESERT
uniform sampler2D solarPath;
uniform sampler3D fogField;
#endif
#ifdef ISLAND
uniform sampler2D solarPath, shadowMap;
float shadeAt(vec2 uv,float height){
  float covered=texture(shadowMap,uv).r-height;
  return smoothstep(.042,.11,covered);
}
#endif
` + shared + coastal + hills + `
void main(){
  vec3 env=texture(sky,vec2(.48,.37)).rgb*.38+diffuse()*.85;
  vec3 beam=direct(max(0.,p.y*.001),sun.y)*texture(sky,address(sun)).a;
  float t=1.-exp(-.006*max(0.,p.z-6.));
  vec3 fog=texture(sky,vec2(.5+p.x/(3.2*p.z),.015)).rgb;
  vec3 L;
#ifdef DESERT
  if(eye<0. && p.y<=0.)discard;
  L=desertLight();
  t=0.;
#elif defined(MARINE)
  if(eye<0. && p.y<=0.)discard;
  vec3 skyLight=overcast();
  t=0.; // Integrate the actual view path once in the water pass.
  if(wood){
    vec3 albedo;
    if(pigment>=3.)albedo=vec3(.016,.014,.019)+vec3(.37)*pow(pigment-3.,2.);
    else if(pigment>2.)albedo=vec3(.56,.255,.009)*(.31+pigment-2.);
    else if(pigment<-1.)albedo=vec3(.076,.067,.043)*pow(-pigment-1.,1.5);
    else if(pigment<0.)albedo=vec3(.055,.032,.019)*(-pigment);
    else albedo=vec3(.036,.057,.006)*pow(pigment,1.65);
    L=albedo*skyLight*vec3(.97,.82,.64);
  }else{
    vec3 a=normalize(normal);
    float grain=texture(detail,p*.29).r;
    float fleck=texture(detail,p*.14).r;
    float soil=smoothstep(.66,.91,p.y-.092*p.z+.91+.14*fleck)*smoothstep(.47,.95,a.y);
    float inland=.624*p.z-4.26-p.x;
    float earthDepth=smoothstep(.18,.57,inland+.18*fleck);
    soil=max(soil,earthDepth*smoothstep(.28,.72,a.y));
    float grit=texture(detail,p*.042).r+.31*grain+.34*fleck;
    vec3 earth=vec3(.143,.076,.04)*(.16+.58*grit);
    float oxide=texture(detail,p*.018).r;
    earth*=.39+.91*oxide+.24*grain;
    float cap=p.y-.084*(p.z-10.)+.053*p.x;
    earth*=mix(1.,.61+.61*smoothstep(.64,1.02,cap),earthDepth);
    earth*=1.+.55*a.z*earthDepth;
    vec3 rock=shale(p,pigment);
    rock*=.31+1.16*oxide+.23*fleck;
    float seam=texture(detail,vec3(p.x*.015,(p.y-pigment)*.18,.02*p.z)).r;
    rock*=.49+.67*smoothstep(.24,.46,seam);
    vec3 albedo=mix(rock,earth,soil);
    float wet=max(surf(p.xz).g,1.-smoothstep(-.09,.105,p.y+.052*grain));
    float ambient=.045+.76*max(0.,a.y)+.10*max(0.,a.x);
    float shelter=.43+.57*smoothstep(-.21,.49,p.y+.35*fleck);
    L=skyLight*albedo*ambient*shelter*(1.-.54*wet);
    L+=wet*skyLight*.054*pow(max(0.,a.y),6.);
  }
#elif defined(ISLAND)
  // Sunlight filtered by the column along the off-camera solar direction.
  vec3 key=direct(0.,sun.y)*(.16+.84*texture(solarPath,vec2(.5)).a);
  vec3 fill=texture(sky,vec2(.36,.34)).rgb*1.78+diffuse()*.82;
  vec2 shadowUV=(p.xz-p.y*sun.xz/max(.05,sun.y)+vec2(4,0))/vec2(16,22);
  float cover=0.;
  if(all(greaterThan(shadowUV,vec2(0))) && all(lessThan(shadowUV,vec2(1)))){
    vec2 edge=vec2(.0013,0.);
    cover=.25*(shadeAt(shadowUV+edge,p.y)+shadeAt(shadowUV-edge,p.y)
      +shadeAt(shadowUV+edge.yx,p.y)+shadeAt(shadowUV-edge.yx,p.y));
  }
  if(wood){
    float v=abs(pigment);
    vec3 bark=mix(vec3(.078,.053,.041),vec3(.48,.39,.261),smoothstep(.35,2.12,v));
    vec3 leaf=mix(vec3(.012,.047,.018),vec3(.21,.31,.036),smoothstep(.44,2.3,v));
    vec3 albedo=pigment<0.?bark:leaf;
    float exposed=clamp(.10+.39*v+.09*texture(detail,p*.16).r,0.,1.);
    L=albedo*(fill*.66+key*.34*exposed*(1.-.84*cover))*(.33+.51*v);
    t*=.59;
  }else{
    vec3 a=normalize(normal);
    vec3 q=p*vec3(1.,1.8,1.);
    float noise=texture(detail,q*.035).r+.54*texture(detail,q*.14).r+.3*texture(detail,q*.61).r;
    float porosity=texture(detail,q*.35).r;
    float sand=smoothstep(.05,.86,pigment);
    float lichen=texture(detail,p*.024).r;
    vec3 reef=mix(vec3(.054,.042,.038),vec3(.194,.173,.098),lichen);
    reef*=.24+.87*noise;
    reef+=vec3(.41,.345,.22)*smoothstep(.76,.98,porosity);
    if(pigment<-.1)reef=vec3(.41,.35,.22)*noise;
    vec3 beach=vec3(.87,.70,.528)*(.93+.077*noise);
    float grains=texture(detail,q*vec3(.35,.17,.25)).r;
    float grit=smoothstep(.73,.955,grains)*smoothstep(.35,.91,porosity);
    float dune=texture(detail,p*.016).r;
    beach*=.95+.1*dune;
    // Shell fragments, seaweed and drying sand at the high-water mark.
    float speck=texture(detail,q*vec3(.115,.081,.18)).r;
    float dry=1.-smoothstep(.061,.142,p.y);
    beach*=1.-.34*dry*(.57+.43*dune);
    beach*=1.-.79*smoothstep(.73,.93,speck)*smoothstep(.35,.76,grains);
    float flotsam=texture(detail,vec3(p.x*.164,p.z*.29,.6)).r;
    beach*=1.-.82*smoothstep(.792,.87,flotsam)*smoothstep(.42,.68,noise);
    beach*=1.-grit*.79;
    float wrack=smoothstep(2.41,4.63,p.x);
    beach*=1.-wrack*(.23+.47*texture(detail,p*.12).r);
    float shadow=1.-.94*cover;
    vec3 albedo=mix(reef,beach,sand);
    float directSun=mix(max(0.,dot(sun,a)),max(.0,sun.y),sand);
    L=albedo*(fill*(.33+.55*a.y)*(1.-.41*cover)+.35*directSun*key*shadow);
    if(pigment<-.1)L*=.68;
    t*=.52;
  }
#else
  if(wood){
    float v=abs(pigment)*(.56+.44*smoothstep(.2,6.,p.y));
    vec3 albedo=pigment<0.?vec3(.107,.074,.062):vec3(.067,.114,.089);
    L=albedo*v*(env+.06*beam);
    if(pigment>1.94){
      float grain=texture(detail,p*.047).r+.55*texture(detail,p*.15).r;
      float facet=abs(normalize(cross(dFdx(p),dFdy(p))).y);
      float value=(.021+.13*facet)*(.45+grain)*(.5+max(0.,pigment-2.6));
      L=vec3(.94,.84,.77)*env*value;
    }
    t*=.91;
  }else{
    vec3 q=p*vec3(1.,1.8,1.1);
    float n=texture(detail,q*.024).r+.5*texture(detail,q*.11).r+.25*texture(detail,q*.38).r;
    float vein=texture(detail,vec3(p.x*.052, p.y*.15-p.x*.025+p.z*.062, p.z*.014)).r;
    vec3 a=normalize(normal);
    float i=dot(a,normalize(vec3(-.18,.75,.35)));
    float wet=1.-smoothstep(-.02,.19,p.y+.09*n-.07);
    vec3 stone=mix(vec3(.064,.058,.079),vec3(.31,.22,.151),smoothstep(.32,1.48,n+.36*pigment));
    stone*=.66+.44*vein;
    stone+=vec3(.18,.14,.095)*smoothstep(.86,.95,vein);
    stone+=vec3(.10,.12,.062)*smoothstep(1.07,1.32,n)*smoothstep(.08,.4,p.y);
    L=stone*(env*(.24+.84*max(0.,i))+.31*beam*max(0.,dot(a,sun)));
    L+=wet*pow(max(0.,a.y),7.)*env*.18;
    L*=.83+.17*smoothstep(-.2,.2,p.y);
    float barnacle=texture(detail,p*1.19).r;
    L+=env*vec3(.31,.28,.22)*smoothstep(.65,.94,barnacle)*wet*smoothstep(.36,.9,vein);
  }
#endif
  frag=vec4(mix(L,fog,t),p.z);
}`;
