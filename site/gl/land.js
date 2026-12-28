import { shared } from './light.js';
import { coastal, transport } from './marine.js';
import { chart } from './surface.js';

export const landVertex = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 size,center;
uniform vec3 sun;
uniform vec4 shadowFrame;
uniform float eye;
uniform sampler2D joints, finishes;
uniform bool mesh;
layout(location=0) in vec3 position;
layout(location=1) in vec3 member;
out vec3 p,normal;
out vec4 material;
` + chart + `
void main(){
  if(mesh) {
    vec4 joint=texelFetch(joints,ivec2(int(member.y),0),0);
    p=position+vec3(mix(joint.ba,joint.rg,member.z),0.);
    normal=vec3(0,1,0);
    material=texture(finishes,vec2((member.x+4.)/16.,.5));
  } else {
    int i=gl_VertexID%513, j=gl_VertexID/513;
    vec4 r=texelFetch(relief,ivec2(i,j),0);
    vec2 row=section(float(j));
    p=vec3((float(i)-256.)*row.y/256.,r.r,row.x);
    normal=vec3(r.g,1.,r.b);
    material=texelFetch(matter,ivec2(i,j),0);
  }
#ifdef CAST
  float h=p.y-shadowFrame.w;
  vec2 projected=p.xz-h*sun.xz/max(.05,sun.y);
  gl_Position=vec4((projected-shadowFrame.xy)/shadowFrame.z,-h/(6.*shadowFrame.z),1.);
  p.y=h;
#else
  vec2 screen=vec2(p.x,p.y-eye)/size;
  gl_Position=vec4(2.*screen+(center*2.-1.)*p.z,p.z-.24,p.z);
#endif
}`;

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
in vec4 material;
out vec4 frag;
uniform bool mesh;
uniform sampler3D detail;
uniform sampler2D sky;
uniform float eye,seaLevel;
` + shared + transport + coastal + `
void main(){
  vec3 plane=-cross(dFdx(p),dFdy(p));
  vec3 a=normalize(mesh && dot(plane,plane)>1.e-18?plane:normal);
  if(eye<0. && p.y<=seaLevel)discard;
  vec3 ambient=overcast();
  float thin=material.a;
  float cosine=dot(a,sun);
  float projected=max(0.,cosine)+thin*max(0.,-cosine);
  // Isotropic sky seen by the two sides of a plane. The material
  // specifies which fraction of the back illumination reaches the eye.
  float skyView=.5*(1.+a.y)+.5*thin*(1.-a.y);
  float wet=max(surf(p.xz).g,1.-smoothstep(-.09,.105,p.y-seaLevel));
  vec3 fill=ambient*skyView*(1.-.72*coveredSky(p));
  vec3 L=material.rgb*(fill+.31831*sunlight(p)*projected)*(1.-.51*wet);
  L+=wet*ambient*.054*pow(max(0.,a.y),6.);
  frag=vec4(L,p.z);
}`;
