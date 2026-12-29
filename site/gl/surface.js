// Both visible relief and refracted bed hits address the same chart.
// Invert the quadratic tail with the rationalised positive root.
export const chart = `
uniform vec4 depthChart;
uniform vec3 widthChart;
uniform sampler2D relief, matter;
vec2 section(float j){
  float v=max(0.,j-depthChart.z);
  float extra=depthChart.w*v*v;
  float d=depthChart.y*j+extra;
  return vec2(depthChart.x+d,widthChart.x+widthChart.y*d+widthChart.z*extra);
}
vec2 chartAt(vec2 xz){
  float d=xz.y-depthChart.x;
  float v=max(0.,d-depthChart.y*depthChart.z);
  float j=min(d/depthChart.y,depthChart.z)+2.*v/(depthChart.y+sqrt(depthChart.y*depthChart.y+4.*depthChart.w*v));
  return (vec2(256.+256.*xz.x/section(j).y,j)+.5)/513.;
}
`;

// Shared by the public water pass and a close survey of the pool.
// pool holds height, still depth and the signed surface displacement.
export const poolGrid = `vec2 basin(vec2 xz) {return (xz-poolShift-vec2(-2.56,2.))/vec2(5.12,3.2);}
vec4 waterAt(vec2 xz){return texture(pool,basin(xz));}
vec2 gradient(vec2 p) {
  vec2 h=vec2(.047,0.);
  return vec2(waterAt(p+h).r-waterAt(p-h).r,waterAt(p+h.yx).r-waterAt(p-h.yx).r)/.094;
}
`;

// With p in world coordinates. Keep the slope and the curvature
// together so the two views cannot advect their short waves differently.
export const poolSlopes = `  vec4 fluid=waterAt(p.xz);
  vec2 base=gradient(p.xz), s=base;
  mat2 curvature=mat2(0.);
  for(int i=0;i<8;i++){
    vec4 mode=ripples[i];
    float a=dot(p.xz-fluid.ba,mode.xy)+mode.w;
    float amp=mode.z*smoothstep(.025,.11,fluid.g);
    s+=mode.xy*amp*sin(a);
    curvature+=outerProduct(mode.xy,mode.xy)*amp*cos(a);
  }
`;
