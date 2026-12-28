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
