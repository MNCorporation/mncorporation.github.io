// The bird's mind. One body, one set of physics, several intentions:
//   intro    the entrance, paced by scroll     perched  resting on the arrow or a [data-perch] element
//   launch   crouch, push off                 follow   answers the visitor's cursor, in its own time
//   journey  scroll-driven route              land     approach, brake, touch down
// Every intention only proposes a target; the same steering carries the bird there, so modes never fight and it never teleports.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ease = (dt, tau) => 1 - Math.exp(-dt / tau);
const PI = Math.PI;

export class Flight {
  /** env: { heroPerch(): {x,y}|null, holdHero(): may it stay on the arrow at this scroll position, route(): {x,y,size,rest}, onTouch(x,y,k) } */
  constructor(bird, env) {
    Object.assign(this, { bird, env, state: 'hidden', enabled: true, still: false, p: { x: -400, y: 300 }, v: { x: 0, y: 0 }, a: { x: 0, y: 0 }, t: 0, since: 0, face: 1, yaw: 0, base: 1, size: 1, energy: 0, w: 0, side: -1, curl: .5, look: 0, lookYaw: 0, nextLook: 0, blinkAt: 2, flick: 0, travelled: 0, idle: 0, perch: null, perchedFor: 0, avoid: null });
    this.m = { x: 0, y: 0, sx: 0, sy: 0, seen: false, last: -99 }; this.goal = { x: 0, y: 0 };
  }
  /** Begin (or resume, from wherever it is) the scroll-paced entrance. */
  enter() { const fresh = this.state === 'hidden'; this.go('intro'); this.join = fresh ? 1 : 0; this.settling = false; if (fresh) { this.p = { x: -.34 * innerWidth, y: .74 * innerHeight }; this.v = { x: 0, y: 0 }; this.size = this.base * 3.3; this.face = 1; this.yaw = 0; } }
  go(state) { this.state = state; this.since = 0; if (state === 'launch' || state === 'land') this.curl = (Math.random() < .5 ? -1 : 1) * (.35 + Math.random() * .4); }
  /** The visitor moved. */
  pointer(x, y, touch) {
    const m = this.m; if (!m.seen) { m.sx = x; m.sy = y; m.seen = true; } this.travelled += Math.hypot(x - m.x, y - m.y) * (m.last < 0 ? 0 : 1); m.x = x; m.y = y; m.last = this.t; m.touch = touch;
  }
  /** The page scrolled by d pixels. */
  scrolled(d) { if (this.still) return; this.energy = Math.min(1.25, this.energy + Math.abs(d) / 260); if (Math.abs(d) > .5) { this.travelled = 0; this.idle = 0; } }
  setEnabled(on) { this.enabled = on; if (!on) { this.perch = null; this.go('leave'); } else if (this.state === 'leave' || this.state === 'hidden') { const r = this.env.route(); this.p = { x: innerWidth + 260, y: innerHeight * .25 }; this.v = { x: -600, y: 60 }; this.bird.pose.opacity = 1; this.go(this.still ? 'hidden' : 'journey'); this.energy = .8; if (this.still) this.settle(); this.size = this.base * (r.size || 1); } }
  /** Put the bird on the arrow at once: used by skip, reduced motion and returning visitors. */
  settle() { if (!this.enabled) return; this.perch = { hero: true }; this.go('perched'); this.since = 9; this.perchedFor = 9; this.fold = 1; this.size = this.base; this.face = 1; this.yaw = 0; this.pitch = this.bird.sp.perchPitch; this.v = { x: 0, y: 0 }; }
  perchPoint() {
    if (!this.perch) return null; if (this.perch.hero) return this.env.heroPerch();
    const r = this.perch.el.getBoundingClientRect(), at = parseFloat(this.perch.el.dataset.perch) || .9; return { x: r.left + r.width * at, y: r.top + this.inkTop(this.perch.el) };
  }
  /** Headings are perched on at the top of their letters, not at the top of the line box. */
  inkTop(el) { return /^H\d|LI$/.test(el.tagName) ? parseFloat(getComputedStyle(el).fontSize) * .20 : 0; }
  /** Body-centre position that puts the feet on the perch. */
  seat(pt) { const o = this.bird.offset(...this.bird.sp.feet, { ...this.bird.pose, size: this.size, pitch: this.bird.sp.perchPitch, yaw: this.face > 0 ? 0 : PI, roll: 0 }); return { x: pt.x - o.x, y: pt.y - o.y - 5 * this.size }; }
  findPerch(max = 900) {
    let best = null; for (const el of document.querySelectorAll('[data-perch]')) { const r = el.getBoundingClientRect(); if (el === this.avoid || !r.width || !(el.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) ?? true)) continue; const x = r.left + r.width * (parseFloat(el.dataset.perch) || .9), y = r.top; if (y < 190 || y > innerHeight * .86 || x < 70 || x > innerWidth - 70) continue; const d = Math.hypot(x - this.p.x, y - this.p.y); if (d < max && (!best || d < best.d)) best = { el, d }; }
    const h = this.env.heroPerch(); if (h && this.env.canLandHero() && h.y > (this.env.headroom?.() == null ? 110 : 80) && h.y < innerHeight * .8 && h.x > 60 && h.x < innerWidth - 60) { const d = Math.hypot(h.x - this.p.x, h.y - this.p.y) * .6; if (d < max && (!best || d < best.d)) return { hero: true }; }
    return best && { el: best.el };
  }
  steer(tx, ty, dt, { max = 900, gain = 3.1, resp = 6.2, curl = this.curl, limit = 5200 } = {}) {
    const k = this.bird.sp.agility, dx = tx - this.p.x, dy = ty - this.p.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(max * k, d * gain), ang = curl * clamp((d - 60) / 420, 0, 1), c = Math.cos(ang), s = Math.sin(ang);
    let ax = ((dx * c - dy * s) / d * sp - this.v.x) * resp, ay = ((dx * s + dy * c) / d * sp - this.v.y) * resp; const al = Math.hypot(ax, ay), f = al > limit * k ? limit * k / al : 1; this.a.x = ax * f; this.a.y = ay * f; this.v.x += this.a.x * dt; this.v.y += this.a.y * dt; this.p.x += this.v.x * dt; this.p.y += this.v.y * dt; return d;
  }
  /** entrance: 0 → 1 along the way in, set by scroll. Below 0 the bird has not arrived yet. */
  update(dt, entrance = 1) {
    const { bird, p, v, m, env } = this, W = innerWidth, H = innerHeight, pose = bird.pose, sp = bird.sp; if (!sp) return; dt = clamp(dt, .001, .05); this.t += dt; this.since += dt; const t = this.t, wasV = { ...v };
    this.energy *= Math.exp(-dt / .62); this.idle += dt; m.sx += (m.x - m.sx) * ease(dt, .17); m.sy += (m.y - m.sy) * ease(dt, .17);
    const air = env.headroom?.(), fit = pt => this.perch?.hero && air != null ? Math.min(this.base, Math.max(.30, (pt.y - air) / 134)) : this.base;
    let size = this.base, fold = 0, amp = 1, rate = 1, perched = false, wantFace = this.face, brake = 0;

    // two cues outrank everything else while they last: the nib of the heading it writes, and the light it turns into
    const pen = this.enabled && !this.still && env.pen?.(), ghost = this.enabled && !this.still && env.ghost?.(); this.gone = ghost ? ghost.k : 0;
    if (pen || ghost) { if (this.state !== 'pen') { if (this.state === 'hidden') { p.x = -200; p.y = H * .3; this.size = this.base; } this.perch = null; this.settling = false; this.go('pen'); this.join = 0; } } else if (this.state === 'pen') this.go('journey');
    if (this.state === 'hidden') { pose.opacity = 0; return; }
    if (this.state === 'pen') {
      const t0 = pen || ghost, tip = pen ? this.bird.offset(1586, 355, { ...pose, size: this.size, pitch: this.pitch ?? 0, yaw: this.yaw, roll: 0 }) : { x: 0, y: 0 }, ox = p.x, oy = p.y; this.join = Math.min(1, this.join + dt / .8); const j = this.join * this.join * (3 - 2 * this.join), k = ease(dt, pen ? lerp(.34, .05, j) : lerp(.5, .16, j));
      p.x = lerp(p.x, t0.x - tip.x, k); p.y = lerp(p.y, t0.y - tip.y, k); const vk = ease(dt, .07); v.x = lerp(v.x, clamp((p.x - ox) / dt, -2600, 2600), vk); v.y = lerp(v.y, clamp((p.y - oy) / dt, -2600, 2600), vk); size = this.base * (pen ? 1.05 : lerp(1, .22, this.gone)); wantFace = pen ? 1 : v.x < -140 ? -1 : v.x > 140 ? 1 : this.face; amp = 1.1;
    }
    if (this.state === 'intro') {                                                     // out of the foreground, over the lake, to the arrow; scroll back and it leaves the way it came
      const u = clamp(entrance, 0, 1), pt = env.heroPerch(); if (!pt || (entrance <= 0 && this.join >= 1)) { pose.opacity = 0; this.go('hidden'); return; }
      this.perch = { hero: true }; const f = this.face, y0 = this.yaw; this.face = 1; const s0 = this.seat(pt); this.face = f; this.yaw = y0;
      const K = [[-.34 * W, .74 * H, 3.3], [.05 * W, .60 * H, 2.7], [.24 * W, .40 * H, 1.75], [s0.x - W * .115, s0.y + H * .01, 1.16], [s0.x - 46, s0.y - 34, 1.0]], T = [0, .24, .5, .78, 1];
      let i = 0; while (i < 3 && u > T[i + 1]) i++; const h = T[i + 1] - T[i], x = (u - T[i]) / h, tan = (j, c) => j === 0 ? (K[1][c] - K[0][c]) / (T[1] - T[0]) : j === 4 ? 0 : (K[j + 1][c] - K[j - 1][c]) / (T[j + 1] - T[j - 1]);
      const at = [0, 1, 2].map(c => (1 + 2 * x) * (1 - x) ** 2 * K[i][c] + x * (1 - x) ** 2 * h * tan(i, c) + x * x * (3 - 2 * x) * K[i + 1][c] + x * x * (x - 1) * h * tan(i + 1, c));
      const hover = 1 - clamp(Math.hypot(v.x, v.y) / 260, 0, 1), gx = at[0] + (Math.sin(t * 1.3) * 9 + Math.sin(t * .6) * 10) * hover, gy = at[1] + (Math.sin(t * 2.3) * 5 + Math.cos(t * 1.7) * 7) * hover;
      this.join = Math.min(1, (this.join ?? 1) + dt / .75); const j = this.join * this.join * (3 - 2 * this.join), ox = p.x, oy = p.y, k = this.join >= 1 ? ease(dt, .07) : j * ease(dt, .10); p.x = lerp(p.x, gx, k); p.y = lerp(p.y, gy, k);
      const vk = ease(dt, .05); v.x = lerp(v.x, clamp((p.x - ox) / dt, -2600, 2600), vk); v.y = lerp(v.y, clamp((p.y - oy) / dt, -2600, 2600), vk); size = this.base * at[2]; pose.opacity = this.join < 1 ? 1 : clamp(u * 9, 0, 1); wantFace = v.x < -150 ? -1 : 1;
      if (entrance >= 1 && Math.hypot(gx - p.x, gy - p.y) < 40) { this.go('land'); this.curl = 0; }
    }
    if (this.state === 'land') {
      const pt = this.perchPoint(); if (!pt || pt.y < (this.perch.hero && env.headroom?.() != null ? 70 : Math.min(90, H * .14)) || pt.y > H || (this.energy > .45 && !(this.perch.hero && env.holdHero()))) { this.perch = null; this.go('journey'); } else {
        size = fit(pt); wantFace = this.perch.hero ? 1 : pt.x > W * .55 ? -1 : 1; if (Math.hypot(pt.x - p.x, pt.y - p.y) < 260) this.face = wantFace; const s = this.seat(pt); const dx = s.x - p.x, near = Math.abs(dx) < 34 && Math.abs(s.y - p.y) < 96 && Math.hypot(v.x, v.y) < 210; if (near) this.settling = true; if (Math.abs(dx) > 90) this.settling = false;
        const d = this.steer(s.x, s.y - (this.settling ? 0 : 40 * this.size), dt, this.settling ? { max: 150, gain: 4.4, resp: 9, curl: 0 } : { max: 760, gain: 2.7 }); brake = clamp(1 - d / 240, 0, 1); amp = 1.08; if (this.settling && Math.hypot(s.x - p.x, s.y - p.y) < 3.5) { this.go('perched'); this.perchedFor = 0; this.travelled = 0; this.settling = false; }
      }
    } else if (this.state === 'perched') {
      const pt = this.perchPoint(), hero = this.perch?.hero; this.perchedFor += dt; perched = true; const startled = m.seen && !m.touch && Math.hypot(m.x - p.x, m.y - p.y) < 74 && this.perchedFor > 1.2 && !hero;
      if (!pt || (!this.still && ((hero ? this.energy > .05 && !env.holdHero() : this.energy > .16) || startled || (!hero && this.travelled > 260 && this.perchedFor > 1.5)))) { this.avoid = this.perch?.el || null; this.perch = null; perched = false; this.go('launch'); }
      else { size = fit(pt); const s = this.seat(pt), k = this.perchedFor < .4 ? ease(dt, .05) : 1; p.x = lerp(p.x, s.x, k); p.y = lerp(p.y, s.y, k); v.x = v.y = 0; fold = clamp((this.perchedFor - .12) / .62, 0, 1); amp = 1 - .72 * fold; rate = fold > .98 ? 0 : 1 - .55 * fold; if (this.perchedFor > 6 && this.flick > 0) { fold = 1 - .22 * Math.sin(this.flick * PI); this.flick = Math.max(0, this.flick - dt * 2.6); } }
    } else if (this.state === 'launch') {
      const c = .13; if (this.since < c) { v.x = v.y = 0; amp = .4; fold = 1 - this.since / c; this.crouch = this.since / c; } else { if (!this.pushed) { this.pushed = true; v.x = this.face * 250; v.y = -430 * sp.agility; } this.crouch = 0; v.y += 260 * dt; v.x *= 1 - .4 * dt; p.x += v.x * dt; p.y += v.y * dt; amp = 1.25; rate = 1.2; if (this.since > .46) { this.pushed = false; this.go(this.energy > .1 || !m.seen ? 'journey' : 'follow'); } }
    } else if (this.state === 'leave') { this.steer(W + 420, -120, dt, { max: 1100, gain: 4, curl: -.3 }); if (p.x > W + 260) { pose.opacity = 0; this.go('hidden'); return; } }
    else if (this.state === 'follow' || this.state === 'journey') {
      if (this.energy > .16) { if (this.state !== 'journey') { this.go('journey'); this.travelled = 0; } } else if (this.state === 'journey' && this.energy < .07 && m.seen && this.travelled > 60) this.go('follow');
      this.w += ((this.state === 'journey' ? 1 : 0) - this.w) * ease(dt, .34); const r = env.route(), bobX = Math.sin(t * 1.31) * 9 + Math.sin(t * .57 + 1) * 11, bobY = Math.cos(t * 1.73) * 8 + Math.sin(t * .8) * 7;
      // cursor: keep a respectful distance, on the side it is already on, and only when the visitor has really moved
      if (Math.hypot(m.sx - this.goal.mx, m.sy - this.goal.my) > 54 || this.goal.mx === undefined) { if (Math.hypot(m.sx - (this.goal.mx ?? -999), m.sy - (this.goal.my ?? -999)) > 200) this.curl = (Math.random() < .5 ? -1 : 1) * (.3 + Math.random() * .45); this.goal.mx = m.sx; this.goal.my = m.sy; const rel = p.x - m.sx; if (Math.abs(rel) > 60) this.side = Math.sign(rel); }
      const reach = (m.touch ? 110 : 138) * this.base + 14; let sd = this.side; if (m.sx + sd * reach < 96) sd = 1; if (m.sx + sd * reach > W - 96) sd = -1; const fx = clamp(this.goal.mx + sd * reach, 92, W - 92), fy = clamp(this.goal.my - 74 * this.base, 120, H - 110);
      const tx = lerp(fx, r.x, this.w) + bobX, ty = lerp(fy, r.y, this.w) + bobY; const d = this.steer(tx, ty, dt, { max: lerp(980, 1500, this.w), gain: lerp(2.9, 3.6, this.w), resp: lerp(5.6, 7, this.w) }); size = this.base * lerp(1, r.size || 1, this.w); brake = clamp(1 - d / 160, 0, 1) * clamp(Math.hypot(v.x, v.y) / 300, 0, 1);
      const spd = Math.hypot(v.x, v.y); if (Math.abs(v.x) > 130) wantFace = Math.sign(v.x); else if (this.w < .5 && d < 120) wantFace = Math.sign(m.x - p.x) || 1; else if (this.w >= .5 && r.face && spd < 60) wantFace = r.face;
      const resting = this.state === 'journey' ? this.energy < .05 && this.idle > .9 && r.rest : t - m.last > 3.4; if (resting && this.enabled) { const f = this.findPerch(this.state === 'journey' ? 1200 : 620); if (f && this.since > 1) { this.perch = f; this.settling = false; this.go('land'); } }
      if (spd > 260) env.onTouch?.(p.x, p.y + 60, .0028);
    }
    if (!perched) this.fold = 0;

    // --- body language, derived from what the body is actually doing -----------------
    const ax = (v.x - wasV.x) / dt, ay = (v.y - wasV.y) / dt; this.acc = lerp(this.acc || 0, Math.hypot(ax, ay), ease(dt, .08)); this.size += (size - this.size) * ease(dt, .28); this.face = wantFace;
    const yawT = this.face > 0 ? 0 : PI, turning = Math.abs(yawT - this.yaw); this.yaw += (yawT - this.yaw) * ease(dt, .085 / sp.agility); const fwd = v.x * this.face, idleYaw = perched ? 0 : (Math.sin(t * .9) * .16 + Math.sin(t * .37) * .12) * (1 - clamp(Math.abs(fwd) / 500, 0, 1));
    const pitchT = perched ? sp.perchPitch + (this.crouch || 0) * -.2 : this.state === 'launch' ? sp.perchPitch * .5 + .1 : sp.cruisePitch * clamp(fwd / 640, -.28, 1) + clamp(-v.y / 1500, -.22, .30) + brake * .16; this.pitch = lerp(this.pitch ?? 0, pitchT, ease(dt, perched ? .16 : .13));
    if (t > this.nextLook) { this.nextLook = t + .5 + Math.random() * (perched ? 2.1 : 3.4); this.lookTo = (Math.random() - .5) * .42; this.lookYawTo = (Math.random() - .5) * (perched ? 1.25 : .5); if (Math.random() < .22) this.flick = 1; }
    let lk = this.lookTo || 0, ly = this.lookYawTo || 0; if (m.seen && t - m.last < 1.6 && !this.still) { const ang = Math.atan2(-(m.y - p.y), (m.x - p.x) * this.face); if (Math.abs(ang) < 1.5) { lk = clamp(ang, -.5, .5) * .75; ly = .18; } else { lk = .1; ly = .9; } }
    if (this.still) lk = ly = 0; this.look += (lk - this.look) * ease(dt, .055); this.lookYaw += (ly - this.lookYaw) * ease(dt, .055);                  // quick, bird-like glances
    this.blinkAt -= dt; if (this.blinkAt < -.13) this.blinkAt = 1.4 + Math.random() * 3.6;
    Object.assign(pose, { x: p.x, y: p.y + (this.crouch || 0) * 5, size: this.size, yaw: this.yaw + idleYaw * (this.face > 0 ? 1 : -1), pitch: this.pitch, roll: perched ? 0 : clamp(ay / 5200, -.4, .4) + (turning > .3 ? .18 : 0), head: -(this.pitch - (perched ? sp.perchPitch * .45 : 0)) * .82 + this.look, headYaw: this.lookYaw * (this.face > 0 ? 1 : 1),
      tail: lerp(pose.tail, (perched ? .05 + .10 * Math.sin(this.flick * PI) * (this.flick > 0) : clamp(-this.pitch * .16 + ay / 14000, -.3, .3)) + Math.sin(t * 2.1) * .015, ease(dt, .11)), spread: lerp(pose.spread, perched ? .60 : clamp(.86 + brake * .42 - Math.abs(fwd) / 2600 + (this.state === 'launch' ? .3 : 0), .62, 1.3), ease(dt, .14)),
      fold: this.fold = perched || this.state === 'launch' ? fold : 0, amp: lerp(pose.amp, amp, ease(dt, .06)), rate: rate * (perched ? 1 : clamp(.94 + this.acc / 9000, .9, 1.3)), legs: perched || this.state === 'land' && this.settling ? 1 : 0, blink: this.blinkAt < 0 ? Math.sin(-this.blinkAt / .13 * PI) * 1.3 : 0, breath: perched ? Math.sin(t * 4.2) : 0, puff: perched ? .4 : 0, opacity: this.state === 'intro' ? pose.opacity : 1 - this.gone });
  }
}
