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
