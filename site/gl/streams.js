// Two diffuse hemispheres and a collimated sun. Radiance is flux / pi.
// The diffuse streams have |mu| = 1/2. See docs/cut.md for the transfer
// equation and experiments/cut.mjs for an independent integration.
export const albedo = .998, asymmetry = .69;
export const streams = `
const float omega=${albedo}, gDrop=${asymmetry};
const float aFlux=2.-omega*(1.+gDrop), bFlux=omega*(1.-gDrop);
const float kFlux=sqrt(aFlux*aFlux-bFlux*bFlux);

// Given incoming diffuse streams at BOTH faces, the emerging stream
// on either side is T times the opposite input plus R times its own.
// The last two components are solar contributions per unit normal beam.
vec4 slab(float optical,float mu){
  float e=exp(-kFlux*optical);
  float c=1.+e*e,s=(1.-e*e)/kFlux;
  float tr=2.*e/(c+aFlux*s),r=bFlux*s/(c+aFlux*s);
  float p=.5*(1.+gDrop*min(1.,2.*mu)),q=1.-p;
  float f=mu*omega/(1.-kFlux*kFlux*mu*mu);
  float d=-f*((1.+aFlux*mu)*p+bFlux*mu*q);
  float u=f*((1.-aFlux*mu)*q-bFlux*mu*p);
  float t=exp(-optical/mu);
  return vec4(tr,r,max(0.,d*(t-tr)-r*u*t),max(0.,u*(1.-tr*t)-r*d));
}
// The lower and upper slabs meet at the point being illuminated.
// Reflections between the two halves are summed to all orders.
void crossing(float total,float optical,float mu,vec3 skyIn,vec3 floorIn,vec3 beam,
              out vec3 down,out vec3 up,out vec3 localBeam){
  float cut=clamp(optical,0.,total);
  vec4 top=slab(cut,mu),base=slab(total-cut,mu);
  localBeam=beam*exp(-cut/mu);
  vec3 a=top.x*skyIn+top.z*beam;
  vec3 b=base.x*floorIn+base.w*localBeam;
  down=(a+top.y*b)/(1.-top.y*base.y);
  up=b+base.y*down;
}
`;
