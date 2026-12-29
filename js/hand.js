// The hand on the page: pen notes that are written letter by letter, crossings-out, and pencil studies that get painted in.
const NS = 'http://www.w3.org/2000/svg';
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
let count = 7;

/** Handwriting. No two letters sit quite the same, and ~~words between tildes~~ are crossed out. */
export function ink(text, tag = 'span') {
  const box = document.createElement(tag), say = document.createElement('span'), show = document.createElement('span'), r = dice(count += 31); box.className = 'ink'; say.className = 'sr'; say.textContent = text.replace(/~~.+?~~\s*/g, ''); show.setAttribute('aria-hidden', 'true'); let k = 0;
  text.split(/(~~.+?~~)/).filter(Boolean).forEach(part => {
    const cut = part.startsWith('~~'), into = cut ? document.createElement('s') : show; if (cut) { show.append(into); part = part.slice(2, -2); }
    part.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { into.append(' '); return; } const b = document.createElement('b'), hindi = /[\u0900-\u097f]/.test(w); if (hindi) { b.lang = 'hi'; b.className = 'hi'; }
      for (const c of hindi ? [w] : w) { const i = document.createElement('i'); i.textContent = c; i.style.cssText = `--k:${k += hindi ? 4 : 1};--y:${((r() - .5) * .07).toFixed(3)}em;--a:${((r() - .5) * 3.4).toFixed(2)}deg;--z:${(1 + (r() - .5) * .07).toFixed(3)}`; b.append(i); } into.append(b); k += .8; });
    if (cut) { const g = stroke('strike'); g.style.setProperty('--k', k); into.append(g); k += 9; }
  });
  box.append(say, show); return box;
}

/** A pen mark that is drawn, not placed: 'strike', 'ring', 'arrow', 'cord'. Two passes of an uneven line. */
export function stroke(kind) {
  const r = dice(count += 57), j = a => (r() - .5) * a, s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 100 40'); s.setAttribute('preserveAspectRatio', kind === 'arrow' ? 'xMidYMid meet' : 'none'); s.setAttribute('aria-hidden', 'true'); s.classList.add('pen', kind);
  const smooth = p => p.reduce((d, q, i) => { if (!i) return `M${q}`; const a = p[Math.max(0, i - 2)], b = p[i - 1], c = p[Math.min(p.length - 1, i + 1)]; return d + `C${[b[0] + (q[0] - a[0]) / 6, b[1] + (q[1] - a[1]) / 6, q[0] - (c[0] - b[0]) / 6, q[1] - (c[1] - b[1]) / 6, q[0], q[1]].map(v => v.toFixed(2))}`; }, '');
  const shapes = {
    strike: () => [[[-2, 23 + j(4)], [24, 19 + j(3)], [52, 21 + j(3)], [80, 16 + j(3)], [102, 15 + j(3)], [86, 21 + j(3)], [55, 25 + j(3)], [22, 27 + j(3)], [3, 29 + j(3)], [30, 25 + j(3)], [66, 22 + j(3)], [99, 23 + j(4)]]],
    ring: () => [Array.from({ length: 21 }, (_, i) => { const a = -2.3 + i / 20 * 7.1, g = 1 + i * .0035; return [50 + Math.cos(a) * 49 * g + j(1.2), 20 + Math.sin(a) * (18.5 + i * .12) + j(1.1)]; })],
    arrow: () => [[[4, 8], [24, 5 + j(3)], [52, 10 + j(3)], [74, 21], [88, 33]], [[72, 33 + j(2)], [82, 34], [90, 35], [91, 24], [92, 17 + j(2)]]],
    cord: () => [[[21, 40], [35, 21 + j(1.5)], [50, 3], [65, 20 + j(1.5)], [79, 40]]],
  }[kind]();
  shapes.forEach((p, n) => { for (let pass = 0; pass < (kind === 'arrow' || kind === 'cord' ? 1 : 2); pass++) { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', smooth(p.map(([x, y]) => [x + (pass ? j(1.6) : 0), y + (pass ? j(1.6) : 0)]))); e.setAttribute('pathLength', '1'); e.style.setProperty('--n', n); if (pass) e.classList.add('again'); s.append(e); } });
  return s;
}

/** A rubber stamp. Every impression takes the ink a little differently. */
export function stamp(seed) {
  const b = document.createElement('div'); b.className = 'stamp'; b.setAttribute('aria-hidden', 'true');
  b.innerHTML = `<svg viewBox="0 0 232 112"><defs><filter id="worn${seed}" x="-4%" y="-6%" width="108%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".055 .07" numOctaves="4" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" result="s"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -9 6.55" result="m"/><feComposite in="s" in2="m" operator="in"/></filter></defs><g filter="url(#worn${seed})"><rect x="6" y="6" width="220" height="100" rx="7" fill="none" stroke="currentColor" stroke-width="5.5"/><rect x="14.5" y="14.5" width="203" height="83" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><text x="119" y="67" text-anchor="middle" textLength="168" font-size="55">SOLD</text><text x="117" y="87" text-anchor="middle" textLength="150" font-size="11.5">MN CORPORATION</text></g></svg>`; return b;
}

/** The round picture on the wheel. Each one arrives as a pencil study on paper, and is then painted in with a wide dry brush. */
export class Easel {
  constructor(canvas, works) { this.c = canvas; this.x = canvas.getContext('2d'); this.works = works; this.at = -1; this.t = 99; this.under = document.createElement('canvas'); this.mask = document.createElement('canvas'); this.wet = document.createElement('canvas'); this.pics = []; }
  load() { this.works.forEach((w, i) => { this.pics[i] = w.map(src => { const m = new Image(); m.decoding = 'async'; m.src = src; return m; }); }); }
  resize(px) { px = Math.max(64, Math.round(px)); if (this.c.width === px) return; for (const c of [this.c, this.under, this.wet]) c.width = c.height = px; this.mask.width = this.mask.height = px >> 1; if (this.at >= 0) { const i = this.at; this.at = -1; this.show(i); this.t = 9; this.dirty = true; } }
  show(i) { if (i === this.at) return; const u = this.under.getContext('2d'); u.clearRect(0, 0, this.under.width, this.under.height); u.drawImage(this.c, 0, 0); this.at = i; this.t = 0; this.done = 0; this.mask.getContext('2d').clearRect(0, 0, this.mask.width, this.mask.height); this.r = dice(911 + i * 77);
    const r = this.r, rows = 7, a = -.32 + (r() - .5) * .2, path = []; for (let k = 0; k <= rows; k++) { const v = -.56 + 1.12 * k / rows, half = Math.sqrt(Math.max(.02, .30 - v * v)) + (r() - .5) * .05, e = k % 2 ? 1 : -1; path.push([-e * half, v + (r() - .5) * .03], [e * half, v + .05 + (r() - .5) * .04]); }
    this.path = []; for (let i = 1; i < path.length; i++) { const p = path[i - 1], q = path[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(2, Math.ceil(l * 34)); for (let j = 0; j < n; j++) { const u = j / n, x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u + .012 * Math.sin(u * 5 + i); this.path.push([.5 + x * Math.cos(a) - y * Math.sin(a), .5 + x * Math.sin(a) + y * Math.cos(a)]); } }
    this.hairs = Array.from({ length: 17 }, (_, h) => [(h / 16 - .5) + (r() - .5) * .05, .5 + r() * .5, r() * 9]); }
  tick(dt) {
    if (this.at < 0 || this.t > 2.75 && !this.dirty) return; const [paint, pencil] = this.pics[this.at] || []; if (!paint?.complete || !pencil?.complete || !paint.naturalWidth) return;
    this.t += Math.min(dt, .05); const { x: c, t } = this, n = this.c.width, ease = v => { v = Math.min(1, Math.max(0, v)); return v < .5 ? 4 * v ** 3 : 1 - (2 - 2 * v) ** 3 / 2; }; this.dirty = false; c.globalAlpha = 1;
    if (t >= 2.7) this.done = 1e9; c.clearRect(0, 0, n, n); if (t < .62) c.drawImage(this.under, 0, 0); c.save(); c.beginPath(); c.arc(n * 1.02, n * .5, n * 1.16 * ease(t / .6), 0, 7); c.clip(); c.drawImage(pencil, 0, 0, n, n); if (this.night) { c.globalCompositeOperation = 'difference'; c.fillStyle = '#EDE4D4'; c.fillRect(0, 0, n, n); c.globalCompositeOperation = 'screen'; c.fillStyle = '#131A2C'; c.fillRect(0, 0, n, n); } c.restore(); if (t < .55) return;
    // the brush: many separate hairs, each running dry in its own place
    const m = this.mask.getContext('2d'), s = this.mask.width, to = Math.min(this.path.length - 1, Math.floor(this.path.length * Math.min(1, (t - .55) / 1.45) ** .92)); m.strokeStyle = '#000'; m.lineCap = 'round'; for (let i = Math.max(1, Math.min(this.done, 1e8)); i <= to; i++) { const [ax, ay] = this.path[i - 1], [bx, by] = this.path[i], l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l; for (const [o, a, q] of this.hairs) { const dry = .55 + .45 * Math.sin(i * .21 + q) * Math.sin(i * .07 + q * 2); m.globalAlpha = Math.min(1, a * (.35 + dry)); m.lineWidth = s * .0165 * (.7 + .6 * dry); m.beginPath(); m.moveTo((ax + nx * o * .205) * s, (ay + ny * o * .205) * s); m.lineTo((bx + nx * o * .205) * s, (by + ny * o * .205) * s); m.stroke(); } } this.done = Math.max(this.done, to + 1);
    if (t > 1.9) { const g = m.createRadialGradient(s / 2, s / 2, s * .40, s / 2, s / 2, s * .505); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,.25)'); m.globalAlpha = t >= 2.7 ? 1 : .10; m.fillStyle = g; m.fillRect(0, 0, s, s); }
    const w = this.wet.getContext('2d'); w.globalCompositeOperation = 'copy'; w.drawImage(paint, 0, 0, n, n); w.globalCompositeOperation = 'destination-in'; w.drawImage(this.mask, 0, 0, n, n); c.drawImage(this.wet, 0, 0);
  }
}
