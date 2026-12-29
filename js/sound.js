// What a quiet lake in the mountains sounds like: soft water, a waterfall far off, birds over the valley, crickets and an owl by night. Over it, the emblem's own water and the breath of wings.
// Recordings (all free of rights): Birds by kvgarlic (freesound 156826, CC0), Stream by gluckose (freesound 333987, CC0), Wind by felix.blume (freesound 217506, CC0), Summer night by Lisa Redfern (public domain). The rest is computed.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
/** Length of each loop in seconds. The files run a little longer, so the player can step over the silence that mp3 adds. */
const LOOPS = { lake: 27, rise: 9.6, trickle: 12.8, wing: 6, birds: 46, night: 38 }, SHOTS = ['drop', 'swell', 'turn', 'flap', 'stamp', 'glow'];
/** Which loops play what: name on the desk, file, speed, where it begins. */
const DESK = [['lake', 'lake', 1, .3], ['rise', 'rise', 1, .3], ['trickle', 'trickle', 1, .3], ['wing', 'wing', 1, .3], ['many', 'wing', .84, 1.9], ['more', 'wing', 1.13, 3.7], ['birds', 'birds', 1, 2.2], ['night', 'night', 1, .3]];

export class Sound {
  constructor(base) { this.base = base; this.on = false; this.pour = 0; this.lift = 0; this.beat = 0; this.wet = 0; this.loop = {}; this.bufs = {}; this.raw = {}; this.last = {}; }

  /** Bring the files in ahead of time, so the first tap is answered at once. */
  warm() { for (const k of [...SHOTS, ...Object.keys(LOOPS)]) this.raw[k] ??= fetch(this.base + k + '.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(e => { delete this.raw[k]; throw e; }); return Promise.allSettled(Object.values(this.raw)); }

  /** Must first be called from a tap or a click. */
  async set(on) {
    this.on = on;
    if (on && !this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) { this.on = false; return; }
      const c = this.ctx = new C(), lim = c.createDynamicsCompressor(); this.master = c.createGain(); this.master.gain.value = 0; lim.threshold.value = -10; lim.ratio.value = 8; this.master.connect(lim); lim.connect(c.destination); c.resume();
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* only newer iPhones: play even when the ring switch is off */ }
      this.warm(); this.ready = Promise.all([...SHOTS, ...Object.keys(LOOPS)].map(async k => { try { const raw = await this.raw[k]; this.bufs[k] = await new Promise((ok, no) => c.decodeAudioData(raw.slice(0), ok, no)); if (this.due === k) { this.due = null; this.hit(k, .5); } if (LOOPS[k]) this.wire(k); } catch (e) { console.warn('sound', k, e); } }));
    }
    if (!this.ctx) return; if (on) await this.ctx.resume(); this.master.gain.setTargetAtTime(on ? 1.75 : 0, this.ctx.currentTime, on ? .5 : .12);
  }
  rest(hidden) { if (this.ctx) hidden ? this.ctx.suspend() : this.on && this.ctx.resume(); }

  /** Put a loop on the desk, silent, as soon as it has been read. */
  wire(key) {
    const c = this.ctx, b = this.bufs[key]; for (const [name, file, rate, at] of DESK) { if (file !== key) continue; const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); s.buffer = b; s.loop = true; s.loopStart = .2; s.loopEnd = .2 + LOOPS[key]; s.playbackRate.value = rate; f.type = 'lowpass'; f.frequency.value = 16000; g.gain.value = 0; s.connect(f); f.connect(p); p.connect(g); g.connect(this.master); s.start(0, at); this.loop[name] = { s, g, f, p }; }
  }
  ease(param, v, tau = .08) { const id = param.id ??= Math.random(), old = this.last[id]; if (old !== undefined && Math.abs(old - v) < Math.max(.0015, Math.abs(v) * .01)) return; this.last[id] = v; param.setTargetAtTime(v, this.ctx.currentTime, tau); }
  /** Play it now, or the moment it has been read. */
  first(key) { if (this.bufs[key]) this.hit(key, .5); else this.due = key; }
  hit(key, gain = 1, rate = 1, pan = 0) {
    const c = this.ctx, b = this.bufs[key]; if (!this.on || !c || !b || c.state !== 'running') return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p); p.connect(this.master); } else g.connect(this.master); s.start();
  }

  /** q: lift 0–1 (how far the emblem is out of the water), stir, bird 0–1 (wings beating), fast (px/s), pan, size, great, flock, night 0–1. */
  update(dt, q) {
    const was = this.lift, v = clamp((q.lift - was) / Math.max(dt, .008), -3, 3); this.lift = q.lift; const L = this.loop; if (!this.on || !L) return;
    // the emblem: a rush while it moves, streams while it hangs half out, drops once it is up
    const want = q.lift > .01 && q.lift < .999 ? clamp(Math.abs(v) * 2.4, 0, 1) : 0; this.pour += (want - this.pour) * (1 - Math.exp(-dt / (want > this.pour ? .16 : 1.5))); if (q.lift <= 0) this.pour *= Math.exp(-dt / .5);
    const out = ss(.02, .22, q.lift), wet = out * (1 - ss(.86, 1, q.lift)); if (L.rise) { this.ease(L.rise.g.gain, Math.min(1, .95 * this.pour + .26 * wet + .10 * q.stir)); this.ease(L.rise.f.frequency, 380 + 15000 * ss(0, .3, q.lift) ** 1.5, .12); }
    if (was < .05 && q.lift >= .05 && v > 0 && performance.now() - (this.broke || -9e9) > 3500) { this.broke = performance.now(); this.hit('swell', .8); }
    // what still runs off it is heard while it moves and for a few seconds after; then the lake has the air to itself
    this.wet += ((this.pour > .12 ? 1 : 0) - this.wet) * (1 - Math.exp(-dt / (this.pour > .12 ? .4 : 3.2))); if (L.trickle) { this.ease(L.trickle.g.gain, ss(.45, .95, q.lift) * (.035 + .80 * this.wet), .5); this.ease(L.trickle.f.frequency, 1100 + 14000 * this.wet ** 2, .5); }
    const hush = 1 - .45 * Math.min(1, this.pour), night = q.night || 0; if (L.lake) this.ease(L.lake.g.gain, (.80 - .10 * night) * hush, .9); if (L.birds) this.ease(L.birds.g.gain, .85 * (1 - night) * hush, 1.6); if (L.night) this.ease(L.night.g.gain, .95 * night * hush, 1.6);
    // the companion: a breath of feathers when it hurries, almost nothing when it hovers, on the side where it flies
    if (L.wing) { const f = clamp(q.fast / 1100, 0, 1); this.ease(L.wing.g.gain, q.bird * (.012 + .19 * f ** 1.35) * clamp(q.size || 1, .5, 1.3), .16); this.ease(L.wing.f.frequency, 620 + 900 * f, .2); this.ease(L.wing.s.playbackRate, .90 + .20 * f, .2); if (L.wing.p.pan) this.ease(L.wing.p.pan, clamp(q.pan, -1, 1) * .6, .2); }
    // the great bird of the night story beats slowly enough to hear every stroke; then the whole flock
    if (q.great && q.great.power > .02) { const n = Math.floor((q.great.beat + 1.2) / 6.2832); if (n !== this.beat && this.beat && performance.now() - (this.flapped || 0) > 150) { this.flapped = performance.now(); this.hit('flap', .55 * q.great.power * (1 - .72 * q.great.far), .86 + .14 * Math.random() + .4 * q.great.far, .1 + .4 * Math.random() - .2); } this.beat = n; }
    if (L.many && L.more) { this.ease(L.many.g.gain, .11 * q.flock, .5); this.ease(L.more.g.gain, .08 * q.flock, .5); if (L.many.p.pan) { L.many.p.pan.value = -.45; L.more.p.pan.value = .45; } }
  }
}
