import { mix, random } from './math.js';
import { ds, nx, nz } from './pool.js';
import { seaLevel } from './shore.js';
import { H, interval, N } from './weather.js';
import { transmission, transmittanceTable } from './light.js';
import { clearSky, clouds } from './gl/light.js';
import { landFragment, landVertex } from './gl/land.js';
import { water } from './gl/water.js';

function relief(shore) {
  const f = new Float32Array(513 * 513 * 4);
  for (let j = 0; j <= 512; j++) {
    for (let i = 0; i <= 512; i++) {
      const x = (i - 256) / 32, z = j / 40, k = (j * 513 + i) * 4;
      f[k] = shore.height(x, z);
      f[k + 3] = shore.n(x * 2, z * 3);
    }
  }
  for (let k = 513 * 4; k < f.length - 513 * 4; k += 4) {
    f[k + 1] = (f[k - 4] - f[k + 4]) * 16;
    f[k + 2] = (f[k - 2052] - f[k + 2052]) * 20;
  }
  return f;
}
function terrain(gpu) {
  const g = gpu.gl;
  const vao = gpu.create('VertexArray');
  g.bindVertexArray(vao);
  const data = new Uint32Array(512 * 512 * 6);
  let ix = 0;
  for (let j = 0; j < 512; j++) {
    for (let i = 0; i < 512; i++) {
      const k = j * 513 + i;
      data[ix++] = k;
      data[ix++] = k + 1;
      data[ix++] = k + 513;
      data[ix++] = k + 1;
      data[ix++] = k + 514;
      data[ix++] = k + 513;
    }
  }
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, gpu.create('Buffer'));
  g.bufferData(g.ELEMENT_ARRAY_BUFFER, data, g.STATIC_DRAW);
  return () => {
    g.bindVertexArray(vao);
    g.drawElements(g.TRIANGLES, data.length, g.UNSIGNED_INT, 0);
  };
}
function forest(gpu, geometry) {
  const g = gpu.gl;
  const vao = gpu.create('VertexArray');
  g.bindVertexArray(vao);
  g.bindBuffer(g.ARRAY_BUFFER, gpu.create('Buffer'));
  g.bufferData(g.ARRAY_BUFFER, geometry, g.STATIC_DRAW);
  for (let i = 0; i < 2; i++) {
    g.enableVertexAttribArray(i);
    g.vertexAttribPointer(i, 3, g.FLOAT, false, 24, 12 * i);
  }
  return () => {
    g.bindVertexArray(vao);
    g.drawArrays(g.TRIANGLES, 0, geometry.length / 6);
  };
}
export class Optics {
  constructor(gpu, world, w, h, { haze = 1, opacity = 3.3 } = {}) {
    this.gpu = gpu;
    this.haze = haze;
    this.opacity = opacity;
    this.clear = gpu.program(clearSky);
    this.cloud = gpu.program(clouds);
    this.land = gpu.program(landFragment, landVertex);
    this.view = gpu.program(water);
    const rng = random(world.seed + 43);
    const width = Math.max(1.12, Math.min(2.58, w / h * 1.16));
    const size = [width, width * h / w];
    const light = gpu.texture(256, 128, transmittanceTable(haze));
    const f = world.forest;
    this.env = {
      columns: light,
      center: [.5 + .15 * Math.max(0, 1 - w / h), .44],
      size,
      pixels: [w, h],
      detail: gpu.texture(64, 64, Uint8Array.from({ length: 64 ** 3 }, () => rng() * 256), 'R8', 64, true),
      vapor: gpu.texture(N, N, null, 'R16F', H, 'sides'),
      clearLight: gpu.target(256, 164),
      sky: gpu.target(Math.min(1024, w), Math.min(600, h)),
      joints: gpu.texture(f.members.length, 1, null, 'RG32F'),
      relief: gpu.texture(513, 513, relief(world.shore), 'RGBA32F'),
      pool: gpu.texture(nx, nz, null, 'RGBA16F'),
      land: gpu.target(w, h, 'RGBA16F', true),
      mirror: gpu.target(w, h, 'RGBA16F', true),
      seaLevel,
    };
    this.light = gpu.target(w, h);
    this.limbs = forest(gpu, f.geometry);
    this.terrain = terrain(gpu);
    this.waterData = new Float32Array(nx * nz * 4);
    this.joints = new Float32Array(f.members.length * 2);
    this.offsets = new Float32Array(H * 2);
  }
  render(world) {
    const { gpu, env } = this;
    const g = gpu.gl;
    const air = world.weather;
    env.sun = world.sun.vector;
    env.haze = this.haze;
    env.opacity = this.opacity;
    env.waves = world.sea.modes;
    env.ripples = world.pool.ripples;
    gpu.upload(env.vapor, air.volume());
    for (let i = 0; i < this.offsets.length; i++) {
      this.offsets[i] = mix(air.previous[i], air.flow[i], air.clock / interval) * .001;
    }
    env.displacement = this.offsets;
    world.forest.members.forEach((m, i) => {
      this.joints[2 * i] = m.u;
      this.joints[2 * i + 1] = m.v;
    });
    gpu.upload(env.joints, this.joints);
    for (const i of world.pool.wet) {
      const p = world.pool;
      this.waterData[4 * i] = p.eta[i];
      this.waterData[4 * i + 1] = p.depth[i];
      const surface = p.read(i).surface;
      this.waterData[4 * i + 2] = surface[0];
      this.waterData[4 * i + 3] = surface[1];
    }
    gpu.upload(env.pool, this.waterData);
    gpu.draw(this.clear, env.clearLight, env);
    gpu.draw(this.cloud, env.sky, env);
    g.enable(g.DEPTH_TEST);
    g.depthFunc(g.LEQUAL);
    for (const target of [env.land, env.mirror]) {
      gpu.bind(target);
      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      env.eye = target === env.land ? 1.15 : -1.15;
      if (target === env.land) {
        env.wood = false;
        gpu.draw(this.land, target, env, this.terrain);
      }
      env.wood = true;
      gpu.draw(this.land, target, env, this.limbs);
    }
    g.disable(g.DEPTH_TEST);
    gpu.draw(this.view, this.light, env);
    return this.light;
  }
  probe(u, v) {
    const { gpu, env, light } = this;
    const read = (t, x, y) =>
      Array.from(
        gpu.read(
          t,
          Math.max(0, Math.min(t.w - 1, Math.floor(t.w * x))),
          Math.max(0, Math.min(t.h - 1, Math.floor(t.h * y))),
          1,
          1,
        ),
      );
    const sx = (u - env.center[0]) * env.size[0], sy = (.56 - v) * env.size[1];
    const a = .5 + sx / 3.2, b = Math.max(0, sy / 1.54);
    const sky = read(env.sky, a, b);
    return {
      direction: [sx, sy, 1],
      radiance: read(light, u, 1 - v).slice(0, 3),
      terrainAndDepth: read(env.land, u, 1 - v),
      clear: read(env.clearLight, a, b),
      sky,
      opticalDepth: -Math.log(sky[3]),
      solarDirection: env.sun,
      sunTransmission: transmission(0, env.sun[1], env.haze),
      poolCell: sy < 0 ? [Math.floor((2.56 - 1.15 * sx / sy) / ds), Math.floor((-1.15 / sy - 2) / ds)] : null,
    };
  }
}
