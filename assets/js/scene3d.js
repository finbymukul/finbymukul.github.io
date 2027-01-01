/* A small WebGL2 renderer for this site's finance graphics: rounded boxes, coins and spheres,
   one key light, soft shadows. No libraries. Everything is drawn live, so nothing is a video. */
(function () {
  const VS = `#version 300 es
  in vec3 a; in vec3 n; uniform mat4 uM,uVP,uL; uniform vec3 uH; uniform float uR,uT;
  out vec3 vN,vW,vL,vO; out vec4 vS;
  void main(){ vec3 l=a*(uH-uR)+n*uR; l.xz*=1.-uT*(l.y/uH.y*.5+.5); vL=l; vO=n; vec4 w=uM*vec4(l,1.);
    vW=w.xyz; vN=mat3(uM)*n; vec3 o=normalize(vN); vS=uL*vec4(vW+o*.035,1.); gl_Position=uVP*w; }`;
  const FS = `#version 300 es
  precision highp float; precision highp sampler2DShadow;
  in vec3 vN,vW,vL,vO; in vec4 vS; out vec4 o;
  uniform vec3 uC,uE,uD,uH; uniform int uK; uniform float uG,uTx; uniform sampler2D uP; uniform sampler2DShadow uS;
  float sh(){ vec3 p=vS.xyz*.5+.5; if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.) return 1.; float s=0.;
    float r=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
    for(int i=0;i<16;i++){ float f=(float(i)+.5)/16., t=float(i)*2.4+r; s+=texture(uS,vec3(p.xy+vec2(cos(t),sin(t))*sqrt(f)*uTx,p.z-.0016)); } return s/16.; }
  void main(){ float s=sh();
    if(uG>.5){ float d=length(vW.xz)/uG; float k=(1.-s)*.30*(1.-smoothstep(.55,1.,d)); o=vec4(vec3(.05,.19,.42)*k,k); return; }
    vec3 N=normalize(vN),V=normalize(uE-vW),L=uD; vec3 c=uC;
    if(uK>0){ vec2 u=vec2(-1.); if(uK==1&&vO.z>.92) u=vL.xy/uH.xy*.5+.5; if(uK==2&&vO.y>.92) u=vec2(vL.x/uH.x,-vL.z/uH.z)*.5+.5;
      if(uK==3&&abs(vO.y)>.92) u=vec2(vL.x/uH.x*sign(vO.y),-vL.z/uH.z)*.5+.5;
      if(u.x>=0.){ vec4 t=texture(uP,u); c=mix(c,pow(t.rgb/max(t.a,.001),vec3(2.2)),t.a); } }
    float nl=max(dot(N,L),0.);
    vec3 amb=mix(vec3(.50,.66,.88),vec3(.93,.98,1.06),N.y*.5+.5);
    float fr=pow(1.-max(dot(N,V),0.),3.); vec3 H=normalize(L+V);
    vec3 q=c*(amb*.66+nl*s*vec3(.62,.58,.53))+pow(max(dot(N,H),0.),48.)*.20*s+fr*vec3(.55,.8,1.)*.16;
    o=vec4(pow(min(q,1.),vec3(1./2.2)),1.); }`;
  const ZS = `#version 300 es
  precision highp float; void main(){}`;

  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
  const look = (e, t) => { const z = unit(sub(e, t)), x = unit(cross(Math.abs(z[1]) > .999 ? [0, 0, 1] : [0, 1, 0], z)), y = cross(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); };
  const model = (o) => {
    const [x, y, z] = o.rot, k = Math.max(o.k, .0001), cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
    const m = new Float32Array([k * (cy * cz + sy * sx * sz), k * cx * sz, k * (-sy * cz + cy * sx * sz), 0, k * (-cy * sz + sy * sx * cz), k * cx * cz, k * (sy * sz + cy * sx * cz), 0, k * sy * cx, -k * sx, k * cy * cx, 0, o.p[0], o.p[1], o.p[2], 1]);
    return o.parent ? mul(model(o.parent), m) : m;
  };
  const lin = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2));

  function boxMesh() {
    const K = 4, pts = []; for (let i = 0; i <= K; i++) pts.push([-1, i / K - 1]); for (let i = 0; i <= K; i++) pts.push([1, i / K]);
    const v = [], ix = [], N = pts.length, tan = (t) => Math.tan(t * Math.PI / 4);
    for (let ax = 0; ax < 3; ax++) for (const s of [1, -1]) {
      const b = v.length / 6;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const [su, tu] = pts[i], [sw, tw] = pts[j], n = unit([tan(tu), tan(tw), 1]), A = [], M = [], u = (ax + 1) % 3, w = (ax + 2) % 3;
        A[u] = su * s; A[w] = sw; A[ax] = s; M[u] = n[0] * s; M[w] = n[1]; M[ax] = n[2] * s; v.push(...A, ...M);
        if (i < N - 1 && j < N - 1) { const q = b + j * N + i; ix.push(q, q + 1, q + N, q + 1, q + N + 1, q + N); }
      }
    }
    return { v: new Float32Array(v), ix: new Uint16Array(ix) };
  }
  function cylMesh() {
    const S = 56, K = 5, v = [], ix = [], ring = [[0, 1, 0, 1]];
    for (let i = 0; i <= K; i++) { const t = i / K * Math.PI / 2; ring.push([1, 1, Math.sin(t), Math.cos(t)]); }
    for (let i = 0; i <= K; i++) { const t = i / K * Math.PI / 2; ring.push([1, -1, Math.cos(t), -Math.sin(t)]); }
    ring.push([0, -1, 0, -1]);
    ring.forEach(([ar, ay, nr, ny]) => { for (let s = 0; s <= S; s++) { const c = Math.cos(s / S * 2 * Math.PI), d = Math.sin(s / S * 2 * Math.PI); v.push(ar * c, ay, ar * d, nr * c, ny, nr * d); } });
    for (let r = 0; r < ring.length - 1; r++) for (let s = 0; s < S; s++) { const q = r * (S + 1) + s, w = q + S + 1; ix.push(q, q + 1, w, q + 1, w + 1, w); }
    return { v: new Float32Array(v), ix: new Uint16Array(ix) };
  }

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const E = {
    clamp, lerp: (a, b, t) => a + (b - a) * t,
    out: (t) => 1 - Math.pow(1 - clamp(t), 4), io: (t) => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    back: (t) => { t = clamp(t); return t === 0 ? 0 : 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2); }
  };

  window.Scene3D = function (canvas, cfg, build) {
    const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "low-power" });
    if (!gl) { canvas.hidden = true; return null; }
    const prog = (fs) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].forEach(([t, s]) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.bindAttribLocation(p, 0, "a"); gl.bindAttribLocation(p, 1, "n"); gl.linkProgram(p); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); } return { p, u }; };
    const main = prog(FS), depth = prog(ZS);
    const mesh = (m) => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.ix, gl.STATIC_DRAW); return { a, n: m.ix.length }; };
    const shape = { box: mesh(boxMesh()), cyl: mesh(cylMesh()) };
    const SZ = innerWidth < 700 ? 1024 : 2048, sm = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, sm);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SZ, SZ);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, sm, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);

    const objs = [], add = (m, o) => { const b = Object.assign({ mesh: m, p: [0, 0, 0], rot: [0, 0, 0], k: 1, r: .08, taper: 0, face: 1, on: true }, o); b.rgb = lin(b.c || "#FFFFFF"); objs.push(b); return b; };
    const api = {
      E, objs,
      group: (o) => Object.assign({ p: [0, 0, 0], rot: [0, 0, 0], k: 1 }, o),
      box: (o) => { const b = add("box", o); b.h = o.s.map((v) => v / 2); b.r = Math.min(b.r, ...b.h); return b; },
      cyl: (o) => { const b = add("cyl", o); b.h = [o.rad, o.len / 2, o.rad]; b.r = Math.min(b.r, o.len / 2, o.rad); return b; },
      ball: (o) => { const b = add("box", o); b.h = [o.rad, o.rad, o.rad]; b.r = o.rad; return b; },
      coin: (o) => api.cyl(Object.assign({ rad: .5, len: .15, r: .05, c: "#3BA6EE", face: 3, tex: api.coinTex() }, o)),
      /* rod between two points, used for lines and arrows */
      rod: (o) => { const b = add("box", o); b.r = o.w / 2; b.set = (A, B) => { const d = sub(B, A), L = Math.hypot(...d); b.h = [L / 2 + b.r, b.r, b.r]; b.p = [0, 1, 2].map((i) => (A[i] + B[i]) / 2); b.rot = [0, -Math.atan2(d[2], d[0]), Math.asin(clamp(d[1] / (L || 1), -1, 1))]; }; b.set(o.a || [0, 0, 0], o.b || [1, 0, 0]); return b; },
      tex: (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"), t = gl.createTexture(), T = { t, draw: (...a) => { g.clearRect(0, 0, w, h); draw(g, w, h, ...a); T.dirty = true; }, c, dirty: true }; T.draw(); return T; },
      coinTex: () => api._ct || (api._ct = api.tex(256, 256, (g, w) => { g.strokeStyle = "#BFE4FB"; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, w / 2, w * .39, 0, 7); g.stroke(); g.fillStyle = "#fff"; g.font = '650 138px "Anek Latin"'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("₹", w / 2, w / 2 + 12); }))
    };
    const L = unit(cfg.light || [-.45, 1, .62]), size = cfg.size || 6;
    const bias = (e) => { const r = size * 1.25, V = look([L[0] * 14, L[1] * 14, L[2] * 14], [0, 0, 0]); return mul(new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / 28, 0, 0, 0, -1, 1]), V); };
    const LVP = bias(), ground = { mesh: "box", p: [0, -.02, 0], rot: [0, 0, 0], k: 1, h: [size * 1.6, .02, size * 1.6], r: .001, taper: 0, rgb: [0, 0, 0] };
    let update = () => {}, W = 0, H = 0, mx = 0, my = 0, sx = 0, sy = 0, t0 = null, raf = 0, seen = true, dead = false;
    const upload = (T) => { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.t); if (!T.dirty) return; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, T.c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); T.dirty = false; };
    const put = (pr, o) => { const u = pr.u; gl.uniformMatrix4fv(u.uM, false, o.m); gl.uniform3fv(u.uH, o.h); gl.uniform1f(u.uR, o.r); gl.uniform1f(u.uT, o.taper); const s = shape[o.mesh]; if (pr === main) { gl.uniform3fv(u.uC, o.rgb); if (o.tex) upload(o.tex); gl.uniform1i(u.uK, o.tex ? o.face : 0); } gl.bindVertexArray(s.a); gl.drawElements(gl.TRIANGLES, s.n, gl.UNSIGNED_SHORT, 0); };
    function resize() { const d = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 2 : 1.75), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (w !== W || h !== H) { W = canvas.width = Math.max(1, w); H = canvas.height = Math.max(1, h); } }
    function draw(t) {
      if (dead) return; resize(); update(t);
      const live = objs.filter((o) => o.on && o.k > .002); live.forEach((o) => { o.m = model(o); }); ground.m = model(ground);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(depth.p); gl.uniformMatrix4fv(depth.u.uVP, false, LVP);
      live.forEach((o) => put(depth, o));
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(main.p);
      const v = cfg.view(W / H, canvas.clientWidth), f = Math.tan((cfg.fov || 24) * Math.PI / 360), as = W / H, dist = Math.max(v.h / f, v.w / (f * as));
      const yaw = (cfg.yaw || 0) + sx * .16, pit = (cfg.pitch || .4) + sy * .07, T = cfg.target, eye = [T[0] + dist * Math.sin(yaw) * Math.cos(pit), T[1] + dist * Math.sin(pit), T[2] + dist * Math.cos(yaw) * Math.cos(pit)];
      const n = Math.max(.5, dist - 16), fr = dist + 20, P = new Float32Array([1 / (f * as), 0, 0, 0, 0, 1 / f, 0, 0, -(v.x || 0), -(v.y || 0), -(fr + n) / (fr - n), -1, 0, 0, -2 * fr * n / (fr - n), 0]);
      const u = main.u; gl.uniformMatrix4fv(u.uVP, false, mul(P, look(eye, T))); gl.uniformMatrix4fv(u.uL, false, LVP); gl.uniform3fv(u.uE, eye); gl.uniform3fv(u.uD, L); gl.uniform1f(u.uTx, (cfg.soft || .13) / size);
      gl.uniform1i(u.uS, 0); gl.uniform1i(u.uP, 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sm);
      gl.uniform1f(u.uG, 0); live.forEach((o) => put(main, o));
      if (cfg.ground !== false) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1f(u.uG, size * 1.5); put(main, ground); }
    }
    const moving = () => !Fin.calm.matches && seen && !document.hidden;
    function frame(now) { raf = 0; if (!moving()) return; if (t0 === null) t0 = now; sx += (mx - sx) * .05; sy += (my - sy) * .05; draw((now - t0) / 1000); raf = requestAnimationFrame(frame); }
    const kick = () => { if (!started) return; if (moving()) { if (!raf) raf = requestAnimationFrame(frame); } else if (Fin.calm.matches) draw(60); };
    let started = false;
    const go = () => { update = build(api) || update; started = true; canvas.classList.add("ready"); kick(); };
    Promise.all([document.fonts ? Promise.race([document.fonts.load('600 40px "Anek Latin"', "₹8"), new Promise((r) => setTimeout(r, 1200))]) : 0, Fin.opened]).then(go, go);
    addEventListener("resize", () => { if (started && !raf) draw(t0 === null ? 60 : (performance.now() - t0) / 1000); });
    addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    document.addEventListener("visibilitychange", kick);
    new IntersectionObserver((es) => { seen = es[0].isIntersecting; kick(); }).observe(canvas);
    canvas.addEventListener("webglcontextlost", () => { dead = true; canvas.hidden = true; });
    return { draw: (t) => draw(t) };
  };
})();
