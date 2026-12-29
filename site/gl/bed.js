import { hemisphere, scatteringRatio, waterIndex } from '../immersion.js';

// Clear-water absorption in m^-1 at 650, 550 and 450 nm, as in Study VI.
const loss = [.340, .0565, .00922];
const angular = hemisphere();
const table = Array.from({ length: 13 }, (_, k) => loss.map((a) => angular(.05 * k, a)));
function series(key) {
  return table.map((row) => 'vec3(' + row.map((v) => v[key].toFixed(9)).join(',') + ')').join(',\n');
}

// Table of diffuse passage and internal return. Each band integrates the
// same two parts of the hemisphere on either side of the critical angle.
// Linear interpolation at 5 cm intervals over the 54 cm search depth.
export const mineral = `
const float waterIndex=${waterIndex};
const vec3 loss=vec3(${loss.join(',')});
float fresnel(float mu){
  float q=sqrt(waterIndex*waterIndex-1.+mu*mu);
  vec2 t=mu*vec2(1.,waterIndex*waterIndex);
  vec2 r=(t-q)/(t+q);
  return .5*dot(r,r);
}
vec3 wetGrain(vec3 dry,float saturation){
  vec3 a=1.-dry;
  vec3 k=a*a/max(vec3(1.e-10),2.*dry*mix(1.,${scatteringRatio(1)},saturation));
  return 1./(1.+k+sqrt(k*(k+2.)));
}
vec3 bedLight(vec3 dry,vec3 a,vec3 n,vec3 ambient,vec3 beam,float depth,float path,float focus){
  const vec3 inward[13]=vec3[13](${series('sky')});
  const vec3 back[13]=vec3[13](${series('back')});
  float q=clamp(depth*20.,0.,11.999);
  int j=int(q);
  vec3 sky=mix(inward[j],inward[j+1],fract(q));
  vec3 turn=mix(back[j],back[j+1],fract(q));
  float mu=clamp(dot(sun,n),0.,1.);
  vec3 down=refract(-sun,n,1./waterIndex);
  float cosine=max(.001,-dot(down,n));
  vec3 beamIn=beam*((1.-fresnel(mu))*mu*focus*max(0.,dot(-down,a))/
      (3.14159265*waterIndex*waterIndex*cosine))*exp(-loss*depth/cosine);
  vec3 rock=wetGrain(dry,1.);
  return rock*(ambient*sky*(.5+.5*a.y)+beamIn)*exp(-loss*path)/(1.-rock*turn);
}
`;
