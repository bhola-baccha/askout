// One piece of cloth. A canvas is painted (dye, print, embroidery), then hung on a small physics mesh and lit in WebGL.
const Cloth = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, W = 900, H = 1080, ASP = H / W, COLS = 24, ROWS = 28, PEGS = 5;
  const cv = document.getElementById('cloth'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const paint = make(W, H), g = paint.getContext('2d'), mask = make(W, H), m = mask.getContext('2d'), sewn = make(W, H), s = sewn.getContext('2d');

  // ---- painting ------------------------------------------------------------------------------
  const PRINT = {
    Plain() {},
    Zebra(c) { c.lineCap = 'round'; for (let y = -60; y < H + 80; y += 74) for (let k = 0; k < 4; k++) { c.lineWidth = 20 + 13 * Math.sin(y * 3 + k * 5); c.beginPath(); const x = k * 245 - 50 + 60 * Math.sin(y); c.moveTo(x, y); c.bezierCurveTo(x + 70, y + 62, x + 130, y - 52, x + 205, y + 26); c.stroke(); } },
    Stripes(c) { for (let x = 24; x < W; x += 75) { c.fillRect(x, 0, 26, H); c.fillRect(x + 38, 0, 5, H); } },
    Checks(c) { c.globalAlpha = .55; for (let i = 0; i < H; i += 120) { c.fillRect(0, i + 20, W, 48); c.fillRect(i + 20, 0, 48, H); } c.globalAlpha = 1; for (let i = 0; i < H; i += 120) { c.fillRect(0, i + 92, W, 4); c.fillRect(i + 92, 0, 4, H); } },
    Bandhani(c) { const dot = (x, y, r) => { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); c.lineWidth = r * .72; c.stroke(); }; for (let j = 0, y = 70; y < H; y += 135, j++) for (let x = j % 2 ? 0 : 90; x <= W; x += 180) { dot(x, y, 7); for (const [n, r] of [[8, 25], [14, 46]]) for (let i = 0; i < n; i++) dot(x + Math.cos(i / n * 6.283) * r, y + Math.sin(i / n * 6.283) * r, 5); dot(x + 90, y, 5); } },
    Buti(c) { for (let j = 0, y = 62; y < H; y += 112, j++) for (let x = j % 2 ? 20 : 86; x < W + 40; x += 132) { c.save(); c.translate(x, y); c.rotate(Math.sin(x * 7 + y) * .35); c.lineWidth = 4; c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(9, 28, 0, 46); c.stroke(); for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 11, 32, 11, 5, d * -.6, 0, 7); c.fill(); } for (let i = 0; i < 6; i++) { c.save(); c.rotate(i / 6 * 6.283); c.beginPath(); c.ellipse(0, -14, 7.5, 12, 0, 0, 7); c.fill(); c.restore(); } c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill(); c.restore(); } },
  };
  const layer = make(W, H), l = layer.getContext('2d');
  function print(name, colour) { l.clearRect(0, 0, W, H); l.save(); l.fillStyle = l.strokeStyle = colour; PRINT[name](l); l.restore(); }
  function dye(d) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = d.bg; g.fillRect(0, 0, W, H); print(d.print, d.ink); g.drawImage(layer, 0, 0);
    if (d.border) { g.fillStyle = d.ink; g.fillRect(0, H - 92, W, 92); g.fillStyle = d.thread; g.fillRect(0, H - 92, W, 6); g.fillRect(0, H - 16, W, 6); for (let x = 0; x < W; x += 45) { g.beginPath(); g.moveTo(x + 5, H - 26); g.lineTo(x + 22.5, H - 74); g.lineTo(x + 40, H - 26); g.fill(); } }
  }
  // letters: find the biggest size that fits, one line at a time
  function layout(d) {
    const box = W * .84, room = H * (d.border ? .74 : .82), out = []; let sum = 0;
    d.text.forEach((t, i) => { m.font = `400 100px ${d.font}`; const size = Math.min(100 * box / m.measureText(t).width, d.mess ? [150, 128, 190, 140][i % 4] : 300); out.push({ t, size, x: W / 2 + (d.mess ? [-30, 34, -12, 40][i % 4] : 0), r: d.mess ? [-.07, .05, -.03, .08][i % 4] : 0 }); sum += size * 1.04; });
    const k = Math.min(1, room / sum); let y = (d.border ? H * .44 : H * .49) - sum * k / 2; for (const o of out) { o.size *= k; y += o.size * 1.04; o.y = y - o.size * .27; } return out;
  }
  function letters(d, only) { m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, W, H); m.fillStyle = '#000'; m.textAlign = 'center'; layout(d).forEach((o, i) => { if (only !== undefined && i !== only) return; m.save(); m.translate(o.x, o.y); m.rotate(o.r); m.font = `400 ${o.size}px ${d.font}`; m.fillText(o.t, 0, 0); m.restore(); }); }
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  const thread = make(W, H), th = thread.getContext('2d'); let threadColour = '';
  function sew(d) { // satin stitch: thousands of short slanted threads, cut to the shape of the letters
    if (threadColour !== d.thread) { threadColour = d.thread; th.fillStyle = shade(d.thread, -.12); th.fillRect(0, 0, W, H); th.lineCap = 'round'; const tones = [-.24, -.1, 0, .12, .28].map(k => shade(d.thread, k)); let i = 0; for (let y = 0; y < H + 20; y += 4) for (let x = -20 + (y * 7) % 23; x < W; x += 23) { th.strokeStyle = tones[i++ * 7 % 5]; th.lineWidth = 2.6; th.beginPath(); th.moveTo(x, y); th.lineTo(x + 21, y - 9); th.stroke(); } }
    letters(d); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, W, H); s.drawImage(mask, 0, 0); s.globalCompositeOperation = 'source-in'; s.drawImage(thread, 0, 0);
  }
  function halo(d) { if (d.mess) return; g.save(); g.shadowColor = 'transparent'; g.strokeStyle = d.bg; g.lineWidth = 30; g.lineJoin = 'round'; g.textAlign = 'center'; for (const o of layout(d)) { g.font = `400 ${o.size}px ${d.font}`; g.strokeText(o.t, o.x, o.y); } g.restore(); } // keeps the print out from behind the letters
  function lay(d, upto = 1) { // put the embroidery on the cloth, optionally only the first part of it
    dye(d); g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowOffsetY = 4; g.shadowBlur = 5; let needle = null;
    if (upto >= 1) { halo(d); g.drawImage(sewn, 0, 0); } else { const rows = layout(d), n = rows.length, at = upto * n; g.beginPath(); rows.forEach((o, i) => { const k = Math.max(0, Math.min(1, at - i)), top = o.y - o.size * .86, h = o.size * 1.16; g.rect(0, top, W * (.05 + .9 * k) * (k > 0), h); if (k > 0 && k < 1) needle = [W * (.05 + .9 * k), o.y - o.size * .3 + Math.sin(upto * 260) * o.size * .3]; }); g.clip(); halo(d); g.drawImage(sewn, 0, 0); }
    g.restore(); if (needle) { const [x, y] = needle; g.save(); g.translate(x, y); g.rotate(.5); g.shadowColor = '#0008'; g.shadowBlur = 8; g.shadowOffsetY = 7; g.fillStyle = '#f4f6fa'; g.beginPath(); g.moveTo(0, 0); g.lineTo(96, -5); g.quadraticCurveTo(106, 0, 96, 5); g.fill(); g.restore(); }
  }

  // ---- the mesh --------------------------------------------------------------------------------
  const N = COLS * ROWS, P = new Float32Array(N * 3), Q = new Float32Array(N * 3), NRM = new Float32Array(N * 3), UV = new Float32Array(N * 2), pins = [], links = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const i = r * COLS + c, u = c / (COLS - 1), v = r / (ROWS - 1); UV[i * 2] = u; UV[i * 2 + 1] = v; P[i * 3] = Q[i * 3] = (u - .5) * .97; P[i * 3 + 1] = Q[i * 3 + 1] = -v * ASP; P[i * 3 + 2] = Q[i * 3 + 2] = .012 * Math.sin(u * 12.566); }
  const link = (a, b, k) => links.push([a, b, Math.hypot((UV[a * 2] - UV[b * 2]), (UV[a * 2 + 1] - UV[b * 2 + 1]) * ASP), k]);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const i = r * COLS + c; if (c + 1 < COLS) link(i, i + 1, 1); if (r + 1 < ROWS) link(i, i + COLS, 1); if (c + 1 < COLS && r + 1 < ROWS) { link(i, i + COLS + 1, .35); link(i + 1, i + COLS, .35); } if (c + 3 < COLS) link(i, i + 3, .06); if (r + 3 < ROWS) link(i, i + COLS * 3, .06); }
  for (let k = 0; k < PEGS; k++) { const c = Math.round(k / (PEGS - 1) * (COLS - 1)); pins.push([c, P[c * 3]]); }
  let grab = null, tilt = 0, gust = 0, time = 0;
  function step(dt) {
    time += dt; const g2 = -2.6 * dt * dt, wind = calm ? 0 : (.16 + gust) * dt * dt; gust *= .985;
    for (let i = 0; i < N; i++) { const a = i * 3; for (let k = 0; k < 3; k++) { const v = (P[a + k] - Q[a + k]) * .982; Q[a + k] = P[a + k]; P[a + k] += v; } P[a + 1] += g2; P[a + 2] += wind * Math.sin(time * 1.3 + P[a] * 3.4 + P[a + 1] * 2.2) * (1 + .6 * Math.sin(time * .53)); P[a] += ((UV[i * 2] - .5) * .97 - P[a]) * .006 + wind * .2 * Math.sin(time * .9 + P[a + 1] * 2); }
    for (let n = 0; n < 7; n++) {
      for (const [a, b, len, k] of links) { const i = a * 3, j = b * 3, x = P[j] - P[i], y = P[j + 1] - P[i + 1], z = P[j + 2] - P[i + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6; if (k < .1 && d > len) continue; const f = (d - len) / d * .5 * k; P[i] += x * f; P[i + 1] += y * f; P[i + 2] += z * f; P[j] -= x * f; P[j + 1] -= y * f; P[j + 2] -= z * f; }
      if (grab) { const i = grab.i * 3; P[i] += (grab.x - P[i]) * .5; P[i + 1] += (grab.y - P[i + 1]) * .5; P[i + 2] += (.13 - P[i + 2]) * .3; }
      for (const [c, x] of pins) { P[c * 3] = x; P[c * 3 + 1] = -Math.max(0, x * tilt + .485 * Math.abs(tilt)); P[c * 3 + 2] = 0; }
    }
  }
  function normals() { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const i = r * COLS + c, L = (c ? i - 1 : i) * 3, R = (c < COLS - 1 ? i + 1 : i) * 3, U = (r ? i - COLS : i) * 3, D = (r < ROWS - 1 ? i + COLS : i) * 3, ax = P[R] - P[L], ay = P[R + 1] - P[L + 1], az = P[R + 2] - P[L + 2], bx = P[U] - P[D], by = P[U + 1] - P[D + 1], bz = P[U + 2] - P[D + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, d = Math.hypot(x, y, z) || 1; NRM[i * 3] = x / d; NRM[i * 3 + 1] = y / d; NRM[i * 3 + 2] = z / d; } }

  // ---- drawing ----------------------------------------------------------------------------------
  let vw = 1, vh = 1, scale = 1, top = 0, dpr = 1, U = {}, A, B, buf, spread = 2, centre = [.5, .5], live = true, wake = 0;
  const TOP = 46;
  function size() { vw = cv.clientWidth || 1; vh = cv.clientHeight || 1; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = vw * dpr; cv.height = vh * dpr; scale = Math.min(vw * .84, 470, (vh - 90 - TOP - 16) / (ASP + .02)); const p = document.getElementById('pegs'); p.textContent = ''; for (const [, x] of pins) { const e = document.createElement('i'); e.style.left = vw / 2 + x * scale + 'px'; e.style.top = TOP - 2 + 'px'; e.dataset.x = x; p.append(e); } place(); }
  function place() { for (const e of document.getElementById('pegs').children) e.style.transform = `translateY(${Math.max(0, e.dataset.x * tilt + .485 * Math.abs(tilt)) * scale}px)`; }
  function tex(unit) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; }
  function put(unit, src) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, unit ? B : A); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); }
  function setup() {
    const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, `attribute vec3 p,n;attribute vec2 t;uniform vec2 v;uniform float s,y;uniform vec3 o;varying vec3 N;varying vec2 T;void main(){N=n;T=t;float k=1.+p.z*.55;vec2 q=vec2(v.x*.5+(p.x*k+o.x)*s,y-(p.y+o.y)*s);gl_Position=vec4(q.x/v.x*2.-1.,1.-q.y/v.y*2.,-p.z*.5+o.z,1.);}`));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform sampler2D a,b;uniform vec2 c;uniform float r,h;varying vec3 N;varying vec2 T;
      float R(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float F(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(R(i),R(i+vec2(1,0)),f.x),mix(R(i+vec2(0,1)),R(i+vec2(1,1)),f.x),f.y);}
      void main(){if(h>.5){vec2 e=min(T,1.-T);gl_FragColor=vec4(0.,0.,0.,.2*smoothstep(0.,.05,min(e.x,e.y)));return;}
        float d=distance(T*vec2(1.,1.2),c*vec2(1.,1.2))+.16*(F(T*7.)-.5)+.07*(F(T*24.)-.5),k=smoothstep(r,r-.05,d);vec3 q=mix(texture2D(a,T).rgb,texture2D(b,T).rgb,k);
        q*=1.-.3*smoothstep(.07,0.,abs(d-r+.02))*step(.01,r)*step(r,1.7);
        vec3 n=normalize(N);vec2 w=T*vec2(230.,276.);float we=sin(w.x*6.283)*sin(w.y*6.283);n.xy+=.05*vec2(cos(w.x*6.283),cos(w.y*6.283));n=normalize(n);if(n.z<0.)n=-n;
        vec3 L=normalize(vec3(-.55,.5,.72));float l=dot(n,L),sp=pow(max(dot(n,normalize(L+vec3(0,0,1))),0.),16.);q=q*(.34+.86*max(l,0.)+.035*we)+vec3(1.,.95,.88)*sp*.07;gl_FragColor=vec4(q,1.);}`));
    gl.linkProgram(p); gl.useProgram(p); for (const n of ['v', 's', 'y', 'o', 'a', 'b', 'c', 'r', 'h']) U[n] = gl.getUniformLocation(p, n);
    const idx = []; for (let r = 0; r < ROWS - 1; r++) for (let c = 0; c < COLS - 1; c++) { const i = r * COLS + c; idx.push(i, i + COLS, i + 1, i + 1, i + COLS, i + COLS + 1); } buf = { n: idx.length, p: gl.createBuffer(), q: gl.createBuffer() };
    const at = (name, b, k, data, use) => { const i = gl.getAttribLocation(p, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 0, 0); };
    at('p', buf.p, 3, P, gl.DYNAMIC_DRAW); at('n', buf.q, 3, NRM, gl.DYNAMIC_DRAW); at('t', gl.createBuffer(), 2, UV, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    A = tex(0); B = tex(1); gl.uniform1i(U.a, 0); gl.uniform1i(U.b, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  }
  let last = 0, spare = 0;
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!live && t > wake) return;
    if (cv.clientWidth !== vw || cv.clientHeight !== vh) size(); spare += dt; for (let n = 0; spare > 1 / 60 && n < 3; n++) { step(1 / 60); spare -= 1 / 60; } if (spare > .05) spare = 0;
    if (spread < 1.9) { spread += dt * (calm ? 99 : 1.05); if (spread >= 1.9) put(0, paint); } normals();
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.bindBuffer(gl.ARRAY_BUFFER, buf.p); gl.bufferSubData(gl.ARRAY_BUFFER, 0, P); gl.bindBuffer(gl.ARRAY_BUFFER, buf.q); gl.bufferSubData(gl.ARRAY_BUFFER, 0, NRM);
    gl.uniform2f(U.v, vw, vh); gl.uniform1f(U.s, scale); gl.uniform1f(U.y, TOP + 4); gl.uniform2f(U.c, ...centre); gl.uniform1f(U.r, spread);
    gl.uniform1f(U.h, 1); gl.uniform3f(U.o, .035, -.045, .5); gl.drawElements(gl.TRIANGLES, buf.n, gl.UNSIGNED_SHORT, 0); gl.uniform1f(U.h, 0); gl.uniform3f(U.o, 0, 0, 0); gl.drawElements(gl.TRIANGLES, buf.n, gl.UNSIGNED_SHORT, 0);
  }
  const point = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - vw / 2) / scale, -(e.clientY - r.top - TOP - 4) / scale]; };
  cv.addEventListener('pointerdown', e => { const [x, y] = point(e); let best = .02, i = -1; for (let k = COLS; k < N; k++) { const d = (P[k * 3] - x) ** 2 + (P[k * 3 + 1] - y) ** 2; if (d < best) { best = d; i = k; } } if (i < 0) return; cv.setPointerCapture(e.pointerId); grab = { i, x, y }; navigator.vibrate?.(5); });
  cv.addEventListener('pointermove', e => { if (!grab) return; const [x, y] = point(e), u = UV[grab.i * 2] - .5, v = -UV[grab.i * 2 + 1] * ASP, dx = x - u, dy = y - v, k = Math.min(1, .3 / (Math.hypot(dx, dy) || 1)); grab.x = u + dx * k; grab.y = v + dy * k; });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, () => grab = null);

  let sewing = 0;
  return {
    canvas: paint, W, H,
    start(d) { if (!gl) { cv.replaceWith(paint); paint.id = 'cloth'; paint.style.objectFit = 'contain'; sew(d); lay(d); return; } setup(); size(); sew(d); lay(d); put(0, paint); put(1, paint); requestAnimationFrame(frame); },
    // change the cloth: the new dye spreads from `from` (0..1 across the cloth)
    wear(d, from = [.5, .4]) { sewing++; if (gl && spread < 1.9) put(0, paint); sew(d); lay(d); if (!gl) return; centre = from; spread = 0; put(1, paint); gust = calm ? 0 : .9; },
    stitch(d, ms = 5200) { const me = ++sewing; sew(d); lay(d, calm ? 1 : 0); if (gl) { spread = 2; put(0, paint); put(1, paint); } if (calm) return Promise.resolve(); return new Promise(done => { let t0 = 0, prev = 0; requestAnimationFrame(function go(t) { if (me !== sewing) return done(); t0 ||= t; const k = Math.min(1, (t - t0) / ms); if (t - prev > 30 || k === 1) { prev = t; lay(d, k); if (gl) { put(0, paint); put(1, paint); } } k < 1 ? requestAnimationFrame(go) : done(); }); }); },
    blank(d) { dye(d); const c = make(W, H); c.getContext('2d').drawImage(paint, 0, 0); return c; }, // the cloth without words
    tilt(v) { tilt = v; place(); }, gust() { gust = calm ? 0 : 1.6; },
    show(on) { live = on; wake = performance.now() + 1000; },
    pattern(name, colour, bg) { const c = make(300, 300), x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, 300, 300); print(name, colour); x.drawImage(layer, 0, 0, W, W, 0, 0, 300, 300); return c.toDataURL(); },
  };
})();
