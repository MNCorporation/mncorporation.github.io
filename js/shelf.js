// The catalogue. Kinds of work hang on a rail; a tap lets a drop fall from the word, and where it lands the pieces of that kind come up out of the lake and stand in a ring.
import { sample } from './samples.js';
const { gsap } = window, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), RAD = Math.PI / 180;
const h = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const films = new Map();
/** The whole file at once, so it plays on servers and phones that cannot stream it in pieces. */
const film = name => { if (!films.has(name)) films.set(name, fetch(`assets/clips/${name}.mp4`).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => URL.createObjectURL(new Blob([b], { type: 'video/mp4' }))).catch(e => { films.delete(name); throw e; })); return films.get(name); };
/** width : height of the visible part, and how much of the screen's width it may take [wide, narrow] */
const SHAPE = { site: [1.6, .56, .82], wide: [1.7778, .58, .82], screen: [1.6, .56, .84], reel: [.5625, .4, .60], phone: [.64, .3, .70], poster: [.8, .4, .68], square: [1, .4, .72], visit: [1.7, .46, .80] };

export class Shelf {
  /** o: { stage, kinds, words, calm, whatsapp, ctx (for the samples), drop(x, y, strength), hear(key, gain), changed() } */
  constructor(o) {
    Object.assign(this, o); this.k = 0; this.p = 0; this.to = 0; this.up = false; this.here = false; this.sets = []; this.t = 0;
    const s = this.stage, words = this.words;
    this.rail = h('div', { className: 'rail' }); this.rail.setAttribute('role', 'tablist'); this.rail.setAttribute('aria-label', 'Kinds of work');
    this.tabs = this.kinds.map((q, i) => { const b = h('button', { type: 'button', id: 'kind-' + q.id }, h('span', { textContent: q.label }), h('i')); b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'pieces'); b.addEventListener('click', () => this.choose(i, true)); return b; }); this.rail.append(...this.tabs);
    this.rail.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = (this.k + d + this.tabs.length) % this.tabs.length; this.choose(i, true); this.tabs[i].focus({ preventScroll: true }); });
    this.ring = h('div', { className: 'ring', id: 'pieces' }); this.ring.setAttribute('role', 'tabpanel');
    const say = this.say = h('div', { className: 'tale' }), arrow = (d, label) => { const b = h('button', { type: 'button', className: d < 0 ? 'turn prev' : 'turn next', innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4.5 16.5 12 9 19.5"/></svg>' }); b.setAttribute('aria-label', label); b.addEventListener('click', () => this.go(d)); return b; };
    this.title = h('h3'); this.name = h('span', { className: 'whose' }); this.tag = h('span', { className: 'tag' }); this.line = h('p'); this.act = h('div', { className: 'act' }); this.dots = h('div', { className: 'dots' }); this.dots.setAttribute('aria-hidden', 'true'); this.live = h('p', { className: 'sr' }); this.live.setAttribute('aria-live', 'polite');
    this.prev = arrow(-1, words.before); this.next = arrow(1, words.next); say.append(this.prev, h('div', { className: 'told' }, h('div', { className: 'names' }, this.title, this.name, this.tag), this.line, this.act), this.next, this.dots);
    this.source = h('p', { className: 'source' }); s.append(this.ring, this.rail, say, this.source, this.live); this.bead = h('i', { className: 'bead' }); s.append(this.bead);
    this.cinema(); this.hands(); this.ring.append(...this.fill(0).map(P => P.el)); this.mark(); this.tell(true);
  }

  // ------------------------------------------------------------ the pieces
  fill(k) {
    const kind = this.kinds[k]; if (this.sets[k]) return this.sets[k]; const pieces = kind.pieces.map((q, i) => {
      const shape = q.shape || 'site', body = h('div', { className: 'body' }), box = h('div', { className: 'pic ' + shape }), glass = h('div', { className: 'glass' }), dip = h('div', { className: 'dip' }), el = h('div', { className: 'piece' }, dip, h('i', { className: 'wake' })), P = { q, shape, el, dip, body, box, u: 0, on: false }; let demo;
      if (q.clip || q.film) { const f = q.clip || q.film, v = P.video = h('video', { muted: true, loop: true, playsInline: true, preload: 'none', poster: `assets/clips/${f}.webp`, width: 960, height: 600, tabIndex: -1 }); v.muted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); P.file = f; glass.append(v); }
      else if (q.photo) glass.append(h('img', { src: 'assets/' + q.photo, alt: '', width: 960, height: 960, decoding: 'async', draggable: false }));
      else { demo = P.demo = sample(q.demo, this.ctx); glass.append(demo.el); }
      box.append(glass); let face = box; if (q.url) { face = h('a', { href: q.url, target: '_blank', rel: 'noopener', className: 'face', draggable: false }, box); face.setAttribute('aria-label', `Open the ${q.name} website in a new tab`); } else if (q.film) { face = h('button', { type: 'button', className: 'face' }, box); face.setAttribute('aria-label', `${this.words.watch}: ${q.title}`); face.addEventListener('click', () => { if (this.front === P) this.watch(P); }); }
      P.face = face; body.append(face); dip.append(body, h('i', { className: 'dusk' })); P.dusk = dip.lastChild; el.style.visibility = 'hidden'; return P;
    }); return this.sets[k] = pieces;
  }
  get set() { return this.sets[this.k]; } get n() { return this.set.length; }
  /** Which piece stands in front now. */
  get at() { return ((Math.round(this.p) % this.n) + this.n) % this.n; } get front() { return this.set[this.at]; }

  layout(W, H, slim) {
    this.W = W; this.H = H; this.slim = slim; const low = this.low = !slim && H < 560, s = this.stage.style; if (!W) return;
    const top = this.roof = this.rail.offsetTop + this.rail.offsetHeight, wl = this.wl = low ? .90 * H : (slim ? (H < 600 ? .525 : H < 700 ? .545 : H > 1000 ? .64 : .575) : .655) * H, air = slim ? clamp(.05 * H, 14, 60) : clamp(.045 * H, 14, 44), hh = wl - top - air; this.cx = low ? .33 * W : W / 2;
    if (slim) delete this.next.dataset.perch; else this.next.dataset.perch = '.5'; s.setProperty('--wl', wl + 'px'); s.setProperty('--cx', this.cx + 'px'); this.R = low ? .40 * W : slim ? .80 * W : .60 * W; this.step = slim ? 58 : 47; this.stage.classList.toggle('low', low);
    for (const set of this.sets) set?.forEach(P => { const [ar, a, b] = SHAPE[P.shape]; let w = Math.min(hh * ar, (slim ? b : low ? .50 : a) * W); let t = w / ar; if (P.shape === 'phone') { t = hh; w = clamp(hh * ar, Math.min(slim ? 238 : 248, .74 * W), slim ? .74 * W : 330); } P.w = w; P.h = t; Object.assign(P.el.style, { width: w + 'px', height: t + 'px', marginLeft: -w / 2 + 'px' }); }); this.place();
  }
  /** On a narrow screen the bird sits on the piece, if there is sky above it; elsewhere it sits on the arrow beside it, clear of the words. */
  airy(P = this.front) { return this.slim && this.wl - P.h - this.roof > 104; }
  /** Where the front piece will stand, for the gold that draws its frame. */
  seat() { const P = this.front; return { x: this.cx, y: this.wl - P.h / 2, w: P.w, h: P.h, a: 0 }; }

  place() {
    const n = this.n, W = this.W; if (!W) return; this.set.forEach((P, i) => {
      let d = i - this.p; if (n > 2) d = ((d + n / 2) % n + n) % n - n / 2; const a = Math.abs(d), show = a < 1.75 && P.u > .001 && this.up; P.d = d; if (show !== P.show) { P.show = show; P.el.style.visibility = show ? 'visible' : 'hidden'; } if (!show) return;
      const th = d * this.step * RAD, x = Math.sin(th) * this.R, z = (Math.cos(th) - 1) * this.R, bob = this.calm ? 0 : Math.sin(this.t * 1.1 + i * 1.7), roll = this.calm ? 0 : .32 * Math.sin(this.t * .83 + i * 2.3) * (1 - Math.min(1, a) * .4);
      P.el.style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${(d * this.step * .86).toFixed(2)}deg)`; P.el.style.zIndex = 20 - Math.round(a * 8); P.body.style.transform = `translate3d(0,${((1 - P.u) * (P.h + 14) + 3 + bob * 2.4).toFixed(1)}px,0) rotate(${roll.toFixed(3)}deg)`; P.dusk.style.opacity = clamp(a * .62, 0, .78).toFixed(3); P.el.style.opacity = clamp((1.75 - a) / .5, 0, 1).toFixed(3);
    });
    const f = this.at; if (f !== this.shown) { this.shown = f; this.tell(); } this.life();
  }
  /** Only the piece in front lives: its film plays, its sample runs, the bird may sit on it. */
  life() { const f = this.front, on = this.up && this.here && f.u > .55 && Math.abs(this.p - Math.round(this.p)) < .3; for (const set of this.sets) set?.forEach(P => { const live = on && P === f; if (live === P.on) return; P.on = live; P.el.classList.toggle('front', live); if (live && this.airy(P)) P.box.dataset.perch = '.80'; else delete P.box.dataset.perch; if (P.demo) live ? P.demo.play() : P.demo.stop(); if (P.video) this.roll(P, live); }); }
  roll(P, on) { const v = P.video; if (!on || this.calm) { v.pause(); return; } film(P.file).then(u => { if (!v.src) v.src = u; if (P.on) v.play()?.catch(() => { /* a phone saving power keeps the still picture */ }); }).catch(() => { }); }
  tell(first) {
    const { q } = this.front, W = this.words, a = []; this.title.textContent = q.title; this.name.textContent = q.name || ''; this.tag.textContent = q.tag || ''; this.tag.hidden = !q.tag; this.name.hidden = !q.name; this.line.textContent = q.line; this.source.hidden = !q.by; this.source.replaceChildren(...(q.by ? [h('b', { textContent: q.by[0] }), q.by[1] ? ' ' + q.by[1] : ''] : []));
    if (q.url) a.push(h('a', { className: 'btn solid', href: q.url, target: '_blank', rel: 'noopener', textContent: W.open })); if (q.film) { const b = h('button', { type: 'button', className: 'btn solid', textContent: W.watch }); b.addEventListener('click', () => this.watch(this.front)); a.push(b); }
    a.push(h('a', { className: a.length ? 'btn' : 'btn solid', target: '_blank', rel: 'noopener', textContent: W.want, href: `https://wa.me/${this.whatsapp}?text=` + encodeURIComponent(`Namaste! I saw “${q.title}${q.name ? ', ' + q.name : ''}” in your catalogue. I want something like this.`) })); this.act.replaceChildren(...a);
    const n = this.n; if (this.dots.children.length !== n) this.dots.replaceChildren(...Array.from({ length: n }, () => h('i'))); [...this.dots.children].forEach((e, i) => e.classList.toggle('on', i === this.at)); this.set.forEach((P, i) => { P.face.tabIndex = i === this.at ? 0 : -1; P.el.inert = false; P.el.toggleAttribute('data-side', i !== this.at); });
    if (!first) this.live.textContent = `${q.title}. ${this.at + 1} of ${n}.`; if (!first && !this.calm) gsap.fromTo(this.say.querySelector('.told').children, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .55, stagger: .06, ease: 'power3.out', overwrite: true });
  }

  /** Fetch the first film a little before it is needed. */
  warm() { const P = this.front; if (P.file && !this.calm) film(P.file).catch(() => { }); }

  // ------------------------------------------------------------ turning the ring
  go(d, loud = true) { this.aim(Math.round(this.to) + d, loud); }
  aim(v, loud) { this.to = v; if (loud) this.hear('turn', .5); if (this.calm) { this.p = v; this.place(); return; } this.spin?.kill(); this.spin = gsap.to(this, { p: v, duration: .95, ease: 'power3.out', onUpdate: () => this.place(), onComplete: () => this.place() }); }
  hands() {
    let g = null; const R = this.ring; R.addEventListener('pointerdown', e => { if (e.button || !this.up) return; g = { x: e.clientX, y: e.clientY, p: this.p, t: performance.now(), v: 0, lx: e.clientX, id: e.pointerId, on: false }; });
    addEventListener('pointermove', e => { if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x; if (!g.on) { if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(e.clientY - g.y)) return; g.on = true; this.spin?.kill(); R.classList.add('held'); try { R.setPointerCapture(g.id); } catch { /* the finger has gone */ } } const now = performance.now(); g.v = g.v * .7 + .3 * (e.clientX - g.lx) / Math.max(8, now - g.t); g.lx = e.clientX; g.t = now; this.p = g.p - dx / ((this.slim ? .74 : .44) * this.W); this.place(); }, { passive: true });
    const off = e => { if (!g || e.pointerId !== g.id) return; const q = g; g = null; if (!q.on) return; R.classList.remove('held'); this.moved = performance.now(); const push = clamp(-q.v * .55, -.8, .8), t = Math.round(this.p + push); this.aim(clamp(t, Math.round(q.p) - 1, Math.round(q.p) + 1), true); }; addEventListener('pointerup', off); addEventListener('pointercancel', off);
    R.addEventListener('click', e => { if (performance.now() - (this.moved || -999) < 260) { e.preventDefault(); e.stopPropagation(); return; } const el = e.target.closest('.piece'), P = this.set.find(q => q.el === el); if (P && P !== this.front) { e.preventDefault(); e.stopPropagation(); this.go(Math.round(P.d)); } }, true);
    this.stage.addEventListener('keydown', e => { if (e.target.closest('.rail,input,textarea') || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); this.go(e.key === 'ArrowRight' ? 1 : -1); });
  }

  // ------------------------------------------------------------ changing the kind: a drop falls, the lake takes the old pieces and gives the new ones
  mark() { this.tabs.forEach((b, i) => { b.setAttribute('aria-selected', i === this.k); b.tabIndex = i === this.k ? 0 : -1; }); this.ring.setAttribute('aria-labelledby', this.tabs[this.k].id); this.prev.hidden = this.next.hidden = this.n < 2; const b = this.tabs[this.k], r = this.rail; r.scrollTo({ left: b.offsetLeft + b.offsetWidth / 2 - r.clientWidth * (this.slim ? .36 : .5), behavior: this.calm || !this.up ? 'auto' : 'smooth' }); }
  choose(i, loud, piece = 0) {
    if (i === this.k) { if (piece !== this.at) this.aim(piece); return; } const old = this.set; this.k = i; this.fill(i); this.spin?.kill(); this.p = this.to = piece; this.shown = piece; this.set.forEach(P => { P.u = 0; }); this.ring.append(...this.set.filter(P => !P.el.isConnected).map(P => P.el)); this.mark(); this.layout(this.W, this.H, this.slim);
    gsap.killTweensOf(old); const gone = () => this.sets.forEach(set => set !== this.set && set?.forEach(P => { P.u = 0; P.show = null; P.el.style.visibility = 'hidden'; if (P.on) { P.on = false; P.el.classList.remove('front'); delete P.box.dataset.perch; P.demo?.stop(); P.video?.pause(); } }));
    if (this.calm || !this.up || !this.here) { gone(); if (this.up) this.set.forEach(P => { P.u = 1; }); this.place(); this.tell(); this.changed(); return; }
    clearTimeout(this.wait); const sink = P => { const b = P.body.style, y = v => { b.transform = `translate3d(0,${(v * (P.h + 14)).toFixed(1)}px,0)`; }; gsap.to({ v: 1 - P.u }, { v: 1, duration: .52, ease: 'power2.in', delay: Math.min(.12, Math.abs(P.d || 0) * .06), onUpdate() { y(this.targets()[0].v); } }); }; old.filter(P => P.show).forEach(sink); old.forEach(P => { if (P.on) { P.demo?.stop(); P.video?.pause(); P.on = false; P.el.classList.remove('front'); delete P.box.dataset.perch; } }); this.ripple(.03); gsap.to(this.say.querySelector('.told'), { opacity: 0, duration: .25 });
    const S = this.stage.getBoundingClientRect(), b = this.tabs[i].getBoundingClientRect(), x = b.left + b.width / 2, y0 = b.bottom - 6, y1 = this.wl + S.top + (this.low ? 0 : 8); this.busy = i; let land; land = () => { if (this.busy !== i) return; gone(); this.bead.style.opacity = 0; this.drop(x, y1 + 4, .05); if (loud) this.hear('drop', .5); this.rise(); this.tell(); gsap.to(this.say.querySelector('.told'), { opacity: 1, duration: .5, delay: .2 }); this.changed(); };
    gsap.killTweensOf(this.bead); gsap.set(this.bead, { x: x - S.left, y: y0 - S.top, scaleX: .5, scaleY: .5, opacity: 1 }); gsap.timeline().to(this.bead, { scaleX: 1, scaleY: 1.15, y: y0 - S.top + 5, duration: .16, ease: 'power1.out' }).to(this.bead, { y: y1 - S.top, scaleX: .82, scaleY: 1.5, duration: .40, ease: 'power2.in', onComplete: land });
  }
  ripple(k) { if (!this.here) return; const r = this.stage.getBoundingClientRect(); this.set.forEach(P => { if (P.show && Math.abs(P.d) < 1.3) this.drop(this.cx + Math.sin(P.d * this.step * RAD) * this.R * .8, this.wl + r.top + 10, k); }); }
  rise(dry) {
    this.up = true; gsap.killTweensOf(this.set); this.set.forEach(P => { let d = this.set.indexOf(P) - this.p; if (this.n > 2) d = ((d + this.n / 2) % this.n + this.n) % this.n - this.n / 2; const a = Math.abs(d), first = dry && a < .5; if (this.calm || first) { P.u = 1; if (first) { P.el.classList.remove('dry'); void P.el.offsetWidth; P.el.classList.add('dry'); } return; } P.u = 0; P.el.classList.remove('dry', 'wet'); void P.el.offsetWidth; P.el.classList.add('wet'); gsap.to(P, { u: 1, duration: 1.25, delay: a * .16 + (dry ? .5 : 0), ease: 'back.out(1.25)' }); }); gsap.delayedCall(.12, () => this.ripple(.035)); gsap.delayedCall(.7, () => this.ripple(.018)); if (!dry) this.hear('turn', .35); this.place();
  }
  /** Called every frame with whether the catalogue is on screen. `gold`: the frame has just been drawn by the dust. */
  tick(dt, here, gold) {
    this.t += dt; if (here !== this.here) { this.here = here; this.stage.classList.toggle('here', here); if (here) this.rise(gold && !this.calm); else { this.busy = null; this.bead.style.opacity = 0; gsap.killTweensOf(this.set); this.set.forEach(P => gsap.to(P, { u: 0, duration: this.calm ? 0 : .5, ease: 'power2.in' })); clearTimeout(this.wait); this.wait = setTimeout(() => { if (!this.here) { this.up = false; this.place(); } }, 560); this.life(); } } if (this.up) this.place();
  }
  /** Straight to one kind, from the helper at the side. */
  show(id, piece = 0) { const i = this.kinds.findIndex(q => q.id === id); if (i >= 0) this.choose(i, false, piece); }

  // ------------------------------------------------------------ a film, big
  cinema() {
    const v = h('video', { controls: true, loop: true, playsInline: true }), t = h('h3'), x = h('button', { type: 'button', className: 'btn', textContent: 'Close' }), d = this.big = h('dialog', { id: 'cinema' }, v, h('div', { className: 'foot' }, t, x)); d.setAttribute('aria-label', 'Film'); x.addEventListener('click', () => d.close()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => { v.pause(); this.life(); if (this.front.on && this.front.video) this.roll(this.front, true); }); document.body.append(d); this.screen = v; this.credit = t;
  }
  watch(P) { film(P.file).then(u => { this.screen.src = u; this.screen.poster = `assets/clips/${P.file}.webp`; this.credit.textContent = P.q.title; this.big.classList.toggle('tall', P.shape === 'reel'); this.big.showModal(); P.video.pause(); this.screen.play()?.catch(() => { }); }).catch(() => { this.line.textContent = 'This film could not be loaded. Try once more in a moment.'; }); }
}
