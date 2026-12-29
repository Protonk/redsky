import { contactGrid, exposureAt, instrument } from './instrument.js';
import { Bearings } from './bearing.js';
import { header } from './gl/screen.js';
import { makeFilm, usesOil } from './studio.js';

// All coordinates in this module are image coordinates. Only incident
// RGB light, the image dimensions and the painting clock cross the easel.
const tone = `
uniform sampler2D light;
uniform float exposure;
vec3 see(vec2 p){
  vec3 L=texture(light,p).rgb*exposure;
  vec3 c=pow(L/(1.+L),vec3(.48));
  return clamp(c,0.,1.);
}`;
const tool = `
uniform vec2 grid;
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
vec2 jitter(vec2 i){
  return (vec2(hash(i),hash(i+39.))-.5)*.86;
}
const vec3 grey=vec3(.27,.62,.11);
`;
const sampleBrush = header + tone + tool + `
float y(vec2 p){return dot(see(p),grey);}
void main(){
  vec2 cell=floor(uv*grid);
  vec2 p=uv+jitter(cell)/grid;
  vec2 a=vec2(.84,0.);
  vec2 g=vec2(y(p+a/grid)-y(p-a/grid),y(p+a.yx/grid)-y(p-a.yx/grid));
  float contrast=length(g);
  vec2 v=normalize(vec2(g.y,-g.x)+vec2(.018,.001));
  if(v.x<0.) v=-v;
  float angle=atan(v.y,v.x);
  vec2 along=(.73+1.4*exp(-contrast*12.))*v/grid;
  vec2 across=vec2(-v.y,v.x)/grid*.31;
  vec3 body=see(p)*.53;
  body+=.15*see(p+.66*along+across)+.14*see(p-.55*along-across);
  body+=.1*see(p+along-across)+.08*see(p-along+across);
  float l=dot(body,grey);
  body=mix(vec3(l),body,1.04+.32*smoothstep(.13,.49,l));
  body=(body-.35)*1.09+.35;
  // Compress high chroma into the light end of the working palette.
  body=mix(body,vec3(.997,.981,.957),smoothstep(.89,1.17,max(body.r,max(body.g,body.b)))*.63);
  frag=vec4(body,angle/3.14159265+.5);
}`;
// The second reading has no meter, jitter or knowledge of the subject.
const centres = header + `
uniform sampler2D light;
void main(){frag=texture(light,uv);}`;
const depict = header + tool + `
uniform sampler2D film, direction;
#ifdef OIL
uniform sampler2D thickness;
uniform float raking;
#endif
uniform vec2 pixels;
uniform float grain;
void main(){
  vec2 xy=uv*grid;
  vec2 fl=floor(xy);
  vec3 rgb=vec3(0);
  float total=0.,impasto=0.;
  vec2 texel=1./grid;
  float pressure=hash(floor(uv*pixels));
  vec2 dx=vec2(.6,0.);
  float delta=length(texture(film,uv+dx*texel).rgb-texture(film,uv-dx*texel).rgb)+
    length(texture(film,uv+dx.yx*texel).rgb-texture(film,uv-dx.yx*texel).rgb);
  float edge=smoothstep(.055,.4,delta);
  vec2 drift=vec2(0.,.15*sin(4.*xy.x+2.*xy.y))+.16*(pressure-.5);
  // Soft anisotropic power cells. Thickness buys territory, distance is
  // measured along and across the brush, and several deposits can show.
  for(int j=-1;j<=1;j++)for(int i=-2;i<=2;i++){
    vec2 cell=fl+vec2(i,j);
    vec2 st=(cell+.5)*texel;
    vec4 coat=texture(film,st);
#ifdef OIL
    // Limit the growth of a site's footprint, without clipping its height.
    coat.a=log(1.+texture(thickness,st).r);
#endif
    float a=texture(direction,st).r*3.14159265-1.5708;
    float pick=hash(cell+7.);
    a+=.28*(pick-.5);
    vec2 t=vec2(cos(a),sin(a));
    vec2 d=xy-cell-.5-jitter(cell)+drift;
    float l=dot(d,t), b=dot(d,vec2(-t.y,t.x));
    float width=(.39+.36*pick)*(1.-.21*edge);
    float r=l*l*(.31+.94*edge)+b*b/(width*width);
    float drag=sin(b*18.+.8*l+8.*pick);
    float weight=exp2(-1.95*max(0.,r-.34*coat.a))*(1.+.23*drag);
    rgb+=weight*coat.rgb;
    total+=weight;
    impasto+=weight*coat.a*(.013*drag+.021*(pick-.5));
  }
  rgb/=max(.000001,total);
  float fibre=hash(vec2(floor(xy.y*3.),floor(xy.x*.23)))-.5;
  vec2 weave=cos(gl_FragCoord.xy*2.73);
#ifdef OIL
  vec2 dh=vec2(texture(thickness,uv+dx*texel).r-texture(thickness,uv-dx*texel).r,
               texture(thickness,uv+dx.yx*texel).r-texture(thickness,uv-dx.yx*texel).r);
  rgb+=grain*impasto/max(.000001,total)+raking*.025*dot(dh,vec2(.6,-.8))
       +grain*(.016*fibre+.032*(pressure-.5)+.005*weave.x*weave.y);
#else
  vec2 dh=vec2(texture(film,uv+dx*texel).a-texture(film,uv-dx*texel).a,
               texture(film,uv+dx.yx*texel).a-texture(film,uv-dx.yx*texel).a);
  rgb+=grain*(impasto/max(.000001,total)+.046*dot(dh,vec2(.6,-.8))
       +.016*fibre+.032*(pressure-.5)+.005*weave.x*weave.y);
#endif
  frag=vec4(rgb,1);
}`;

export class Painter {
  constructor(
    gpu,
    w,
    h,
    {
      mode = instrument.mode,
      budget,
      grain = instrument.grain,
      pitch,
      exposure = instrument.gain,
      hand = instrument.hand,
      bearing = usesOil(hand) ? instrument.bearing : 'point',
      reach = instrument.reach,
      temperature = instrument.studioTemperature,
      meterMode = instrument.meterMode,
      response = instrument.response,
      raking = instrument.raking,
      prime = instrument.prime,
    } = {},
  ) {
    this.gpu = gpu;
    this.pixels = [w, h];
    this.grid = contactGrid(w, h, pitch);
    [this.w, this.h] = this.grid;
    this.response = response;
    this.budget = budget;
    this.grain = grain;
    this.gain = exposure;
    this.hand = hand;
    this.bearing = bearing;
    this.reach = reach;
    this.temperature = temperature;
    this.meterMode = meterMode;
    this.raking = raking;
    this.prime = prime;
    this.preview = gpu.program(header + tone + 'void main(){frag=vec4(see(uv),1.);}');
    this.brush = gpu.program(sampleBrush);
    const oil = usesOil(hand);
    this.display = gpu.program(oil ? depict.replace(header, header + '#define OIL\n') : depict);
    if (oil) this.thickness = gpu.texture(this.w, this.h, null, 'R16F');
    this.meter = gpu.program(
      header + `
      uniform sampler2D light;
      void main(){
        float l=0.;
        for(int j=0;j<4;j++) for(int i=0;i<4;i++){
          vec2 p=uv+(vec2(i,j)-1.5)/vec2(80,56);
          l+=log(.000001+dot(texture(light,p).rgb,vec3(.27,.62,.11)));
        }
        frag=vec4(l/16.,0.,0.,1.);
      }
    `,
    );
    this.probes = gpu.target(20, 14);
    this.impressions = gpu.target(this.w, this.h, 'RGBA8');
    if (bearing === 'bundle') {
      this.bearings = new Bearings(this.w, this.h);
      this.centres = gpu.program(centres);
      this.sites = gpu.target(this.w, this.h);
    } else if (bearing !== 'point') throw RangeError('Unknown brush bearing');
    this.texture = gpu.texture(this.w, this.h, null, 'RGBA8');
    this.direction = gpu.texture(this.w, this.h, null, 'R8');
    this.reset(mode);
  }
  reset(mode) {
    this.key = null;
    this.film = this.fresh(mode, this.budget);
  }
  fresh(mode, budget) {
    return makeFilm(this.w, this.h, mode, budget, this.hand, this.temperature, this.reach, this.prime);
  }
  measure(light) {
    const { gpu } = this;
    gpu.draw(this.meter, this.probes, { light });
    const values = gpu.read(this.probes);
    let sum = 0;
    for (let i = 0; i < values.length; i += 4) sum += values[i];
    return this.gain * exposureAt(Math.exp(sum * 4 / values.length), this.response);
  }
  expose(light, dt) {
    const value = this.measure(light), reading = value / this.gain;
    if (this.key === null || this.meterMode === 'instant') this.key = reading;
    else if (this.meterMode === 'slow') {
      this.key *= Math.exp(-Math.expm1(-dt / 480) * Math.log(reading / this.key));
    }
    return this.meterMode === 'instant' ? value : this.key * this.gain;
  }
  reading(light) {
    return this.meterMode === 'instant' || this.key === null ? this.measure(light) : this.gain * this.key;
  }
  reference(light, exposure = this.reading(light)) {
    this.gpu.draw(this.preview, null, { light, exposure });
  }
  sample(light, exposure = this.reading(light)) {
    this.gpu.draw(this.brush, this.impressions, { light, exposure, grid: this.grid });
    return this.bearings ? this.turn(light) : this.gpu.read(this.impressions);
  }
  // Study VIII can supply the same Point impression to both hands.
  // In ordinary use issue both draws before waiting for either result.
  turn(light, original) {
    const { gpu, centres, sites, bearings, impressions } = this;
    gpu.draw(centres, sites, { light });
    const point = original ?? gpu.read(impressions);
    const samples = bearings.turn(gpu.read(sites), point);
    // Record the actual proposal, including the bearing that reaches the oil.
    gpu.upload(impressions, samples);
    return samples;
  }
  paint(light, dt, stage = -1) {
    const samples = this.sample(light, this.expose(light, dt));
    this.film.apply(samples, dt, stage);
    this.show();
  }
  show() {
    const { gpu, grid, grain, pixels, direction } = this;
    gpu.upload(this.texture, this.film.color);
    gpu.upload(direction, this.film.direction);
    if (this.thickness) gpu.upload(this.thickness, this.film.height);
    gpu.draw(this.display, null, {
      film: this.texture,
      grid,
      direction,
      pixels,
      grain,
      thickness: this.thickness,
      raking: this.raking,
    });
  }
}
