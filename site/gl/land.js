import { shared } from './light.js';

export const landVertex = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 size,center;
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
    vec2 motion=texelFetch(joints,ivec2(i,0),0).rg;
    p=position+vec3(motion*member.z,0.);
    normal=vec3(0,1,0);pigment=member.x;
  } else {
    int i=gl_VertexID%513, j=gl_VertexID/513;
    vec4 r=texelFetch(relief,ivec2(i,j),0);
    p=vec3((float(i)-256.)/32.,r.r,float(j)/40.);
    normal=vec3(r.g,1.,r.b);
    pigment=r.a;
  }
  vec2 screen=vec2(p.x,p.y-eye)/size;
  gl_Position=vec4(2.*screen+(center*2.-1.)*p.z,.981*p.z-.6,p.z);
}`;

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
` + shared + `
void main(){
  vec3 env=texture(sky,vec2(.48,.37)).rgb*.38+diffuse()*.85;
  vec3 beam=direct(max(0.,p.y*.001),sun.y)*texture(sky,address(sun)).a;
  float t=1.-exp(-.006*max(0.,p.z-6.));
  vec3 fog=texture(sky,vec2(.5+p.x/(3.2*p.z),.015)).rgb;
  vec3 L;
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
  frag=vec4(mix(L,fog,t),p.z);
}`;
