// Under the golden heading of the customer reviews: a glittering spark runs along a wire, lights its bulbs, and at every peg a slip of paper unfolds and swings.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647, NOTES = [.75, 1, 1.25, 1.125], BAND = 260;

export class Lights {
  /** o: { canvas, line, rope, bulbs, slips: [li], hear(key, gain, rate, pan) } */
  constructor(o) {
    Object.assign(this, o); this.x = this.canvas.getContext('2d'); this.t = 0; this.swing = this.slips.map((_, i) => ({ a: i % 2 ? -.02 : .025, v: 0, open: 0 })); this.lamps = []; this.mouse = { x: -999, y: -999, v: 0 }; this.gold = [];
    addEventListener('pointermove', e => { const m = this.mouse; m.v = clamp(m.v + (e.clientX - m.x) * .5, -60, 60); if (m.x < -900) m.v = 0; m.x = e.clientX; m.y = e.clientY; }, { passive: true });
  }
  /** foot: where the golden letters stand on the water, in px from the top. */
  layout(W, H, slim, foot) { this.W = W; this.H = H; this.slim = slim; this.foot = foot; this.hang(); const k = this.k = Math.min(1.5, devicePixelRatio || 1); this.canvas.width = W * k; this.canvas.height = BAND * k; this.top = Math.round(this.ropeAt(0) - 70); this.canvas.style.top = this.top + 'px'; this.gold.length = 0; }

  // ------------------------------------------------------------ the wire, the bulbs and the paper
  hang() {
    const { W, H, slim, slips } = this, n = slips.length, low = H < 560, w = slim ? Math.min(.76 * W, 340) : Math.min(clamp(.215 * W, 220, 372), low ? 220 : 372, Math.max(200, .92 * W / Math.min(n, 4) - 34)), step = slim ? Math.min(.86 * W, 400) : Math.max(w + 34, Math.min(.27 * W, w * 1.42)), y = this.foot + (low ? 20 : slim ? .062 * H : clamp(.078 * H, 44, 78)); this.span = slim ? W + (n - 1) * step : Math.max(W, n * step + .1 * W); this.travel = this.span - W;
    const x0 = this.span / 2 - (n - 1) * step / 2, sag = low ? 10 : slim ? 22 : clamp(.055 * H, 24, 58); this.ropeAt = x => { const u = clamp((x + 60) / (this.span + 120), 0, 1); return y + sag * 4 * u * (1 - u) + (slim ? 5 * Math.sin(x / step * 6.283 + 1.2) : 0); };
    const pts = []; for (let i = 0; i <= 60; i++) { const x = -60 + (this.span + 120) * i / 60; pts.push(`${x.toFixed(1)} ${this.ropeAt(x).toFixed(1)}`); } this.rope.querySelectorAll('path').forEach(p => { p.setAttribute('d', 'M' + pts.join('L')); p.setAttribute('pathLength', '1'); }); this.line.style.width = this.span + 'px';
    const tall = Math.min(H - this.ropeAt(this.span / 2) - (low ? 14 : slim ? 96 : 46), slim ? 380 : 340); slips.forEach((li, i) => { const x = x0 + i * step; this.swing[i].x = x; Object.assign(li.style, { width: w + 'px', minHeight: Math.max(150, Math.min(tall, slim ? 320 : 300)) + 'px', left: x - w / 2 + 'px', top: this.ropeAt(x) + 4 + 'px' }); li.classList.toggle('tight', tall < 240); }); this.wide = w; this.tall = Math.max(150, Math.min(tall, 300));
    const count = Math.max(5, Math.round(this.span / (slim ? 74 : 104))), r = dice(5); this.lamps = Array.from({ length: count }, (_, i) => { const x = (i + .5) * this.span / count, e = this.lamps[i] || document.createElement('i'); e.style.left = x + 'px'; e.style.top = this.ropeAt(x) + 'px'; e.style.setProperty('--f', (1.6 + 2.6 * r()).toFixed(2) + 's'); e.px = x; e.style.display = this.swing.some(s => Math.abs(s.x - x) < 14) ? 'none' : ''; return e; }); this.bulbs.replaceChildren(...this.lamps); this.run(this.ran || 0, true);
  }
  /** The spark has come this far along the wire, 0 to 1. */
  run(v, fresh) { if (v === this.ran && !fresh) return; this.ran = v; const X = v * (this.span + 80) - 40; this.rope.style.setProperty('--draw', (1 - (X + 60) / (this.span + 120)).toFixed(4)); if (v >= 1) this.rope.style.setProperty('--draw', '0'); this.lamps.forEach(e => e.classList.toggle('on', X > e.px)); }
  sway(dt, push, shift, stageY) {
    const m = this.mouse, gust = .55 * Math.sin(this.t * .7) + .4 * Math.sin(this.t * 1.9 + 1) + .25 * Math.sin(this.t * 3.7), X = this.ran * (this.span + 80) - 40;
    this.swing.forEach((s, i) => { const li = this.slips[i], x = s.x + shift, y = this.ropeAt(s.x) + stageY, up = X > s.x; if (up !== !!s.up) { s.up = up; if (up) { s.v += i % 2 ? -1.1 : 1.1; this.hear('glow', .15, NOTES[i % 4], clamp((s.x + shift) / this.W * 2 - 1, -1, 1) * .7); } li.classList.toggle('lit', up); li.querySelector('.ink')?.classList.toggle('on', up); }
      s.spring = (s.spring || 0) + (((up ? 1 : 0) - s.open) * 62 - (s.spring || 0) * 9.5) * dt; s.open = clamp(s.open + s.spring * dt, 0, 1.12);
      let f = -26 * Math.sin(s.a) - 1.15 * s.v + gust * (.42 + .16 * Math.sin(i * 2.1 + this.t * .4)) + push; if (Math.abs(m.x - x) < this.wide * .6 && m.y > y && m.y < y + this.tall + 40) f += m.v * .22; s.v = clamp(s.v + f * dt, -3, 3); s.a = clamp(s.a + s.v * dt, -.24, .24);
      li.style.visibility = s.open > .015 ? 'visible' : 'hidden'; li.style.transform = `perspective(900px) rotate(${s.a.toFixed(4)}rad) rotateX(${((1 - s.open) * -92).toFixed(2)}deg)`; }); m.v *= Math.exp(-dt / .09);
  }

  // ------------------------------------------------------------ one frame
  /** q: { wire 0..1, pull 0..1 (the line travelling on narrow screens), push (scroll speed), top (px the stage still has to go) } */
  draw(dt, q) {
    this.t += dt; const sect = this.line.parentElement; sect.classList.toggle('hung', q.wire > 0); const shift = -this.travel * q.pull; this.line.style.transform = `translate3d(${shift.toFixed(1)}px,0,0)`; this.run(q.wire); if (q.wire > 0 || this.swing.some(s => s.open > .01)) this.sway(Math.min(dt, .04), q.push, shift, Math.max(0, q.top));
    // the spark, and the gold that falls off it
    const { x, k, W, gold } = this, live = q.wire > 0 && q.wire < 1, X = q.wire * (this.span + 80) - 40, sx = X + shift, sy = this.ropeAt(X) - this.top, gone = Math.abs(sx - (this.sx ?? sx)); if (live) { for (let i = Math.min(26, 1 + gone * .5 + dt * 30 | 0); i > 0 && gold.length < 260; i--) { const u = Math.random(); gold.push({ x: sx - (sx - (this.sx ?? sx)) * u, y: sy, vx: (Math.random() - .5) * 46, vy: -28 * Math.random(), t: 0, l: .6 + 1.1 * Math.random(), r: .5 + 1.5 * Math.random() ** 2, s: Math.random() * 9 }); } this.sx = sx; } else this.sx = undefined;
    const on = live || gold.length > 0; this.canvas.style.visibility = on ? 'visible' : 'hidden'; if (!on) return; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, W, BAND); x.globalCompositeOperation = 'lighter';
    for (let i = gold.length - 1; i >= 0; i--) { const g = gold[i]; g.t += dt; if (g.t > g.l) { gold.splice(i, 1); continue; } g.vy += 95 * dt; g.x += g.vx * dt; g.y += g.vy * dt; const u = g.t / g.l, tw = .45 + .55 * Math.sin(this.t * 19 + g.s * 7); x.globalAlpha = (1 - u) * tw; x.fillStyle = g.s > 6 ? '#FFF3CF' : g.s > 3 ? '#FFCB66' : '#F0A03A'; x.beginPath(); x.arc(g.x, g.y, g.r, 0, 7); x.fill(); if (g.r > 1.3) { x.globalAlpha *= .7; x.fillRect(g.x - g.r * 3.4, g.y - .4, g.r * 6.8, .8); x.fillRect(g.x - .4, g.y - g.r * 3.4, .8, g.r * 6.8); } }
    if (live) { const g = x.createRadialGradient(sx, sy, 0, sx, sy, 46); g.addColorStop(0, 'rgba(255,240,200,.95)'); g.addColorStop(.10, 'rgba(255,205,120,.60)'); g.addColorStop(.4, 'rgba(255,160,60,.16)'); g.addColorStop(1, 'rgba(255,140,40,0)'); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(sx - 46, sy - 46, 92, 92); }
  }
}
