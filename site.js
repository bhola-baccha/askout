(() => {
  const $ = s => document.querySelector(s), panel = $('#panel'), stage = $('#stage'), rack = $('#rack'), root = document.documentElement.style, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const el = (parent, tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; parent?.append(e); return e; }, wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  const MESS = { bg: '#b7f700', print: 'Zebra', ink: '#c04bff', thread: '#e0002a', font: 'comic', mess: true, border: false };
  let look = { ...MESS }, colour = null, printed = null, font = null, straight = false, began = 0, took = 0, bans = 0, at = 0;
  const cloth = lines => ({ ...look, text: lines }), wear = (lines, from) => { Cloth.wear(cloth(lines), from); $('#cloth').setAttribute('aria-label', 'A piece of cloth that says: ' + lines.join(' ')); };
  const head = (h, p) => { el(panel, 'h1', h); if (p) el(panel, 'p', p); }, go = (text, fn, cls = '', parent = panel) => { const b = el(parent, 'button', text, 'go ' + cls); b.onclick = fn; return b; };
  const next = () => to(at + 1), press = (box, b) => { for (const x of box.children) x.setAttribute('aria-pressed', x === b); };

  // a row of things to try on, with his reaction and a button once she has chosen
  function trying(items, chosen, dress, label) {
    const box = el(panel, 'div', '', 'pick'), say = el(panel, 'p', '', 'say'), done = go('Keep this', next); done.hidden = chosen === null;
    items.forEach((it, i) => { const b = label(box, it); b.setAttribute('aria-pressed', chosen === i); b.onclick = () => { press(box, b); dress(i, [(i + .5) / items.length, 1]); say.textContent = it.at(-1); done.hidden = false; }; }); if (chosen !== null) say.textContent = items[chosen].at(-1);
  }
  function setColour(i) { const [, bg, ink, thread, room] = COLOURS[i]; colour = i; look = { ...look, bg, ink, thread, border: true }; root.setProperty('--room', room); root.setProperty('--cloth', bg); }

  const GARMENT = { // drawn as flat clothes on a hanger
    shirt: 'M118 62 L88 74 L44 150 L78 172 L96 146 L96 262 L224 262 L224 146 L242 172 L276 150 L232 74 L202 62 Q160 92 118 62Z', kurta: 'M122 62 L90 74 L38 190 L72 206 L98 152 L86 322 L234 322 L222 152 L248 206 L282 190 L230 74 L198 62 Q160 82 122 62Z', hoodie: 'M114 66 Q82 70 70 92 L34 214 L70 226 L92 170 L92 262 L228 262 L228 170 L250 226 L286 214 L250 92 Q238 70 206 66 Q160 112 114 66Z',
    trousers: 'M100 250 L220 250 L230 470 L180 470 L161 304 L140 470 L90 470Z', shorts: 'M96 300 L224 300 L240 408 L172 408 L160 356 L148 408 L80 408Z',
  };
  const EXTRA = { shirt: '<path d="M160 82V262M118 62L140 100L160 80L180 100L202 62" /><circle cx="160" cy="120" r="3"/><circle cx="160" cy="160" r="3"/><circle cx="160" cy="200" r="3"/>', kurta: '<path d="M160 74V176M142 66Q160 84 178 66M150 176H170"/><circle cx="160" cy="100" r="3"/><circle cx="160" cy="128" r="3"/><circle cx="160" cy="156" r="3"/>', hoodie: '<path d="M114 66Q104 22 160 24Q216 22 206 66Q160 112 114 66M118 196H202L216 244H104ZM144 96V136M176 96V130"/>' };
  function hang(o) {
    const [tk, tp, ta, tb] = o.top, [lk, lp, la, lb] = o.low, cap = s => s[0].toUpperCase() + s.slice(1), pat = (id, p, a, b) => `<pattern id="${id}" width="150" height="150" patternUnits="userSpaceOnUse"><image href="${Cloth.pattern(cap(p), b, a)}" width="150" height="150"/></pattern>`;
    rack.innerHTML = `<svg viewBox="10 0 300 490" role="img"><defs>${pat('pt', tp, ta, tb)}${pat('pl', lp, la, lb)}<linearGradient id="fold"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".25" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#000" stop-opacity=".1"/><stop offset=".75" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>
      <path d="M160 50V26Q160 8 172 8Q184 8 182 20M160 48L104 74H216Z" fill="none" stroke="#6b4a38" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="${GARMENT[lk]}" fill="url(#pl)"/><path d="${GARMENT[lk]}" fill="url(#fold)"/><path d="${GARMENT[tk]}" fill="url(#pt)"/><path d="${GARMENT[tk]}" fill="url(#fold)"/><g fill="none" stroke="#0008" stroke-width="2.4" stroke-linejoin="round">${EXTRA[tk]}</g></svg>`;
    rack.firstElementChild.setAttribute('aria-label', o.t);
  }
  const ICON = { hand: 'M5 12l4 18h16l4-18M5 12q4 4 8 0t8 0t8 0M17 24v-6', iron: 'M4 26h26l-4-12H14q-8 0-10 12zM12 8h14l1 6', bag: 'M7 12h20l2 18H5zM12 12V9q0-5 5-5t5 5v3', sun: 'M17 11a6 6 0 1 0 0 12a6 6 0 0 0 0-12M17 3v3M17 28v3M3 17h3M28 17h3M7 7l2 2M25 25l2 2M27 7l-2 2M9 25l-2 2', no: 'M5 9h24v18H5zM5 9l24 18M29 9L5 27' };

  const STEPS = [
    () => { const t = TEXT.start; wear(t.cloth); head(t.h, t.p); go(t.go, next); },
    () => { const t = TEXT.proof; wear(t.cloth, [.5, 1]); el(panel, 'h1', t.h); for (const [who, q, d] of t.quotes) { const b = el(panel, 'div', q, 'q ' + who); el(b, 'small', who === 'me' ? `Me, ${d}` : `You, ${d}`); } go(t.go, () => { began ||= performance.now(); next(); }); },
    () => { const t = TEXT.colour; wear(t.cloth); head(t.h, t.p); trying(COLOURS, colour, (i, from) => { setColour(i); wear(['better', 'already?'], from); }, (box, c) => { const b = el(box, 'button', '', 'sw'); b.style.setProperty('--c', c[1]); b.setAttribute('aria-label', c[0]); return b; }); },
    () => { const t = TEXT.print; wear(t.cloth); head(t.h, t.p); trying(PRINTS, printed, (i, from) => { printed = i; look.print = PRINTS[i][0]; wear(t.cloth, from); }, (box, p) => el(box, 'button', p[0], 'opt')); },
    () => { const t = TEXT.font; wear(t.cloth); head(t.h, t.p); trying(FONTS, font, (i, from) => { font = i; look.font = FONTS[i][1]; look.mess = false; root.setProperty('--head', look.font); wear(t.cloth, from); }, (box, f) => { const b = el(box, 'button', f[0], 'opt'); b.style.fontFamily = f[1]; b.style.fontWeight = 400; b.style.fontSize = '20px'; return b; }); },
    () => { const t = TEXT.fit; wear(t.cloth); head(t.h, t.p); const r = el(panel, 'input'); r.type = 'range'; r.min = 0; r.max = 100; r.value = straight ? 50 : 0; r.setAttribute('aria-label', 'Straighten the cloth'); const say = el(panel, 'p', straight ? 'Straight.' : '', 'say'), d = go('It’s straight', next); d.hidden = !straight;
      r.oninput = () => { let v = +r.value; if (Math.abs(v - 50) < 5) v = 50; Cloth.tilt((50 - v) / 50 * .2); straight = v === 50; if (straight && d.hidden) { navigator.vibrate?.(12); Cloth.gust(); } d.hidden = !straight; say.textContent = straight ? 'There. That’s what straight looks like.' : v > 50 ? 'Too far. Even I can see that.' : ''; }; },
    () => { const t = TEXT.done; took ||= Math.max(1, Math.round((performance.now() - began) / 1000)); const s = took < 100 ? `${took} seconds` : `${Math.round(took / 60)} minutes`; Cloth.tilt(0); wear(t.cloth); head(t.h(s), t.p); go(t.go, next); },
    () => { let i = 0; bans = 0; counterReady(); const h = el(panel, 'h1'), p = el(panel, 'p', 'Real talk. Would you let me out of the house in this?', 'say'), row = el(panel, 'div', '', 'two'); const show = () => { hang(OUTFITS[i]); h.textContent = OUTFITS[i].t; }; let busy = false;
      const judge = async ban => { if (busy) return; busy = true; const o = OUTFITS[i]; bans += ban; p.textContent = ban ? o.ban : o.wear; rack.firstElementChild.style.animation = 'none'; rack.firstElementChild.classList.add(ban ? 'burn' : 'keep'); await wait(1900); if (!row.isConnected) return; if (++i < OUTFITS.length) { show(); busy = false; return; } rack.textContent = ''; const [a, b] = VERDICT(bans); h.textContent = a; p.textContent = b; row.textContent = ''; go('Show me the fine print', next, '', row).focus({ preventScroll: true }); document.body.classList.add('wide'); };
      go('Ban it', () => judge(true), '', row); go('Wear it', () => judge(false), 'alt', row); show(); },
    () => { const t = TEXT.care; el(panel, 'h1', t.h); const b = el(panel, 'div', '', 'label' + (colour === 2 || colour === 4 ? ' pale' : '')); el(b, 'b', t.name); el(b, 'p', t.made); const u = el(b, 'ul'); for (const [k, r] of t.rules) { const li = el(u, 'li'); li.innerHTML = `<svg viewBox="0 0 34 34" aria-hidden="true"><path d="${ICON[k]}"/></svg>`; el(li, 'span', r); } go(t.go, next); },
    async () => { // the counter: she slides the first thing over the scanner, the rest follow by themselves
      const paper = el(panel, 'div', '', 'paper'), here = () => paper.isConnected, b = counter.querySelector('button'), letters = []; let skipped = false, skip; const jump = new Promise(r => skip = () => { skipped = true; r(); });
      const print = async fill => { const old = paper.offsetHeight, part = el(paper, 'div'); fill(part); const h = paper.offsetHeight - (paper.children[1] ? old : 0), n = Math.max(3, Math.round(h / 12)); if (!calm && !skipped) await paper.animate([{ transform: `translateY(${h}px)` }, { transform: 'none' }], { duration: n * 30, easing: `steps(${n})` }).finished; };
      const line = i => print(p => { const [name, price, note] = BILL.items[i], r = el(p, 'b'), s = el(r, 'span'); p.className = 'line'; letters[i] = el(s, 'i', name[0]); s.append(name.slice(1)); el(r, 'span', price); el(p, 'small', note); });
      b.hidden = true; const shop = await counterReady(); if (!here()) return; shop?.run(true); await print(p => { el(p, 'h2', BILL.shop); BILL.lines.forEach(l => el(p, 'p', l)); });
      for (let i = 0; i < BILL.items.length && here(); i++) { let done; if (shop && !skipped) { b.hidden = false; b.textContent = i ? BILL.skip : BILL.first; b.onclick = i ? skip : shop.auto; await Promise.race([shop.bring(i, () => done = line(i), i > 0), jump]); } if (!here()) return; await (done || line(i)); }
      b.hidden = true; await print(p => { p.className = 'line total'; const r = el(p, 'b'); BILL.total.forEach(t => el(r, 'span', t)); }); await wait(700); if (!here()) return;
      shop?.run(false); document.body.classList.add('billed'); const h = el(panel, 'h1', BILL.h); await wait(700);
      for (const l of letters) { if (!here()) return; l.classList.add('lit'); navigator.vibrate?.(8); await wait(420); } if (!here()) return; el(panel, 'p', BILL.p); go(BILL.go, next); h.scrollIntoView({ block: 'nearest' }); },
    async () => { const t = TEXT.ask, me = at; $('#cloth').setAttribute('aria-label', 'Stitched on the cloth: ' + t.cloth.join(' ')); el(panel, 'h1', t.h); el(panel, 'p', t.p); const row = el(panel, 'div', '', 'two'); go(t.yes, next, '', row); go(t.no, () => to(13), 'alt', row); panel.style.opacity = calm ? 1 : 0; panel.inert = !calm; await Cloth.stitch(cloth(t.cloth)); if (at !== me || !row.isConnected) return; panel.style.transition = 'opacity .8s'; panel.style.opacity = 1; panel.inert = false; Cloth.gust(); navigator.vibrate?.(20); },
    () => { let i = 0, yes = 0; signed = null; // the terms, one at a time, then her signature
      const count = el(panel, 'p', '', 'count'), h = el(panel, 'h1'), p = el(panel, 'p'), row = el(panel, 'div', '', 'two');
      const act = async kind => { const me = i, here = () => row.isConnected && i === me; if (calm) return;
        if (kind === 'mood') for (const k of [3, 2, 5, 4]) { await wait(1300); if (!here()) return; const [, bg, ink, thread] = COLOURS[k]; Cloth.wear({ ...cloth(TERMS[0][0]), bg, ink, thread }, [Math.random(), Math.random()]); }
        if (kind === 'flip') for (const v of [-.2, .2, -.12, 0]) { await wait(500); Cloth.tilt(here() ? v : 0); }
        if (kind === 'gym') for (const v of [.16, 0, .16, 0, .07, 0]) { await wait(480); Cloth.tilt(here() ? v : 0); } };
      const show = () => { const [lines, title, small, , , kind] = TERMS[i]; Cloth.tilt(0); wear(lines); count.textContent = `Condition ${i + 1} of ${TERMS.length}`; h.textContent = title; p.textContent = small; row.textContent = ''; go('I accept', () => reply(true), '', row); go('Negotiate', () => reply(false), 'alt', row); act(kind); };
      const reply = ok => { yes += ok; p.textContent = TERMS[i][ok ? 3 : 4]; row.textContent = ''; Cloth.gust(); go(i + 1 < TERMS.length ? 'Next one' : 'Is that all?', () => { i++; i < TERMS.length ? show() : sign(); }, '', row).focus({ preventScroll: true }); };
      const sign = () => { Cloth.tilt(0); wear(SIGN.cloth); count.remove(); h.textContent = SIGN.h; p.textContent = SIGN.count(yes, TERMS.length - yes) + ' ' + SIGN.yours; row.remove(); const c = el(panel, 'canvas', '', 'pad'), g = c.getContext('2d'), k = 2; c.width = c.clientWidth * k; c.height = c.clientHeight * k; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Draw your signature here'); g.lineWidth = 7; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#241019'; let down = false;
        const at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }, b = go(SIGN.skip, next); c.onpointerdown = e => { c.setPointerCapture(e.pointerId); down = true; g.beginPath(); g.moveTo(...at(e)); }; c.onpointermove = e => { if (!down) return; g.lineTo(...at(e)); g.stroke(); signed = c; b.textContent = SIGN.go; }; c.onpointerup = c.onpointercancel = () => down = false; };
      show(); },
    () => { const t = TEXT.tag; Cloth.tilt(0); patch = Cloth.blank(cloth([])); wear(t.cloth); head(t.h, t.p); save(t.save, tagImage, 'shopping-date.png'); navigator.vibrate?.([15, 60, 15]); },
    () => { const t = TEXT.no; wear(t.cloth); el(panel, 'h1', t.h); el(panel, 'p', t.p); const row = el(panel, 'div', '', 'two'); save(t.save, () => Cloth.canvas, 'my-cloth.png', row); go(t.back, () => to(10), 'alt', row); },
  ];
  const UP = new Set([7, 8, 9]), WIDE = new Set([8]);

  const counter = $('#counter'); let till = null, loading = null; // null when 3D isn't available: the bill still prints
  const counterReady = () => loading ||= import('./till.js').then(m => till = m.till(counter.querySelector('canvas'))).catch(e => { console.warn('no 3D counter', e); return null; });

  // the tag she can send him: cut from her cloth
  function tagImage() {
    const c = document.createElement('canvas'), W = c.width = 1080, H = c.height = 1500, g = c.getContext('2d'), [, bg, , thread, room] = COLOURS[colour ?? 0], ink = '#241019'; g.fillStyle = room; g.fillRect(0, 0, W, H);
    g.save(); g.shadowColor = '#0005'; g.shadowBlur = 40; g.shadowOffsetY = 18; g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(230, 120); g.lineTo(850, 120); g.lineTo(980, 260); g.lineTo(980, 1400); g.lineTo(100, 1400); g.lineTo(100, 260); g.closePath(); g.fill(); g.restore();
    g.save(); g.clip(); g.drawImage(patch, 0, 0, Cloth.W, 620, 100, 120, 880, 606); g.restore(); g.fillStyle = room; g.beginPath(); g.arc(540, 190, 30, 0, 7); g.fill(); g.strokeStyle = '#fffdf6'; g.lineWidth = 12; g.stroke(); g.strokeStyle = bg; g.lineWidth = 7; g.beginPath(); g.moveTo(540, 190); g.bezierCurveTo(500, 100, 560, 60, 540, -10); g.stroke();
    g.textAlign = 'center'; g.fillStyle = thread; g.shadowColor = '#0006'; g.shadowBlur = 8; g.shadowOffsetY = 4; let s = 150; const f = look.font; do g.font = `400 ${s -= 4}px ${f}`; while (g.measureText('Shopping').width > 760); const words = [['Shopping', 460], ['Date', 460 + s * 1.02]]; g.save(); g.shadowColor = 'transparent'; g.strokeStyle = bg; g.lineWidth = 34; g.lineJoin = 'round'; for (const [w, y] of words) g.strokeText(w, 540, y); g.restore(); for (const [w, y] of words) g.fillText(w, 540, y); g.shadowColor = 'transparent';
    g.fillStyle = ink; g.font = '600 44px ui'; g.fillText('Stylist: Rishika', 540, 815); g.fillText('Mannequin: Shashwat', 540, 877); g.setLineDash([12, 9]); g.lineWidth = 3; g.strokeStyle = '#24101955'; g.beginPath(); g.moveTo(180, 990); g.lineTo(900, 990); g.stroke(); g.font = `400 62px ${f}`; if (signed) { const k = Math.min(560 / signed.width, 150 / signed.height); g.drawImage(signed, 540 - signed.width * k / 2, 1010, signed.width * k, signed.height * k); } else g.fillText('Admit two', 540, 1120); g.font = '500 40px ui'; g.fillText(TEXT.tag.small, 540, 1200); return c;
  }
  let signed = null, patch = null; // a copy of her cloth without words, for the tag
  function save(text, draw, name, parent = panel) {
    const b = go(text, async () => {
      const blob = await new Promise(r => draw().toBlob(r)), file = new File([blob], name, { type: 'image/png' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = el(null, 'a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); b.textContent = 'Saved';
    }, '', parent);
  }

  function to(n, fromHistory) {
    const was = at; at = n; if (!fromHistory) history.pushState(n, ''); panel.textContent = ''; panel.style.cssText = ''; panel.inert = false; rack.textContent = ''; const up = UP.has(n); stage.classList.toggle('up', up); rack.hidden = n !== 7; counter.hidden = n !== 9; till?.run(false); document.body.classList.toggle('bill', n === 9); document.body.classList.remove('billed'); document.body.classList.toggle('wide', WIDE.has(n)); Cloth.show(!up); panel.classList.toggle('bad', n < 2);
    $('#back').hidden = n === 0; $('#tape i').style.transform = `translateX(${-Math.min(n, 12) * 60}px)`; STEPS[n](); scrollTo(0, 0); if (n !== was) panel.focus({ preventScroll: true });
  }
  $('#back').onclick = () => history.back(); addEventListener('popstate', e => to(e.state ?? 0, true));

  document.body.classList.add('side');
  Promise.all(['comic', 'rozha', 'yatra', 'caveat', 'bowlby', 'ui', 'Mono', 'Bric'].map(f => document.fonts.load(`400 40px ${f}`))).catch(() => {}).then(() => { history.replaceState(0, ''); Cloth.tilt(.2); Cloth.start(cloth(TEXT.start.cloth)); to(0, true); });
})();
