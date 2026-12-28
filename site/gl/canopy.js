// A square for the nearby shadows, a second one for the projection
// of all the standing geometry. Units are metres relative to the datum.
function square(x0, z0, x1, z1, datum) {
  return [(x0 + x1) / 2, (z0 + z1) / 2, Math.max(x1 - x0, z1 - z0) / 2, datum];
}

export function footprints(forest, eye, datum) {
  const reach = Math.max(.25, eye - datum);
  const near = [0, 4 * reach, 7 * reach, datum];
  const { geometry, groundVertices } = forest;
  let x0 = -reach, x1 = reach, z0 = 0, z1 = 2 * reach, low = 0, high = 0;
  for (let i = groundVertices * 6; i < geometry.length; i += 6) {
    x0 = Math.min(x0, geometry[i]);
    x1 = Math.max(x1, geometry[i]);
    z0 = Math.min(z0, geometry[i + 2]);
    z1 = Math.max(z1, geometry[i + 2]);
    low = Math.min(low, geometry[i + 1] - datum);
    high = Math.max(high, geometry[i + 1] - datum);
  }
  const room = Math.max(.2 * reach, .1 * (high - low));
  low -= room;
  high += room;
  const apron = Math.max(2 * reach, high);
  const ground = square(x0 - apron, z0 - apron, x1 + apron, z1 + apron, datum);
  const bands = [low, (high - low) / 16];
  function projection(sun) {
    const a = low / Math.max(.05, sun[1]), b = high / Math.max(.05, sun[1]);
    return square(
      x0 - room - Math.max(a * sun[0], b * sun[0]),
      z0 - room - Math.max(a * sun[2], b * sun[2]),
      x1 + room - Math.min(a * sun[0], b * sun[0]),
      z1 + room - Math.min(a * sun[2], b * sun[2]),
      datum,
    );
  }
  return { near, ground, bands, projection };
}

// The camera, shadow maps and triangle centroids all use this joint.
export const movement = `
uniform sampler2D joints;
vec3 displaced(vec3 v,vec3 link){
  vec4 joint=texelFetch(joints,ivec2(int(link.y),0),0);
  return v+vec3(mix(joint.ba,joint.rg,link.z),0.);
}
`;

const vertical = `
uniform vec4 groundFrame;
uniform vec2 bands;
vec2 onGround(vec2 xz){return .5+.5*(xz-groundFrame.xy)/groundFrame.z;}
float layerHeight(float y){return (y-groundFrame.w-bands.x)/bands.y;}
const vec4 base=vec4(0.,1.,4.,9.);
const vec4 thickness=vec4(1.,3.,5.,7.);
`;

// Accumulate in float32 and round once on upload. Blending directly into
// half floats lost small triangles wherever the crowns were dense.
// Entries are one-sided square metres per square metre of ground.
export function columns({ geometry, groundVertices }, frame, bands, side) {
  const area = new Float32Array(4 * side ** 2);
  const p = new Float64Array(9);
  const scale = .5 * side / frame[2];
  const offset = (side - 1) / 2;
  return (joints) => {
    area.fill(0);
    for (let k = groundVertices * 6; k < geometry.length; k += 18) {
      for (let j = 0; j < 9; j += 3) {
        const i = k + 2 * j;
        const m = geometry[i + 4] * 4, w = geometry[i + 5];
        p[j] = geometry[i] + w * joints[m] + (1 - w) * joints[m + 2];
        p[j + 1] = geometry[i + 1] + w * joints[m + 1] + (1 - w) * joints[m + 3];
        p[j + 2] = geometry[i + 2];
      }
      const h = ((p[1] + p[4] + p[7]) / 3 - frame[3] - bands[0]) / bands[1];
      const x = ((p[0] + p[3] + p[6]) / 3 - frame[0]) * scale + offset;
      const z = ((p[2] + p[5] + p[8]) / 3 - frame[1]) * scale + offset;
      const i = Math.floor(x), j = Math.floor(z);
      if (i < 0 || j < 0 || i >= side - 1 || j >= side - 1 || h < 0 || h >= 16) continue;
      const u = p[3] - p[0], v = p[4] - p[1], w = p[5] - p[2];
      const a = p[6] - p[0], b = p[7] - p[1], c = p[8] - p[2];
      const size = .5 * scale * scale *
        Math.sqrt((v * c - w * b) ** 2 + (w * a - u * c) ** 2 + (u * b - v * a) ** 2);
      const band = h < 1 ? 0 : h < 4 ? 1 : h < 9 ? 2 : 3;
      const at = 4 * (i + side * j) + band, dx = x - i, dz = z - j;
      area[at] += size * (1 - dx) * (1 - dz);
      area[at + 4] += size * dx * (1 - dz);
      area[at + side * 4] += size * (1 - dx) * dz;
      area[at + side * 4 + 4] += size * dx * dz;
    }
    return area;
  };
}

export const canopy = vertical + `
uniform sampler2D plantArea;
vec4 columnAt(vec2 pos){
  vec2 st=onGround(pos);
  if(any(greaterThan(abs(st-.5),vec2(.5))))return vec4(0.);
  return texture(plantArea,st);
}
// A finite segment. Only the intersected thickness of each layer
// contributes. Sample its horizontal density at the midpoint of the chord.
float plantTransmission(vec3 p,vec3 q){
  float hi=layerHeight(p.y),lo=layerHeight(q.y);
  vec4 top=min(base+thickness,vec4(hi));
  vec4 bottom=max(base,vec4(lo));
  vec4 chord=max(vec4(0.),top-bottom);
  float dy=max(.00001,hi-lo);
  vec4 t=(hi-.5*(bottom+top))/dy;
  vec4 density=vec4(0.);
  for(int i=0;i<4;i++){
    if(chord[i]>0.)density[i]=columnAt(mix(p.xz,q.xz,t[i]))[i];
  }
  float depth=dot(chord/thickness,density)*length(q-p)/(dy*bands.y);
  return exp(-.5*depth);
}
// A single vertical test hides a whole hemisphere under an overhang.
// Measure oblique chords too. Weight both faces by projected solid angle.
float skyThrough(vec3 p,vec3 normal,float thin){
  float rise=groundFrame.w+bands.x+16.*bands.y-p.y;
  if(rise<=0.)return 1.;
  float lit=0.,total=0.;
  for(int i=0;i<6;i++){
    float m=(float(i)+.5)/6.,az=2.399963*float(i);
    vec3 ray=vec3(sqrt(1.-m*m)*vec2(cos(az),sin(az)),m).xzy;
    float c=dot(normal,ray);
    float w=max(c,0.)+thin*max(-c,0.);
    if(w>0.)lit+=w*plantTransmission(p+ray*(rise/m),p);
    total+=w;
  }
  return lit/max(.00001,total);
}
`;
