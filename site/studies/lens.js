import { random } from '../math.js';
import { weathered } from './shale.js';
import { poolGrid, poolSlopes } from '../gl/surface.js';
import { header } from '../gl/screen.js';
import { hemisphere, scatteringRatio, soaked, waterIndex } from '../immersion.js';
import { passage } from '../refraction.js';
import { nx, nz } from '../pool.js';
import { incident, losses, shelfSample } from './section.js';

// Survey a fixed square in world space. Columns run east, rows seaward.
export const extent = 2.4, origin = [-1.35, 3.74], count = 481;
export const camera = { x: -.29, z: 4.82, height: .73, tangent: .60, span: 1.6 };
const pitch = extent / (count - 1);

// The eye follows an arc about the same point on the still surface.
// Keep that point centred and the same patch of water at the far
// edge of the picture. The field narrows as the eye gets lower.
export function seat(height) {
  if (!(height >= .27 && height <= camera.height)) throw RangeError('Outside the survey');
  const { height: h, tangent, span } = camera;
  const distance = Math.hypot(h, h * tangent);
  const back = Math.sqrt(distance ** 2 - height ** 2);
  const half = span * 9 / 32;
  const far = distance ** 2 * half / (h - half * h * tangent);
  const scale = (distance ** 2 + far * h * tangent) / (distance ** 2 + far * back);
  return { ...camera, height, tangent: back / height, span: span * height / h * scale };
}

// An eight-azimuth horizon quadrature of max(0,normal · direction)
// over the visible upper hemisphere. Integrate elevation analytically.
function visible(height, x, z) {
  const at = (i, j) =>
    height[Math.min(count - 1, Math.max(0, x + i)) + count * Math.min(count - 1, Math.max(0, z + j))];
  const h = at(0, 0);
  const a = (at(-1, 0) - at(1, 0)) / (2 * pitch), b = (at(0, -1) - at(0, 1)) / (2 * pitch);
  let sum = 0;
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      if (!i && !j) continue;
      const d = i * j ? Math.SQRT2 : 1, u = (i * a + j * b) / d;
      let slope = Math.max(0, -u);
      for (let m = 1; m <= 64; m *= 2) slope = Math.max(slope, (at(i * m, j * m) - h) / (m * d * pitch));
      const sin2 = 1 / (1 + slope * slope);
      sum += sin2 + u * (Math.atan2(1, slope) - slope * sin2);
    }
  }
  return Math.max(0, Math.min(1, sum / (8 * Math.hypot(1, a, b))));
}

function survey(sample) {
  const height = new Float32Array(count ** 2);
  const dry = new Float32Array(4 * count ** 2), damp = new Float32Array(dry.length);
  for (let j = 0; j < count; j++) {
    for (let i = 0; i < count; i++) {
      const k = i + count * j;
      const [y, colour] = sample(origin[0] + i * pitch, origin[1] + j * pitch);
      height[k] = y;
      // A recent retreat left the pores full to 15 mm above still water.
      // Use the same initial saturation in both drained and filled trials.
      const ratio = scatteringRatio(Math.exp(-Math.max(0, y - .015) / .023));
      for (let b = 0; b < 3; b++) {
        const r = Math.min(1, Math.max(0, colour[b]));
        dry[4 * k + b] = r;
        damp[4 * k + b] = soaked(r, ratio);
      }
    }
  }
  for (let k = 0; k < height.length; k++) {
    const v = visible(height, k % count, Math.floor(k / count));
    dry[4 * k + 3] = damp[4 * k + 3] = v;
  }
  return { height, dry, damp };
}

// Depth in millimetres. Equal diffuse radiance in every water direction
// is the local closure for the repeated exchange with the interface.
function reservoir(gpu, loss) {
  const integral = hemisphere();
  const rows = new Float32Array(4 * 401 * 2);
  for (let d = 0; d <= 400; d++) {
    for (let b = 0; b < 3; b++) {
      const { sky, back } = integral(d * .001, loss[b]);
      rows[4 * d + b] = sky;
      rows[4 * (401 + d) + b] = back;
    }
  }
  return gpu.texture(401, 2, rows);
}

const coordinates = `
uniform vec2 start;
uniform float span;
vec2 chart(vec2 xz) {
  return ((xz-start)/span*${(count - 1).toFixed(1)}+.5)/${count.toFixed(1)};
}
`;
const surface = header + coordinates + `
uniform sampler2D pool;
uniform vec2 poolShift;
uniform vec4 ripples[8];
` + poolGrid + `
void main(){
  vec3 p=vec3(start.x+span*uv.x,0.,start.y+span*uv.y);
` + poolSlopes + `
  frag=vec4(s,fluid.r,fluid.g);
}`;

// Project the *bed mesh* forward. For each submerged vertex solve the
// two tangential components of Snell's law by fixed-point iteration
// at the exit face. No stepping down a sightline to find the bed.
const projection = `
uniform vec3 eye;
uniform vec2 axis,windowSize;
uniform float offset;
vec3 project(vec3 p){
  vec3 r=p-eye;
  float depth=dot(vec2(-r.y,r.z),axis);
  return vec3((vec2(r.x,dot(r.yz,axis.yx))+vec2(offset*depth,0.))/windowSize,depth);
}
`;
const vertex = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
` + coordinates + projection + `
uniform sampler2D heightMap, surface;
uniform int state;
uniform bool mirror;
uniform float index;
out vec3 ground,exitPoint;
out vec2 slope;
void main(){
  int i=gl_VertexID%${count}, j=gl_VertexID/${count};
  vec2 xz=start+span*vec2(i,j)/${(count - 1).toFixed(1)};
  ground=vec3(xz.x,texelFetch(heightMap,ivec2(i,j),0).x,xz.y);
  vec3 apparent=ground;
  slope=vec2(0.);
  exitPoint=vec3(xz.x,0.,xz.y);
  if(mirror)apparent.y=-apparent.y;
  else if(state>=2 && ground.y<.01){
    vec2 s=xz;
    float h=0.;
    for(int k=0;k<4;k++){
      vec3 wave=state==3?textureLod(surface,(s-start)/span,0.).xyz:vec3(0.);
      h=wave.z;
      slope=wave.xy;
      vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
      vec3 down=normalize(vec3(s.x,h,s.y)-eye);
      vec3 leg=refract(down,n,1./index);
      s=xz+max(0.,h-ground.y)*leg.xz/leg.y;
    }
    exitPoint=vec3(s.x,h,s.y);
    if(ground.y<h)apparent=exitPoint+(exitPoint-eye)*((h-ground.y)/(index*(eye.y-h)));
  }
  vec3 screen=project(apparent);
  gl_Position=vec4(2.*screen.xy,screen.z-.06,screen.z);
}`;
const material = `
in vec3 ground,exitPoint;
in vec2 slope;
out vec4 frag;
uniform sampler2D mineral;
uniform vec3 ambient;
uniform bool fine;
uniform sampler2D fragments;
vec4 mineralAt(vec3 p){
  vec4 c=texture(mineral,chart(p.xz));
  if(fine){
    // Finer grains below the mesh pitch. Average them away when
    // foreshortening puts several grains into one picture sample.
    vec2 uv=vec2(.91*p.x-.39*p.z-p.y,.39*p.x+.91*p.z);
    vec2 a=uv*vec2(1.3,.36);
    vec2 b=p.xz*vec2(1.27,1.61);
    vec2 chip=texture(fragments,a).rg-.5;
    vec2 grit=texture(fragments,b).ba-.5;
    float coarse=1.-smoothstep(.003,.013,max(fwidth(a.x),fwidth(a.y)));
    float small=1.-smoothstep(.002,.008,max(fwidth(b.x),fwidth(b.y)));
    float mixS=1.+coarse*(.40*chip.x+.22*chip.y)+small*(.52*grit.x+.30*grit.y);
    c.rgb=min(c.rgb*mixS,vec3(1.));
  }
  return c;
}
`;
const precision = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
`;
const rim = precision + coordinates + material + `
void main(){
  if(ground.y<=0.)discard;
  vec4 rock=mineralAt(ground);
  frag=vec4(rock.rgb*ambient*rock.a,ground.z);
}`;

const image = precision + coordinates + projection + material + `
uniform sampler2D reflected,sky,integral,fresnel;
uniform vec3 loss;
uniform int state,reading;
vec3 reflection(vec3 ray, vec3 pos){
  float a=atan(-ray.x,max(.00001,ray.y))/3.14159265+.5;
  vec3 L=texture(sky,vec2(a,.5)).rgb;
  // A reflected view of the dry relief, projected from below the
  // mean surface. Correct parallax once using its measured depth.
  vec3 v=vec3(ray.x,-ray.y,ray.z);
  vec3 m=project(eye+v);
  vec2 st=.5+m.xy/m.z;
  for(int j=0;j<2;j++){
    if(any(lessThan(st,vec2(0)))||any(greaterThanEqual(st,vec2(1))))return L;
    // Interpolating the bank's depth with empty sky would create
    // bright pinholes along the reflecting edge.
    vec4 hit=texelFetch(reflected,ivec2(st*vec2(textureSize(reflected,0))),0);
    // Zero marks sky. At the contact line a valid mirrored point
    // can round to the same depth as the surface in the half float.
    if(hit.a<=0.||v.z<=0.)return L;
    if(j==1)return hit.rgb;
    vec3 w=vec3(pos.x,-pos.y,pos.z)+v*(hit.a-pos.z)/v.z;
    m=project(w);
    st=.5+m.xy/m.z;
  }
  return L;
}
void main(){
  vec4 rock=mineralAt(ground);
  float h=max(0.,exitPoint.y-ground.y);
  vec3 L=rock.rgb*ambient*rock.a;
  float F=0.;
  if(state>=2 && h>0.){
    vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
    vec3 d=normalize(exitPoint-eye);
    float u=clamp(-dot(d,n),0.,1.);
    F=texture(fresnel,vec2((.5+1024.*u)/1025.,.5)).x;
    float t=(h*1000.+.5)/401.;
    vec3 inward=texture(integral,vec2(t,.25)).rgb;
    vec3 back=texture(integral,vec2(t,.75)).rgb;
    vec3 bed=rock.rgb*inward/(1.-rock.rgb*back);
    vec3 through=bed*ambient*rock.a*exp(-loss*length(exitPoint-ground));
    L=mix(through,reflection(reflect(d,n),exitPoint),F);
  }
  frag=reading==1?vec4(ground,state>=2?h:0.):vec4(L,1.);
}`;

function field(gpu, record) {
  const data = new Float32Array(4 * record.samples.length / 3);
  for (let j = 0; j < record.samples.length; j++) data[4 * Math.floor(j / 3) + j % 3] = record.samples[j];
  const weights = incident(record, 2);
  const transmission = Float32Array.from(
    { length: 1025 },
    (_, i) => 1 - passage(1, waterIndex, Math.sqrt(1 - (i / 1024) ** 2)),
  );
  return {
    sky: gpu.texture(data.length / 4, 1, data),
    ambient: [0, 1, 2].map((b) => weights[b] + weights[b + 3]),
    fresnel: gpu.texture(1025, 1, transmission, 'R16F'),
  };
}

function mesh(gpu) {
  const g = gpu.gl, ibo = gpu.create('Buffer'), vao = gpu.create('VertexArray');
  g.bindVertexArray(vao);
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, ibo);
  const cells = new Uint32Array((count - 1) ** 2 * 6);
  let k = 0;
  for (let j = 0; j < count - 1; j++) {
    for (let i = 0; i < count - 1; i++) {
      const a = i + j * count;
      cells.set([a, a + 1, a + count, a + 1, a + count + 1, a + count], k);
      k += 6;
    }
  }
  g.bufferData(g.ELEMENT_ARRAY_BUFFER, cells, g.STATIC_DRAW);
  g.bindVertexArray(null);
  return () => {
    g.bindVertexArray(vao);
    g.drawElements(g.TRIANGLES, cells.length, g.UNSIGNED_INT, 0);
    g.bindVertexArray(null);
  };
}

export class Lens {
  constructor(gpu, w, h, sample, record) {
    this.gpu = gpu;
    this.draw = mesh(gpu);
    this.wave = gpu.program(surface);
    this.rim = gpu.program(rim, vertex);
    this.image = gpu.program(image, vertex);
    this.light = gpu.target(w, h, 'RGBA16F', true);
    this.site = gpu.target(w, h, 'RGBA32F', true);
    this.poolData = new Float32Array(nx * nz * 4);
    this.sample = sample;
    this.sources = new Map();
    const { height, dry, damp } = survey(weathered(sample, record.seed));
    this.dry = gpu.texture(count, count, dry);
    this.damp = gpu.texture(count, count, damp);
    this.medium = Object.fromEntries(Object.entries(losses).map(([k, v]) => [k, reservoir(gpu, v)]));
    const rng = random(record.seed + 301);
    this.env = {
      fine: true,
      fragments: gpu.texture(
        512,
        512,
        Uint8Array.from({ length: 512 * 512 * 4 }, () => rng() * 256),
        'RGBA8',
        0,
        true,
      ),
      ...field(gpu, record),
      start: origin,
      span: extent,
      index: waterIndex,
      heightMap: gpu.texture(count, count, height, 'R32F'),
      surface: gpu.target(count - 1, count - 1),
      pool: gpu.texture(nx, nz),
      reflected: gpu.target(w, h, 'RGBA16F', true),
    };
    this.heights = height;
    this.sources.set('fine', { height, heightMap: this.env.heightMap, dry: this.dry, damp: this.damp });
    this.place(0);
  }
  stone(kind, terrain) {
    if (!this.sources.has(kind)) {
      // Change just the reflectance between the two unweathered
      // trials. Sampling height more coarsely would also move the lip.
      const read = kind === 'coarse'
        ? (x, z) => [this.sample(x, z)[0], shelfSample(terrain, x, z)[1]]
        : this.sample;
      const { height, dry, damp } = survey(read);
      const g = this.gpu;
      this.sources.set(kind, {
        height,
        heightMap: g.texture(count, count, height, 'R32F'),
        dry: g.texture(count, count, dry),
        damp: g.texture(count, count, damp),
      });
    }
    const source = this.sources.get(kind);
    this.heights = source.height;
    this.env.heightMap = source.heightMap;
    this.dry = source.dry;
    this.damp = source.damp;
    this.env.fine = kind === 'fine';
    this.prepared = false;
  }
  get terrain() {
    return { origin, pitch, count, at: (i, j) => this.heights[i + j * count] };
  }
  place(shift, view = camera) {
    const { height, tangent, x, z, span } = view;
    const { w, h } = this.light, env = this.env;
    const cos = 1 / Math.hypot(1, tangent);
    env.eye = [x + shift, height, z - height * tangent];
    env.axis = [cos, cos * tangent];
    env.windowSize = [span, span * h / w];
    env.offset = shift * cos / height;
    this.prepared = false;
  }
  waves(pool) {
    const { env, gpu, poolData: data } = this;
    for (const i of pool.wet) {
      data[i * 4] = pool.eta[i];
      data[i * 4 + 1] = pool.depth[i];
      data[i * 4 + 2] = pool.driftX[i];
      data[i * 4 + 3] = pool.driftZ[i];
    }
    gpu.upload(env.pool, data);
    gpu.draw(this.wave, env.surface, { ...env, poolShift: pool.shift, ripples: pool.ripples });
  }
  render(state, medium = 'clear', measure = false) {
    const { env, gpu, draw } = this, g = gpu.gl;
    const pass = {
      ...env,
      integral: this.medium[medium],
      loss: losses[medium],
      state,
      reading: measure ? 1 : 0,
      mineral: state === 0 ? this.dry : this.damp,
      mirror: false,
    };
    function render(program, target, args) {
      gpu.bind(target);
      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      gpu.draw(program, target, args, draw);
    }
    g.enable(g.DEPTH_TEST);
    if (!this.prepared && state >= 2) {
      render(this.rim, env.reflected, { ...pass, mirror: true });
      this.prepared = true;
    }
    const target = measure ? this.site : this.light;
    render(this.image, target, pass);
    g.disable(g.DEPTH_TEST);
    return target;
  }
}
