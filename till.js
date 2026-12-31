// The counter in 3D: a belt, a scanner and one item at a time. Nothing here knows about the words except for labels on the boxes.
import * as T from 'three';
import { RoomEnvironment } from './lib/RoomEnvironment.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, HOME = -1.05, OUT = 5.2;
const mat = (color, roughness = .5, metalness = 0, more = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: metalness > .5 ? .9 : .38, ...more });
const mesh = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z), cyl = (a, b, h, m, x, y, z, n = 48) => mesh(new T.CylinderGeometry(a, b, h, n), m, x, y, z);
const group = (...kids) => { const g = new T.Group(); g.add(...kids); return g; };
function label(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const words = (g, text, x, y, size, colour, font = 'Bric', weight = 800) => { g.fillStyle = colour; g.font = `${weight} ${size}px ${font}`; g.textAlign = 'center'; g.fillText(text, x, y); };

const MAKE = [
  () => { // camcorder tape
    const shell = mat('#24262c', .42), face = label(900, 540, (g, w, h) => { g.fillStyle = '#24262c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff6dd'; g.beginPath(); g.roundRect(60, 40, w - 120, h - 250, 18); g.fill(); g.fillStyle = '#ff5a2c'; g.fillRect(60, 40, w - 120, 46); words(g, 'LMUN ’25', w / 2, 178, 92, '#1d1512'); words(g, 'do not erase. ever.', w / 2, 250, 54, '#1d1512', 'Mono', 600); g.fillStyle = '#0d0e11'; g.beginPath(); g.roundRect(170, 335, w - 340, 160, 20); g.fill(); });
    const reel = x => { const r = group(cyl(.12, .12, .03, mat('#f3f1ea', .5), 0, 0, 0)); for (let i = 0; i < 6; i++) { const t = box(.035, .034, .05, mat('#24262c'), Math.cos(i / 6 * 6.283) * .075, .004, Math.sin(i / 6 * 6.283) * .075); r.add(t); } r.position.set(x, .165, .305); r.name = 'spin'; return r; };
    const g = group(box(1.5, .3, .95, [shell, shell, mat('#fff', .5, 0, { map: face }), shell, shell, shell], 0, 0, 0), reel(-.3), reel(.3)); g.rotation.x = .62; g.position.y = .42; return group(g);
  },
  () => { // alarm clock
    const red = mat('#0f9d8f', .3), steel = mat('#e9e4da', .18, 1), face = label(512, 512, (g, w) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, w, w); g.translate(256, 256); for (let i = 0; i < 60; i++) { g.save(); g.rotate(i / 60 * 6.283); g.fillStyle = '#1d1512'; g.fillRect(-3, -226, i % 5 ? 4 : 10, i % 5 ? 14 : 34); g.restore(); } for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.283; words(g, String(i), Math.sin(a) * 162, -Math.cos(a) * 162 + 18, 52, '#1d1512'); } const hand = (a, l, t, c) => { g.save(); g.rotate(a); g.fillStyle = c; g.beginPath(); g.roundRect(-t / 2, -l, t, l + 26, t / 2); g.fill(); g.restore(); }; hand(2 / 12 * 6.283, 108, 22, '#1d1512'); hand(0, 172, 14, '#1d1512'); hand(2.6, 180, 5, '#ff3b1f'); g.beginPath(); g.arc(0, 0, 15, 0, 7); g.fillStyle = '#ff3b1f'; g.fill(); });
    const body = cyl(.58, .58, .34, [red, mat('#fff', .35, 0, { map: face }), red]); body.rotation.set(Math.PI / 2, Math.PI / 2, 0); const rim = mesh(new T.TorusGeometry(.58, .05, 16, 64), steel, 0, 0, .17); const g = group(body, rim);
    for (const s of [-1, 1]) { const bell = mesh(new T.SphereGeometry(.23, 32, 16, 0, 6.283, 0, 1.57), steel, s * .36, .55, 0); bell.rotation.z = -s * .6; const leg = cyl(.045, .03, .32, steel, s * .38, -.6, 0); leg.rotation.z = s * .5; g.add(bell, leg); }
    const arch = mesh(new T.TorusGeometry(.2, .028, 12, 32, Math.PI), steel, 0, .76, 0); g.add(arch, box(.05, .2, .05, steel, 0, .66, 0)); g.position.y = .74; g.rotation.x = -.16; g.name = 'ring'; return group(g);
  },
  () => { // carton of tiny scoldings
    const front = label(640, 860, (g, w, h) => { g.fillStyle = '#ffd21f'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, 300); g.fillStyle = '#d9203a'; g.beginPath(); for (let i = 0; i < 36; i++) { const r = i % 2 ? 215 : 285; g.lineTo(Math.cos(i / 36 * 6.283) * r, Math.sin(i / 36 * 6.283) * r * .82); } g.fill(); g.rotate(-.07); words(g, 'TINY', 0, -34, 142, '#fff'); words(g, 'SCOLDINGS', 0, 74, 88, '#fff'); g.restore(); words(g, 'FAMILY PACK', w / 2, 640, 76, '#1d1512'); words(g, '100% for your own good', w / 2, 708, 40, '#1d1512', 'Mono', 600); g.fillStyle = '#1d1512'; g.fillRect(0, 768, w, 92); words(g, 'now 40% louder', w / 2, 830, 50, '#ffd21f'); }), side = mat('#eec010', .6), g = group(box(.98, 1.32, .44, [side, side, side, side, mat('#fff', .5, 0, { map: front }), side], 0, .66, 0)); g.children[0].rotation.y = .32; return g;
  },
  () => { // a can
    const wrap = label(1400, 700, (g, w, h) => { const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#f4f6fa'); k.addColorStop(1, '#c4ccd9'); g.fillStyle = k; g.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) { const x = i * 700; g.fillStyle = '#1742c9'; for (const [a, b] of [[0, 90], [610, 700]]) { g.beginPath(); g.moveTo(x + a, 0); g.lineTo(x + b, 0); g.lineTo(x + b, h); g.lineTo(x + a, h); g.fill(); } g.fillRect(x, 560, 700, 140); words(g, 'HER', x + 350, 270, 168, '#e0162b'); words(g, 'FAVOURITE', x + 350, 372, 92, '#e0162b'); words(g, 'not mine', x + 350, 450, 48, '#1d1512', 'Mono', 700); } }), al = mat('#e6eaf0', .2, 1);
    const g = group(cyl(.36, .36, 1.12, [mat('#fff', .24, .55, { map: wrap }), al, al], 0, .68, 0, 72), cyl(.31, .36, .08, al, 0, 1.28, 0), cyl(.36, .3, .1, al, 0, .07, 0), mesh(new T.TorusGeometry(.305, .02, 12, 48).rotateX(Math.PI / 2), al, 0, 1.32, 0), mesh(new T.TorusGeometry(.075, .02, 10, 24).rotateX(Math.PI / 2).scale(1, 1, 1.4), al, 0, 1.335, .09)); g.children[0].rotation.y = -Math.PI / 2 + .1; return g;
  },
  () => { // momos and chutney
    const g = group(mesh(new T.LatheGeometry([[0, .03], [.62, .03], [.84, .12], [.88, .17], [.84, .16], [.6, .07], [0, .07]].map(p => new T.Vector2(...p)), 72), mat('#e8eef4', .22, 0, { side: T.DoubleSide }))), dough = mat('#fff0d6', .5);
    const geo = new T.SphereGeometry(.21, 48, 32), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const h = (y / .21 + 1) / 2, a = Math.atan2(z, x), pleat = 1 + .15 * Math.sin(a * 11 + h * 3.4) * h ** 1.4, pinch = h > .74 ? 1 - (h - .74) * 1.7 : 1; x *= pleat * pinch; z *= pleat * pinch; y = h > .8 ? y + (h - .8) * .24 : Math.max(y, -.13); p.setXYZ(i, x, y, z); } geo.computeVertexNormals();
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .25, m = mesh(geo, dough, Math.cos(a) * .55, .21, Math.sin(a) * .55); m.rotation.y = i * 1.3; m.scale.setScalar(.96 + .07 * Math.sin(i * 5)); g.add(m); }
    g.add(mesh(new T.LatheGeometry([[0, .08], [.17, .08], [.24, .26], [.22, .26], [.16, .12]].map(q => new T.Vector2(...q)), 48), mat('#f7f7f2', .25, 0, { side: T.DoubleSide })), cyl(.205, .18, .06, mat('#c81d0e', .16), 0, .2, 0)); g.rotation.x = .16; return group(g);
  },
  () => { // the empty bag
    const paper = mat('#fff', .75, 0, { side: T.DoubleSide, map: label(700, 760, (g, w, h) => { g.fillStyle = '#ff8fc4'; g.fillRect(0, 0, w, h); words(g, 'OURS', w / 2, 410, 210, '#7a0f3f'); words(g, 'currently empty', w / 2, 482, 50, '#7a0f3f', 'Mono', 600); }) }), plain = mat('#f07fb5', .75, 0, { side: T.DoubleSide }), rope = mat('#7a0f3f', .8), g = new T.Group();
    const side = (w, m, x, z, r) => { const s = mesh(new T.PlaneGeometry(w, 1.1), m, x, .55, z); s.rotation.y = r; g.add(s); }; side(1, paper, 0, .22, 0); side(1, plain, 0, -.22, Math.PI); side(.44, plain, .5, 0, Math.PI / 2); side(.44, plain, -.5, 0, -Math.PI / 2); g.add(box(1, .02, .44, plain, 0, .01, 0)); for (const z of [.22, -.22]) g.add(mesh(new T.TorusGeometry(.2, .022, 10, 32, Math.PI), rope, 0, 1.08, z)); g.rotation.y = -.26; return group(g);
  },
];

export function till(cv) {
  const r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NoToneMapping;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60), env = new T.PMREMGenerator(r); s.environment = env.fromScene(new RoomEnvironment(r), .04).texture;
  const sun = new T.DirectionalLight('#fff3e0', 2.3); sun.position.set(-3, 6.5, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); s.add(sun);
  // counter, belt, scanner
  const steel = mat('#c9ccd1', .3, .9), tile = label(512, 512, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.fillStyle = '#dfe3e4'; for (let i = 0; i < 4; i++) { g.fillRect(0, i * 128, w, 5); for (let j = 0; j < 2; j++) g.fillRect(j * 256 + (i % 2) * 128, i * 128, 5, 128); } }); tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.repeat.set(9, 3);
  const rubber = label(256, 256, (g, w) => { g.fillStyle = '#26262b'; g.fillRect(0, 0, w, w); g.fillStyle = '#303037'; for (let i = 0; i < 8; i++) g.fillRect(i * 32, 0, 3, w); g.fillStyle = '#3f3f48'; g.fillRect(0, 0, 9, w); }); rubber.wrapS = rubber.wrapT = T.RepeatWrapping; rubber.repeat.set(5, 1);
  s.add(box(14, 2, 3.5, mat('#fff', .3, 0, { map: tile }), 0, -1.13, -.1), box(14, .1, 2.1, mat('#fff', .85, 0, { map: rubber }), 0, -.08, 0), box(14, .16, .13, steel, 0, -.05, 1.12), box(14, .16, .13, steel, 0, -.05, -1.12));
  const beam = mat('#ff1a1a', .4, 0, { emissive: '#ff1010', emissiveIntensity: 1 }), glow = new T.PointLight('#ff2a1a', 2.4, 2.4), hood = mat('#2b2422', .4), wash = new T.Mesh(new T.PlaneGeometry(.44, 2), new T.MeshBasicMaterial({ color: '#ff2a1a', transparent: true, opacity: .22 })); wash.rotation.x = -Math.PI / 2; wash.position.y = -.012; const line = box(.05, .012, 1.9, beam, 0, -.02, 0); line.castShadow = false; glow.position.set(0, .5, .2);
  s.add(box(.5, .02, 2.02, mat('#101014', .08, .3), 0, -.025, 0), line, wash, glow, box(.16, 1.7, .16, steel, 0, .7, -1.42), box(.62, .34, .5, hood, 0, 1.6, -1.3), box(.44, .07, .03, beam, 0, 1.57, -1.04));

  let item = null, held = false, goal = HOME, state = 'idle', done = null, onScan = null, flash = 0, belt = 0, tx = 0, last = 0, moved = 0, sx = 0, live = false, rolling = false;
  const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), -.45), hit = new T.Vector3();
  const where = e => { const b = cv.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, cam); return ray.ray.intersectPlane(plane, hit) ? hit.x : 0; };
  function read() { if (state !== 'ready') return; state = 'scanned'; flash = 1; navigator.vibrate?.(20); onScan(); setTimeout(() => { held = false; goal = OUT; state = 'leaving'; }, calm ? 0 : 240); }
  const auto = () => { if (state === 'ready') { held = false; goal = .02; } };
  cv.addEventListener('pointerdown', e => { if (state !== 'ready' || Math.abs(where(e) - item.position.x) > 1.1) return; cv.setPointerCapture(e.pointerId); held = true; moved = 0; sx = e.clientX; tx = item.position.x - where(e); });
  cv.addEventListener('pointermove', e => { if (!held) return; moved = Math.max(moved, Math.abs(e.clientX - sx)); goal = Math.max(-1.5, Math.min(1.4, where(e) + tx)); });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { if (!held) return; held = false; if (state !== 'ready') return; if (moved < 8) auto(); else goal = HOME; });
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; const d = Math.max(5.6, 7.9 / Math.min(1.9, cam.aspect * 1.16)); cam.position.set(0, d * .52, d * .9); cam.lookAt(0, .42, 0); cam.updateProjectionMatrix(); } new ResizeObserver(size).observe(cv); size();
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!live) return; let v = 0;
    if (item) {
      const p = item.position, was = p.x; if (held || state === 'scanned' || goal === .02 && state === 'ready') p.x += (goal - p.x) * Math.min(1, dt * (held ? 18 : 5)); else { const gap = goal - p.x; p.x += Math.sign(gap) * Math.min(Math.abs(gap), dt * (calm ? 99 : state === 'leaving' ? 7 : 4.4)); }
      v = (p.x - was) / (dt || 1); p.y += ((held ? .16 : 0) - p.y) * Math.min(1, dt * 12); item.rotation.z += (-v * .035 - item.rotation.z) * Math.min(1, dt * 9);
      if (state === 'arriving' && p.x >= HOME - .01) { state = 'ready'; if (rolling) auto(); } if (state === 'ready' && p.x > -.12) read(); if (state === 'leaving' && p.x >= OUT - .02) { s.remove(item); item = null; state = 'idle'; done(); }
      item?.traverse(o => { if (o.name === 'spin') o.rotation.y -= dt * 2.2; if (o.name === 'ring' && !calm) o.rotation.z = Math.sin(t / 28) * .03 * (Math.sin(t / 700) > .3); });
    }
    if (state === 'arriving' || state === 'leaving') belt += dt * (state === 'leaving' ? 7 : 4.4); rubber.offset.x = -belt * 5 / 14; flash = Math.max(0, flash - dt * 3); const pulse = calm ? 1 : .85 + .15 * Math.sin(t / 130); beam.emissive.set(flash > .05 ? '#19ff8c' : '#ff1010'); beam.color.set(flash > .05 ? '#19ff8c' : '#ff1a1a'); glow.color.set(flash > .05 ? '#19ff8c' : '#ff2a1a'); wash.material.color.copy(glow.color); glow.intensity = 2.4 * pulse + flash * 14; wash.material.opacity = .2 * pulse + flash * .5;
    r.render(s, cam);
  }
  requestAnimationFrame(frame);
  return { auto, run(on) { live = on; if (item) { s.remove(item); item = null; } state = 'idle'; }, bring(i, scanned, byItself) { return new Promise(ok => { rolling = byItself; item = MAKE[i](); item.position.x = calm ? HOME : -4.6; goal = HOME; state = 'arriving'; onScan = scanned; done = ok; s.add(item); }); } };
}
