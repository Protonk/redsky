import { vertex } from './gl/screen.js';
export class GPU {
  constructor(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) {
      throw Error('WebGL 2 with floating-point targets required');
    }
    this.gl = gl;
    // Direction maps can have any row width, including a single byte.
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    this.linear = gl.getExtension('OES_texture_float_linear');
    this.quad = gl.createVertexArray();
    this.resources = [];
  }
  create(type) {
    const g = this.gl, resource = g['create' + type]();
    this.resources.push(() => g['delete' + type](resource));
    return resource;
  }
  clear() {
    for (const remove of this.resources) remove();
    this.resources = [];
  }
  dispose() {
    this.clear();
    this.gl.deleteVertexArray(this.quad);
  }
  program(fs, vs = vertex) {
    const g = this.gl, p = this.create('Program');
    for (const [type, src] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) {
      const shader = g.createShader(type);
      g.shaderSource(shader, src);
      g.compileShader(shader);
      if (!g.getShaderParameter(shader, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(shader));
      g.attachShader(p, shader);
      g.deleteShader(shader);
    }
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
    const params = {};
    for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) {
      const { name, type } = g.getActiveUniform(p, i);
      params[name.replace('[0]', '')] = { loc: g.getUniformLocation(p, name), type };
    }
    return { p, params };
  }
  texture(w, h, data = null, fmt = 'RGBA16F', depth = 0, repeat = false) {
    const g = this.gl, t = this.create('Texture'), target = depth ? g.TEXTURE_3D : g.TEXTURE_2D;
    g.bindTexture(target, t);
    const filter = fmt.includes('32F') && !this.linear ? g.NEAREST : g.LINEAR;
    for (const flag of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(target, flag, filter);
    const wrap = repeat ? g.REPEAT : g.CLAMP_TO_EDGE;
    g.texParameteri(target, g.TEXTURE_WRAP_S, wrap);
    g.texParameteri(target, g.TEXTURE_WRAP_T, wrap);
    if (depth) {
      g.texParameteri(target, g.TEXTURE_WRAP_R, repeat === true ? wrap : g.CLAMP_TO_EDGE);
      g.texStorage3D(target, 1, g[fmt], w, h, depth);
    } else g.texStorage2D(target, 1, g[fmt], w, h);
    const tex = { w, h, t, target, depth, fmt };
    if (data) this.upload(tex, data);
    return tex;
  }
  upload({ w, h, t, target, depth, fmt }, data) {
    const g = this.gl, f = fmt.includes('RGBA') ? g.RGBA : fmt.includes('RG') ? g.RG : g.RED;
    const type = fmt.endsWith('8') ? g.UNSIGNED_BYTE : g.FLOAT;
    g.bindTexture(target, t);
    if (depth) g.texSubImage3D(target, 0, 0, 0, 0, w, h, depth, f, type, data);
    else g.texSubImage2D(target, 0, 0, 0, w, h, f, type, data);
  }
  target(w, h, fmt = 'RGBA16F', depth = false) {
    const tex = this.texture(w, h, null, fmt);
    const g = this.gl;
    tex.fbo = this.create('Framebuffer');
    g.bindFramebuffer(g.FRAMEBUFFER, tex.fbo);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex.t, 0);
    if (depth) {
      const rb = this.create('Renderbuffer');
      g.bindRenderbuffer(g.RENDERBUFFER, rb);
      g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT24, w, h);
      g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rb);
    }
    if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) {
      throw Error('Incomplete optical buffer');
    }
    return tex;
  }
  bind(tex) {
    const g = this.gl;
    g.bindFramebuffer(g.FRAMEBUFFER, tex?.fbo ?? null);
    if (!tex && this.viewport) g.viewport(...this.viewport);
    else g.viewport(0, 0, tex?.w ?? g.canvas.width, tex?.h ?? g.canvas.height);
  }
  draw(program, target, uniforms, geometry) {
    const g = this.gl;
    this.bind(target);
    g.useProgram(program.p);
    let unit = 0;
    for (const [name, { loc, type }] of Object.entries(program.params)) {
      const arg = uniforms[name];
      if (arg === undefined) throw Error('Missing uniform ' + name);
      if (arg.t) {
        g.activeTexture(g.TEXTURE0 + unit);
        g.bindTexture(arg.target, arg.t);
        g.uniform1i(loc, unit++);
      } else if (type === g.FLOAT_VEC4) g.uniform4fv(loc, arg);
      else if (type === g.FLOAT_VEC3) g.uniform3fv(loc, arg);
      else if (type === g.FLOAT_VEC2) g.uniform2fv(loc, arg);
      else if (type === g.BOOL || type === g.INT) g.uniform1i(loc, arg);
      else g.uniform1f(loc, arg);
    }
    if (geometry) geometry(g);
    else {
      g.bindVertexArray(this.quad);
      g.drawArrays(g.TRIANGLES, 0, 3);
    }
  }
  read(target, x = 0, y = 0, w = target.w, h = target.h) {
    const g = this.gl;
    this.bind(target);
    const byte = target.fmt === 'RGBA8';
    const out = byte ? new Uint8Array(w * h * 4) : new Float32Array(w * h * 4);
    g.readPixels(x, y, w, h, g.RGBA, byte ? g.UNSIGNED_BYTE : g.FLOAT, out);
    return out;
  }
}
