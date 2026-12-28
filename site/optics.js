import { mix, random } from './math.js';
import { ds, nx, nz } from './pool.js';
import { coastline } from './flor.js';
import { seaLevel } from './shore.js';
import { H, interval, N } from './weather.js';
import { transmission, transmittanceTable } from './light.js';
import { clearSky, clouds } from './gl/light.js';
import { landFragment, landVertex, shadowFragment } from './gl/land.js';
import { water } from './gl/water.js';
import { fogSky } from './gl/marine.js';
import { levels, side } from './marine.js';
import { height as washHeight, width as washWidth } from './wash.js';

// Keep the first eight metres at full pool resolution. Extend the
// sand and vegetation into the distance with an expanding grid.
function relief(shore) {
  const f = new Float32Array(513 * 513 * 4);
  for (let j = 0; j <= 512; j++) {
    for (let i = 0; i <= 512; i++) {
      const t = shore.material ? Math.max(0, (j - 320) / 192) ** 2 : 0;
      const x = (i - 256) / 32 * (1 + 5 * t), z = j / 40 + 36 * t, k = (j * 513 + i) * 4;
      f[k] = shore.height(x, z);
      f[k + 3] = shore.material ? shore.material(x, z) : shore.n(x * 2, z * 3);
    }
  }
  for (let k = 513 * 4; k < f.length - 513 * 4; k += 4) {
    f[k + 1] = (f[k - 4] - f[k + 4]) * 16;
    f[k + 2] = (f[k - 2052] - f[k + 2052]) * 20;
    // The grid widens at the bluff. Transform both derivatives back to metres.
    if (shore.inclined) {
      const j = Math.floor(k / 2052);
      const r = Math.max(0, j - 320) / 192;
      const slope = 2 * r / 192;
      f[k + 1] /= 1 + 5 * r * r;
      const dx = 5 * slope * ((k / 4) % 513 - 256) / 32;
      f[k + 2] = (f[k + 2] / 40 - dx * f[k + 1]) / (.025 + 36 * slope);
    }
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
    const profile = world.profile;
    const marine = !!world.fog;
    const island = profile.landscape === 'island';
    const coupled = world.weather.coupled;
    const pollen = !!world.pool?.pollen;
    const desert = this.desert = profile.landscape === 'desert';
    this.shader = (source) => {
      const define = island ? 'ISLAND' : desert ? 'MARINE\n#define DESERT' : marine ? 'MARINE' : '';
      const code = define ? source.replace('#version 300 es', '#version 300 es\n#define ' + define) : source;
      if (pollen && source === water) {
        return code.replace('#version 300 es', '#version 300 es\n#define POLLEN');
      }
      return coupled && source === clouds
        ? code.replace('#version 300 es', '#version 300 es\n#define COUPLED')
        : code;
    };
    this.clear = gpu.program(this.shader(clearSky));
    this.cloud = gpu.program(this.shader(clouds));
    this.land = gpu.program(this.shader(landFragment), this.shader(landVertex));
    this.view = gpu.program(this.shader(water));
    if (island || desert) {
      this.cast = gpu.program(
        shadowFragment,
        this.shader(landVertex).replace('#version 300 es', '#version 300 es\n#define CAST'),
      );
    }
    const rng = random(world.seed + 43);
    const { eye, minWidth, field, horizon, portraitShift, portraitLift } = profile.view;
    const portrait = Math.max(0, 1 - w / h);
    const width = Math.max(minWidth, Math.min(2.58, w / h * field));
    const size = [width, width * h / w];
    // Allocate the added vertical field on a narrow screen between
    // ground and sky. Other views keep their original horizon.
    const level = horizon + portraitLift * portrait;
    const extra = Math.max(0, 1 - field / size[1]);
    const light = gpu.texture(256, 128, transmittanceTable(haze));
    // A study starting in deep twilight can have radiances below one
    // half-float increment. Preserve the filtering used by the brush.
    const precision = world.elevation < -5 && gpu.linear ? 'RGBA32F' : 'RGBA16F';
    const f = world.forest;
    this.env = {
      columns: light,
      eye,
      center: [.5 + portraitShift * portrait, mix(level, profile.view.groundShare ?? level, extra)],
      overhead: desert ? gpu.target(640, 512, 'R16F', true) : null,
      shadowMap: island || desert ? gpu.target(768, 768, 'RGBA16F', true) : null,
      poolShift: world.pool?.shift,
      solarPath: island || desert ? gpu.target(1, 1) : null,
      towardSun: false,
      size,
      pixels: [w, h],
      detail: gpu.texture(64, 64, Uint8Array.from({ length: 64 ** 3 }, () => rng() * 256), 'R8', 64, true),
      vapor: gpu.texture(N, N, null, coupled ? 'RGBA16F' : 'R16F', H, 'sides'),
      clearLight: gpu.target(256, 164, precision),
      sky: gpu.target(Math.min(1024, w), Math.min(600, h), precision),
      joints: gpu.texture(f.members.length, 1, null, desert ? 'RGBA32F' : 'RG32F'),
      relief: gpu.texture(513, 513, desert ? coastline(world.shore) : relief(world.shore), 'RGBA32F'),
      pool: world.pool ? gpu.texture(nx, nz, null, 'RGBA16F') : null,
      pollen: pollen ? gpu.texture(nx, nz, null, 'R32F') : null,
      land: gpu.target(w, h, precision, true),
      mirror: gpu.target(w, h, precision, true),
      seaLevel: desert ? 0 : seaLevel,
    };
    if (world.fog) {
      this.fogSky = gpu.program(this.shader(fogSky));
      this.env.upper = this.env.sky;
      this.env.sky = gpu.target(320, 168, precision);
      this.env.fogField = gpu.texture(side, side, null, 'RG16F', levels, 'sides');
      if (world.wash) this.env.wash = gpu.texture(washWidth, washHeight, null, 'RG16F');
    }
    this.light = gpu.target(w, h, precision);
    this.limbs = forest(gpu, f.geometry);
    this.terrain = terrain(gpu);
    this.waterData = new Float32Array(nx * nz * 4);
    this.joints = new Float32Array(f.members.length * (desert ? 4 : 2));
    this.offsets = new Float32Array(H * 2);
  }
  render(world, irradiance = 1) {
    if (!Number.isFinite(irradiance) || irradiance < 0 || irradiance > 1) {
      throw RangeError('Invalid source intensity');
    }
    const { gpu, env } = this;
    env.irradiance = irradiance;
    const g = gpu.gl;
    const air = world.weather;
    env.sun = world.sun.vector;
    env.haze = this.haze;
    env.opacity = this.opacity;
    env.waves = world.sea.modes;
    env.ripples = world.pool?.ripples;
    gpu.upload(env.vapor, air.coupled ? air.circulation.texture(air.clock / interval) : air.volume());
    for (let i = 0; i < this.offsets.length; i++) {
      this.offsets[i] = mix(air.previous[i], air.flow[i], air.clock / interval) * .001;
    }
    env.displacement = this.offsets;
    world.forest.members.forEach((m, i) => {
      const k = (this.desert ? 4 : 2) * i;
      this.joints[k] = m.u;
      this.joints[k + 1] = m.v;
      if (this.desert) {
        const a = world.forest.members[m.parent ?? 0];
        this.joints[k + 2] = a.u * (m.f ?? 0);
        this.joints[k + 3] = a.v * (m.f ?? 0);
      }
    });
    gpu.upload(env.joints, this.joints);
    gpu.draw(this.clear, env.clearLight, env);
    gpu.draw(this.cloud, env.upper ?? env.sky, env);
    if (this.fogSky) {
      env.lowTravel = Array.from(world.fog.lowTravel);
      gpu.upload(env.fogField, world.fog.volume());
      if (world.wash) gpu.upload(env.wash, world.wash.volume());
      gpu.draw(this.fogSky, env.sky, env);
    }
    if (env.solarPath) {
      gpu.draw(this.cloud, env.solarPath, { ...env, towardSun: true });
    }
    g.enable(g.DEPTH_TEST);
    g.depthFunc(g.LEQUAL);
    if (this.cast) {
      gpu.bind(env.shadowMap);
      g.clearColor(-2, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      if (!this.desert) gpu.draw(this.cast, env.shadowMap, { ...env, wood: false }, this.terrain);
      gpu.draw(this.cast, env.shadowMap, { ...env, wood: true }, this.limbs);
      if (env.overhead) {
        gpu.bind(env.overhead);
        g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
        gpu.draw(this.cast, env.overhead, { ...env, sun: [0, 1, 0], wood: true }, this.limbs);
      }
    }
    for (const target of [env.land, env.mirror]) {
      gpu.bind(target);
      g.clearColor(0, 0, 0, 0);
      g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      // With the high seat, most reflected slopes would be above the
      // ordinary frame. Put its horizon at the complementary height.
      const pass = target === env.land
        ? env
        : { ...env, eye: -env.eye, center: this.fogSky ? [env.center[0], 1 - env.center[1]] : env.center };
      if (target === env.land || this.fogSky) {
        pass.wood = false;
        gpu.draw(this.land, target, pass, this.terrain);
      }
      if (this.desert && target === env.mirror) continue;
      pass.wood = true;
      gpu.draw(this.land, target, pass, this.limbs);
    }
    g.disable(g.DEPTH_TEST);
    return this.waterPass(world.pool);
  }
  // The held surroundings can be used for paired measurements.
  waterPass(p) {
    const { gpu, env } = this;
    if (!p) {
      gpu.draw(this.view, this.light, env);
      return this.light;
    }
    this.waterData.fill(0);
    env.ripples = p.ripples;
    for (const i of p.wet) {
      this.waterData[4 * i] = p.eta[i];
      this.waterData[4 * i + 1] = p.depth[i];
      this.waterData[4 * i + 2] = p.driftX[i];
      this.waterData[4 * i + 3] = p.driftZ[i];
    }
    gpu.upload(env.pool, this.waterData);
    if (env.pollen) gpu.upload(env.pollen, p.pollen.coverage);
    gpu.draw(this.view, this.light, env);
    return this.light;
  }
  // Compile the same integrands with additional readouts only on demand.
  trace(u, v) {
    const { gpu, env, light } = this;
    if (!this.meters) {
      const program = (source) =>
        gpu.program(this.shader(source).replace('#version 300 es', '#version 300 es\n#define READ_RAY'));
      this.meters = {
        water: program(water),
        clouds: program(clouds),
        ray: gpu.target(env.fogField ? 11 : env.pollen ? 7 : 6, 1, 'RGBA32F'),
        path: gpu.target(52, 3, 'RGBA32F'),
      };
    }
    const meters = this.meters;
    const center = (t, n) => (Math.max(0, Math.min(n - 1, Math.floor(n * t))) + .5) / n;
    const probe = [center(u, light.w), center(1 - v, light.h)];
    gpu.draw(meters.water, meters.ray, { ...env, probe });
    const data = gpu.read(meters.ray);
    const vector = (i) => Array.from(data.slice(i, i + 3));
    const direction = data[3]
      ? vector(20)
      : [(probe[0] - env.center[0]) * env.size[0], (probe[1] - env.center[1]) * env.size[1], 1];
    const result = {};
    if (env.fogField) result.fog = { added: vector(28), through: data[31], metres: data[32] };
    if (data[3]) {
      result.water = {
        normal: vector(0),
        reflectedDirection: direction,
        mirrorHit: !!data[23],
        ...(this.desert ? { reflectedLandFraction: data[23] } : {}),
        reflection: vector(4),
        weight: data[7],
        transmittedOrScattered: vector(8),
        ...(data[3] === 1
          ? {
            bedHit: vector(12),
            focus: data[11],
            depth: data[15],
            surfacePoint: vector(16),
            pathLength: data[19],
            ...(env.pollen ? { grainRadiance: vector(24), grainCoverage: data[27] } : {}),
          }
          : { surfacePoint: vector(12), roughness: data[11] }),
      };
    }
    if (env.fogField && result.water) {
      result.water.fog = { added: vector(36), through: data[39] };
      if (!result.water.bedHit) {
        result.water.glint = vector(33);
        result.water.foam = { radiance: vector(40), fraction: data[43] };
      }
    }
    // Nearest sky-map ray, including the reflected direction for water.
    const { w, h } = env.upper ?? env.sky;
    const z = Math.max(.01, direction[2]);
    const sx = direction[0] / z;
    const sy = (data[3] ? Math.abs(direction[1]) : Math.max(0, direction[1])) / z;
    const st = [center(.5 + sx / 3.2, w), center(sy / 1.54, h)];
    gpu.draw(meters.clouds, meters.path, { ...env, probe: st, pixels: [w, h] });
    const path = gpu.read(meters.path);
    result.skyUV = st;
    result.clouds = [];
    for (let k = 0; k < 208; k += 4) {
      if (!path[k + 2]) continue;
      result.clouds.push({
        km: path[k],
        altitudeKm: path[k + 1],
        opticalDepth: path[k + 2],
        sunDepth: path[k + 3],
        beam: Array.from(path.slice(k + 208, k + 211)),
        before: path[k + 211],
        added: Array.from(path.slice(k + 416, k + 419)),
      });
    }
    // The sky behind a mirror hit can be inspected even when it contributes
    // no light. A direction outside the camera can project outside [0,1].
    result.skyRay = {
      path: data[3] ? 'reflected' : 'direct',
      screenUV: direction[2] > .01
        ? [env.center[0] + sx / env.size[0], 1 - env.center[1] - sy / env.size[1]]
        : null,
      opticalDepth: result.clouds.reduce((s, c) => s + c.opticalDepth, 0),
    };
    return result;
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
    const sx = (u - env.center[0]) * env.size[0], sy = (1 - env.center[1] - v) * env.size[1];
    const a = .5 + sx / 3.2, b = Math.max(0, sy / 1.54);
    const sky = read(env.sky, a, b);
    const trace = this.trace(u, v);
    const point = trace.water?.bedHit ? trace.water.surfacePoint : null;
    return {
      ...trace,
      direction: [sx, sy, 1],
      radiance: read(light, u, 1 - v).slice(0, 3),
      terrainAndDepth: read(env.land, u, 1 - v),
      clear: read(env.clearLight, a, b),
      sky,
      opticalDepth: -Math.log(sky[3]),
      directSkyOpticalDepth: -Math.log(sky[3]),
      solarDirection: env.sun,
      source: env.irradiance,
      beamTransmission: env.solarPath ? read(env.solarPath, .5, .5)[3] : null,
      sunTransmission: transmission(0, env.sun[1], env.haze),
      poolCell: point
        ? [
          Math.floor((2.56 - env.poolShift[0] + point[0]) / ds),
          Math.floor((point[2] - 2 - env.poolShift[1]) / ds),
        ]
        : null,
    };
  }
}
