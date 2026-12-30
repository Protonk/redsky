import { mix, random } from './math.js';
import { ds, nx, nz } from './pool.js';
import { H, interval, N } from './weather.js';
import { transmission, transmittanceTable } from './light.js';
import { clearSky, clouds } from './gl/light.js';
import { groundFragment, landFragment, landVertex, lift, shadowFragment } from './gl/land.js';
import { columns, footprints } from './gl/canopy.js';
import { water } from './gl/water.js';
import { column, fogSky, meanSky } from './gl/marine.js';
import { coastGrid } from './inshore.js';
import { dz, levels, side } from './marine.js';
import { height as washHeight, width as washWidth } from './wash.js';

// Pack whole-column optical depth alongside the local coefficients.
// Linear interpolation in space and weather time preserves that account.
function uploadFog(gpu, texture, volume, height) {
  const count = texture.w * texture.h;
  const out = texture.scratch ??= new Float32Array(4 * count * texture.depth);
  for (let i = 0; i < count; i++) {
    const total = volume[2 * i + 1] + height * .5 * volume[2 * i];
    for (let j = i; j < volume.length / 2; j += count) {
      out[4 * j] = volume[2 * j];
      out[4 * j + 1] = volume[2 * j + 1];
      out[4 * j + 2] = total;
    }
  }
  gpu.upload(texture, out);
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
function forest(gpu, { geometry, groundVertices }) {
  const g = gpu.gl;
  const vao = gpu.create('VertexArray');
  g.bindVertexArray(vao);
  g.bindBuffer(g.ARRAY_BUFFER, gpu.create('Buffer'));
  g.bufferData(g.ARRAY_BUFFER, geometry, g.STATIC_DRAW);
  for (let i = 0; i < 2; i++) {
    g.enableVertexAttribArray(i);
    g.vertexAttribPointer(i, 3, g.FLOAT, false, 24, 12 * i);
  }
  const draw = (count) => () => {
    g.bindVertexArray(vao);
    g.drawArrays(g.TRIANGLES, 0, count);
  };
  return {
    all: draw(geometry.length / 6),
    ground: draw(groundVertices),
  };
}
export class Optics {
  constructor(gpu, world, w, h, { haze = 1, opacity = 3.3, lowerAir } = {}) {
    this.gpu = gpu;
    this.haze = haze;
    this.opacity = opacity;
    const coupled = world.weather.coupled;
    const pollen = !!world.pool?.pollen;
    this.shader = (code) => {
      if (pollen && code === water) {
        return code.replace('#version 300 es', '#version 300 es\n#define POLLEN');
      }
      return coupled && code === clouds
        ? code.replace('#version 300 es', '#version 300 es\n#define COUPLED')
        : code;
    };
    this.clear = gpu.program(this.shader(clearSky));
    this.cloud = gpu.program(this.shader(clouds));
    this.lowerAir = lowerAir;
    const path = this.path = (source) => lowerAir ? source.replace(column, lowerAir.source) : source;
    this.land = gpu.program(path(this.shader(landFragment)), this.shader(landVertex));
    this.ground = gpu.program(path(groundFragment), landVertex);
    this.view = gpu.program(path(this.shader(water)));

    this.cast = gpu.program(
      shadowFragment,
      this.shader(landVertex).replace('#version 300 es', '#version 300 es\n#define CAST'),
    );
    this.fogSky = gpu.program(path(fogSky));
    this.lift = gpu.program(lift);
    this.meanSky = gpu.program(meanSky);
    const rng = random(world.seed + 43);
    const { eye, minWidth, field, horizon, portraitShift, portraitLift } = world.view;
    const portrait = Math.max(0, 1 - w / h);
    const width = Math.max(minWidth, Math.min(2.58, w / h * field));
    const size = [width, width * h / w];
    // Allocate the added vertical field on a narrow screen between
    // ground and sky. Other views keep their original horizon.
    const level = horizon + portraitLift * portrait;
    const light = gpu.texture(256, 128, transmittanceTable(haze));
    // A study starting in deep twilight can have radiances below one
    // half-float increment. Preserve the filtering used by the brush.
    const precision = world.elevation < -5 && gpu.linear ? 'RGBA32F' : 'RGBA16F';
    const f = world.forest;
    const { relief, matter, finishes, depthChart, widthChart } = world.terrain;
    this.bounds = footprints(f, eye, world.datum);
    const { near, ground, bands } = this.bounds;
    const plantArea = gpu.target(160, 160);
    this.columns = columns(f, ground, bands, plantArea.w);
    this.env = {
      depthChart,
      widthChart,
      shadowFrame: near,
      groundFrame: ground,
      fromAbove: false,
      bands,
      plantArea,
      groundLight: gpu.target(384, 384, precision, true),
      outerShadow: gpu.target(768, 768, 'R16F', true),
      hasPool: !!world.pool,
      hasFog: !!world.fog,
      hemisphere: false,
      station: [0, 0],
      facing: 1,
      clearDome: gpu.target(48, 12, precision),
      dome: gpu.target(48, 12, precision),
      domeMean: gpu.target(1, 1, precision),
      returnFrame: ground,
      upward: gpu.target(96, 96, precision),
      black: gpu.texture(1, 1),
      nearFog: gpu.texture(coastGrid.n, coastGrid.n, null, 'RGBA16F', coastGrid.h),
      ripples: new Float32Array(32),
      wash: world.wash ? gpu.texture(washWidth, washHeight, null, 'RG16F') : gpu.texture(1, 1, null, 'RG16F'),
      fogField: world.fog
        ? gpu.texture(side, side, null, 'RGBA16F', levels, 'sides')
        : gpu.texture(1, 1, null, 'RGBA16F', 1),
      columns: light,
      eye,
      center: [.5 + portraitShift * portrait, level],
      overhead: gpu.target(640, 512, 'R16F', true),
      shadowMap: gpu.target(768, 768, 'R16F', true),
      poolShift: world.pool?.shift ?? [0, 0],
      solarPath: gpu.target(1, 1),
      towardSun: false,
      size,
      pixels: [w, h],
      detail: gpu.texture(64, 64, Uint8Array.from({ length: 64 ** 3 }, () => rng() * 256), 'R8', 64, true),
      vapor: gpu.texture(N, N, null, coupled ? 'RGBA16F' : 'R16F', H, 'sides'),
      clearLight: gpu.target(256, 164, precision),
      sky: gpu.target(320, 168, precision),
      upper: gpu.target(Math.min(1024, w), Math.min(600, h), precision),
      joints: gpu.texture(f.members.length, 1, null, 'RGBA32F'),
      relief: gpu.texture(513, 513, relief, 'RGBA32F'),
      matter: gpu.texture(513, 513, matter, 'RGBA8'),
      finishes: gpu.texture(finishes.length / 4, 1, finishes, 'RGBA32F'),
      pool: world.pool ? gpu.texture(nx, nz, null, 'RGBA16F') : gpu.texture(1, 1),
      pollen: pollen ? gpu.texture(nx, nz, null, 'R32F') : null,
      land: gpu.target(w, h, precision, true),
      mirror: gpu.target(w, h, precision, true),
      seaLevel: world.seaLevel,
    };
    this.light = gpu.target(w, h, precision);
    this.limbs = forest(gpu, f);
    this.terrain = terrain(gpu);
    this.waterData = new Float32Array(nx * nz * 4);
    this.joints = new Float32Array(f.members.length * 4);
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
    env.outerFrame = this.bounds.projection(env.sun);
    env.haze = this.haze;
    env.opacity = this.opacity;
    env.waves = world.sea.modes;
    gpu.upload(env.vapor, air.coupled ? air.circulation.texture(air.clock / interval) : air.volume());
    for (let i = 0; i < this.offsets.length; i++) {
      this.offsets[i] = mix(air.previous[i], air.flow[i], air.clock / interval) * .001;
    }
    env.displacement = this.offsets;
    world.forest.members.forEach((m, i) => {
      const k = 4 * i;
      this.joints[k] = m.u;
      this.joints[k + 1] = m.v;
      const a = world.forest.members[m.parent ?? 0];
      this.joints[k + 2] = a.u * (m.f ?? 0);
      this.joints[k + 3] = a.v * (m.f ?? 0);
    });
    gpu.upload(env.joints, this.joints);
    gpu.draw(this.clear, env.clearLight, env);
    gpu.draw(this.cloud, env.upper, env);
    gpu.draw(this.cloud, env.solarPath, { ...env, towardSun: true });
    gpu.draw(this.clear, env.clearDome, { ...env, hemisphere: true });
    gpu.draw(this.cloud, env.dome, { ...env, hemisphere: true, clearLight: env.clearDome });
    gpu.draw(this.meanSky, env.domeMean, env);
    env.hasFog = !!world.fog || world.local.cloudy;
    if (world.fog) uploadFog(gpu, env.fogField, world.fog.volume(), dz);
    if (env.hasFog) uploadFog(gpu, env.nearFog, world.local.volume(), coastGrid.dy);
    this.lowerAir?.prepare(env);
    if (world.wash) gpu.upload(env.wash, world.wash.volume());
    this.uploadPool(world.pool);
    gpu.upload(env.plantArea, this.columns(this.joints));
    g.enable(g.DEPTH_TEST);
    g.depthFunc(g.LEQUAL);
    this.geometry(this.cast, env.shadowMap, env, -600);
    this.geometry(this.cast, env.outerShadow, { ...env, shadowFrame: env.outerFrame }, -600);
    this.geometry(this.cast, env.overhead, { ...env, sun: [0, 1, 0] }, -600, this.limbs.ground);
    // First illuminate the shore with no surveyed return. Re-inject the
    // escaping light into the column for one further ground encounter.
    // Rebuild from scratch at every exposure, even on a frozen clock.
    this.geometry(
      this.ground,
      env.groundLight,
      { ...env, upward: env.black, fromAbove: true },
      0,
      this.limbs.ground,
    );
    g.disable(g.DEPTH_TEST);
    gpu.draw(this.lift, env.upward, env);
    gpu.draw(this.fogSky, env.sky, env);
    g.enable(g.DEPTH_TEST);
    if (env.hasFog) {
      this.geometry(this.ground, env.groundLight, { ...env, fromAbove: true }, 0, this.limbs.ground);
    }
    return this.observe(env, this.light);
  }
  geometry(program, target, pass, clear, mesh = this.limbs.all) {
    const { env, gpu } = this, g = gpu.gl;
    gpu.bind(target);
    g.clearColor(clear, 0, 0, target === env.groundLight ? -600 : 0);
    g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    gpu.draw(program, target, { ...pass, mesh: false }, this.terrain);
    gpu.draw(program, target, { ...pass, mesh: true }, mesh);
  }
  observe(env, light) {
    const { gpu } = this, g = gpu.gl;
    g.enable(g.DEPTH_TEST);
    g.depthFunc(g.LEQUAL);
    this.geometry(this.land, env.land, env, 0);
    this.geometry(this.land, env.mirror, {
      ...env,
      eye: -env.eye,
      center: [env.center[0], 1 - env.center[1]],
    }, 0);
    g.disable(g.DEPTH_TEST);
    gpu.draw(this.view, light, env);
    return light;
  }
  // Call after render. Only the view-dependent projections are replaced.
  // Both observers share the irradiance, weather, pool, shadows and return.
  other(camera) {
    const { gpu, env } = this;
    const { w, h, fmt } = this.light;
    const targets = this.targets ??= {
      land: gpu.target(w, h, fmt, true),
      mirror: gpu.target(w, h, fmt, true),
      clearLight: gpu.target(env.clearLight.w, env.clearLight.h, fmt),
      upper: gpu.target(env.upper.w, env.upper.h, fmt),
      light: gpu.target(w, h, fmt),
    };
    const view = { ...env, ...targets, ...camera };
    gpu.draw(this.clear, view.clearLight, view);
    gpu.draw(this.cloud, view.upper, view);
    return this.observe(view, targets.light);
  }
  uploadPool(p) {
    if (!p) return;
    const { gpu, env } = this;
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
  }
  // Controlled studies may hold the illuminated surroundings fixed.
  waterPass(p) {
    this.uploadPool(p);
    const { gpu, env } = this;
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
        water: program(this.path(water)),
        clouds: program(clouds),
        ray: gpu.target(11, 1, 'RGBA32F'),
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
    result.fog = { added: vector(28), through: data[31], metres: data[32] };
    if (data[3]) {
      result.water = {
        normal: vector(0),
        reflectedDirection: direction,
        mirrorHit: !!data[23],
        reflectedLandFraction: data[23],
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
    if (result.water) {
      result.water.fog = { added: vector(36), through: data[39] };
      if (!result.water.bedHit) {
        result.water.glint = vector(33);
        result.water.foam = { radiance: vector(40), fraction: data[43] };
      }
    }
    // Nearest sky-map ray, including the reflected direction for water.
    const { w, h } = env.upper;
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
      beamTransmission: read(env.solarPath, .5, .5)[3],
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
