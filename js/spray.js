// Falling water. The emblem's height belongs to the visitor's scroll; the water belongs to gravity.
// Each strand notes the moment its source breaks the surface and falls in real time from there, so it keeps
// pouring when the scroll stops. Motion itself is computed on the GPU: only birth times are written here.
import * as THREE from 'three';
import { logo, RING, PX } from './emblem.js';

const G = 3.4;                                       // gravity, slowed a little for grandeur
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const range = (a, b) => a + (b - a) * rnd();

const DROP_FRAG = `
  uniform sampler2D uPlate; uniform vec2 uRes; uniform vec4 uMap; uniform vec3 uSunCol;
  vec3 lens(vec3 n){                                  // a droplet shows the world upside down
    vec2 s = gl_FragCoord.xy / uRes;
    vec2 q = vec2((s.x - .5) * uMap.x + uMap.y, 1. - (uMap.z + ((1. - s.y) - uMap.w) * .55));
    vec3 c = texture2D(uPlate, clamp(q - n.xy * vec2(.10, .20), .01, .99)).rgb;
    float rim = pow(1. - n.z, 2.5);
    float sun = pow(max(dot(n, normalize(vec3(.55, .5, .62))), 0.), 40.) + .5 * pow(max(dot(n, normalize(vec3(-.4, .6, .7))), 0.), 60.);
    return c * (1.15 + rim * 1.2) + uSunCol * sun * 5.;
  }`;

export function createSpray() {
  const shared = { uT: { value: 0 }, uEY: { value: -2 }, uPlate: { value: null }, uRes: { value: new THREE.Vector2(1, 1) },
    uMap: { value: new THREE.Vector4() }, uSunCol: { value: new THREE.Color(1, .74, .42) }, uAmt: { value: 0 }, uOn: { value: 1 } };
  const quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
  const inst = (g, name, arr, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(arr), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; };
  const material = (vertexShader, fragmentShader) => new THREE.ShaderMaterial({ uniforms: shared, vertexShader, fragmentShader, transparent: true, depthWrite: false });
  const group = new THREE.Group();

  // (anything falling inside the ring passes behind the lettering, so the words always stay readable)
  // --- strands pouring off the emblem -----------------------------------
  const src = [], prop = [], full = [];
  const strand = (x, y, z, w, life, delay = 0) => { src.push(x, y, z); prop.push(w, life, rnd() * 100); full.push([w, life, delay]); };
  for (const s of [-1, 1]) for (let i = 0; i < 46; i++) {
    const a = range(.02, .92) ** 1.25, x = s * RING * (.985 - a * .33), y = -Math.sqrt(Math.max(0, (RING * .985) ** 2 - x * x));
    const big = rnd() < .3; strand(x, y + .02, range(-.03, .06), big ? range(.008, .0135) : range(.002, .0055), big ? range(1.4, 4.2) : range(.3, 1.7), rnd() * .7);
  }
  for (let i = 0; i < 52; i++) { const x = range(-.98, 1.04), y = Math.sqrt(Math.max(0, (RING * .895) ** 2 - x * x)); strand(x, y, range(-.07, -.04), range(.0022, .006), range(.25, 1.8), rnd() * .5); }
  const edge = [[777, 318], [768, 315], [745, 306], [716, 292], [632, 291], [612, 296], [585, 303], [556, 312], [690, 372], [668, 408], [640, 440], [604, 468], [566, 490], [528, 508], [490, 527], [452, 548],
    [436, 837], [475, 837], [512, 837], [590, 838], [676, 837], [722, 837], [772, 837], [812, 837], [838, 837], [994, 857], [992, 850], [470, 928], [560, 928], [660, 928], [760, 928], [860, 928], [960, 928], [400, 906], [1040, 906], [440, 998], [560, 998], [700, 998], [860, 998], [990, 998]];
  for (const [x, y] of edge) for (let k = 0; k < 4; k++) { const p = logo(x + range(-5, 5), y); strand(p.x, p.y, range(-.07, -.04), range(.0022, .0062), range(.3, 1.9), rnd() * .7); }
  const N = full.length, sg = quad(); inst(sg, 'aSrc', src, 3); const born = inst(sg, 'aBirth', new Array(N).fill(1e7), 1), props = inst(sg, 'aProp', prop, 3), upAt = new Float32Array(N).fill(-1); sg.instanceCount = N;
  group.add(new THREE.Mesh(sg, material(`
    attribute vec3 aSrc, aProp; attribute float aBirth; uniform float uT, uEY; varying vec2 vQ, vL; varying float vAge, vSeed, vY, vLen;
    void main(){
      float age = uT - aBirth, life = aProp.y, top = uEY + aSrc.y;
      float bot = max(-.01, top - (.12 * age + ${(G / 2).toFixed(2)} * age * age));
      float hi = top - ${(G / 2).toFixed(2)} * pow(max(age - life, 0.), 2.);
      float ok = step(0., age) * step(bot, hi) * step(0.0, top);
      float y = mix(bot, max(hi, bot), position.y);
      float w = aProp.x * mix(1.5, .55, smoothstep(0., 1.6, age)) * (1. + .5 * (1. - position.y)) * ok;
      vQ = position.xy; vAge = age; vSeed = aProp.z; vY = y; vLen = hi - bot; vL = vec2(aSrc.x, y - uEY);
      gl_Position = projectionMatrix * viewMatrix * vec4(aSrc.x + position.x * w * 1.7 + .006 * sin(y * 7. + aProp.z), y, aSrc.z + .02, 1.);
    }`, `varying vec2 vQ, vL; varying float vAge, vSeed, vY, vLen; uniform float uT, uOn; ${DROP_FRAG}
    float h1(float n){ return fract(sin(n * 91.7 + vSeed * 7.3) * 4375.85); }
    float vn(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }
    void main(){
      float run = vY * 9. + (.9 * vAge + 1.7 * vAge * vAge) * 5.;                 // beads travel down with gravity
      float bead = vn(run) * .62 + vn(run * 2.7 + 9.) * .38;
      float broken = smoothstep(.15, 1.6, vAge);
      float width = mix(.62, .15 + 1.05 * smoothstep(.42, .8, bead), broken);
      float r = abs(vQ.x) / max(width, .001);
      float a = (1. - smoothstep(.72, 1., r)) * mix(1., smoothstep(.34, .5, bead), broken);
      a *= smoothstep(0., .02, vQ.y) * (1. - smoothstep(.97, 1., vQ.y));
      a *= 1. - .82 * smoothstep(-.84, -.78, vL.y) * smoothstep(-.37, -.43, vL.y) * smoothstep(.88, .80, abs(vL.x));      // quiet behind the small lettering
      if (a < .01) discard;
      vec3 n = normalize(vec3(vQ.x / max(width, .001), (bead - .5) * 1.4, sqrt(max(0., 1. - r * r)) + .05));
      gl_FragColor = vec4(lens(n), a * mix(.55, .9, bead) * uOn);
    }`)));

  // --- splash where the gold breaks the surface: a ring buffer, filled only while the emblem moves
  const M = 2600, p0 = new Array(M * 3).fill(-1e6), v0 = new Array(M * 3).fill(0), pb = new Array(M * 2).fill(0); let head = 0;
  const letters = [[logo(0, 580).y, logo(0, 850).y, .74], [logo(0, 885).y, logo(0, 930).y, .72], [logo(0, 970).y, logo(0, 1000).y, .82]];
  const pg = quad(); const aP = inst(pg, 'aP', p0, 3), aV = inst(pg, 'aV', v0, 3), aS = inst(pg, 'aS', pb, 2); pg.instanceCount = M;
  const splash = (n, now, ey, vy) => {
    const level = -ey, row = letters.find(r => level < r[0] && level > r[1]), force = Math.min(1.25, .34 + Math.abs(vy) * .62);
    for (let k = 0; k < n; k++) {
      let x; if (level > 1.12) x = logo(678, 0).x + range(-1, 1) * (1.37 - level) * .75; else if (row && rnd() < .3) x = range(-row[2], row[2]); else x = (rnd() < .5 ? -1 : 1) * (Math.sqrt(Math.max(.02, RING * RING - level * level)) - range(-.03, .13));
      const i = head = (head + 1) % M; aP.array.set([x, range(-.06, .12), now + rnd() * .03], i * 3); aV.array.set([Math.sign(x || 1) * range(-.35, .75) * .6 * force, range(.2, 1) ** 1.7 * 2.35 * force, range(-.3, .75) * force], i * 3); aS.array.set([range(.003, .0105) * (rnd() < .06 ? 1.8 : 1), rnd()], i * 2);
    }
    if (n) aP.needsUpdate = aV.needsUpdate = aS.needsUpdate = true;
  };
  const PART = `varying vec2 vQ; varying float vFade; uniform float uOn; ${DROP_FRAG}
    void main(){ float r = length(vQ); if (r > 1.) discard; vec3 n = vec3(vQ, sqrt(1. - r * r)); gl_FragColor = vec4(lens(n), (1. - smoothstep(.7, 1., r)) * .92 * vFade * uOn); }`;
  group.add(new THREE.Mesh(pg, material(`
    attribute vec3 aP, aV; attribute vec2 aS; uniform float uT; varying vec2 vQ; varying float vFade;
    void main(){
      float age = uT - aP.z; vec3 v = aV; v.y -= ${G.toFixed(2)} * age;
      vec3 p = vec3(aP.x, 0., aP.y) + aV * age; p.y -= ${(G / 2).toFixed(2)} * age * age;
      float ok = step(0., age) * step(0., p.y); vQ = vec2(position.x, position.y * 2. - 1.); vFade = ok;
      vec4 c = viewMatrix * vec4(p, 1.); vec2 d = normalize(v.xy + 1e-4); float st = 1. + min(length(v.xy) * .8, 1.6);
      c.xy += (vec2(d.y, -d.x) * vQ.x + d * vQ.y * st) * aS.x * ok; gl_Position = projectionMatrix * c;
    }`, PART)));

  // --- last drips, long after the emblem has settled ----------------------
  const drips = [[777, 318], [632, 291], [994, 857], [590, 838], [300, 914], [436, 837], [838, 837], [1190, 800], [240, 820], [560, 928], [860, 928], [1010, 1095], [420, 1090], [670, 408]]
    .map(([x, y], i) => ({ p: logo(x, y), z: Math.abs(x - 713) < 330 ? -.04 : .06, period: 2.3 + (i * 1.37 % 3.4), phase: i * 2.1 % 5 }));
  const dg = quad(); inst(dg, 'aSrc', drips.flatMap(d => [d.p.x, d.p.y, d.z]), 3); inst(dg, 'aP', drips.flatMap(d => [d.period, d.phase]), 2); dg.instanceCount = drips.length;
  const HANG = .6;
  group.add(new THREE.Mesh(dg, material(`
    attribute vec3 aSrc; attribute vec2 aP; uniform float uT, uEY, uAmt; varying vec2 vQ; varying float vFade;
    void main(){
      float c = mod(uT + aP.y, aP.x), hang = ${HANG} * aP.x, f = max(c - hang, 0.), y = uEY + aSrc.y - ${(G / 2).toFixed(2)} * f * f;
      float grow = smoothstep(0., hang, c) * uAmt; vQ = vec2(position.x, position.y * 2. - 1.);
      vFade = step(0., y) * step(.05, grow) * step(.02, uAmt);
      vec4 p = viewMatrix * vec4(aSrc.x, y - .012 * grow, aSrc.z, 1.); p.xy += vQ * vec2(.0085, .0085 * (1. + min(f * 1.6, 1.4))) * grow * vFade;
      gl_Position = projectionMatrix * p;
    }`, PART)));
  group.traverse(o => { o.frustumCulled = false; });
  let debt = 0;
  /** Advance the water: now = seconds, ey / vy = the emblem's height and speed. */
  const update = (now, dt, ey, vy, settled) => {
    let dirty = false;
    for (let i = 0; i < N; i++) {
      const top = ey + src[i * 3 + 1], [w, life, delay] = full[i];
      if (top > .01 && upAt[i] < 0) { upAt[i] = now; born.array[i] = now + delay * .6; props.array[i * 3] = w; props.array[i * 3 + 1] = life; dirty = true; }              // just surfaced: the full pour
      else if (top <= 0 && upAt[i] >= 0) { upAt[i] = -1; born.array[i] = 1e7; dirty = true; }                                                                            // back under
      else if (upAt[i] >= 0 && now > born.array[i] + props.array[i * 3 + 1] + Math.sqrt(2 * top / G)) {                                                                                     // run dry: gather, then let go again, a little thinner each time
        const age = now - upAt[i]; born.array[i] = now + (.15 + 2.1 * Math.random()) * (1 + Math.min(age / 10, 2.2)); props.array[i * 3] = w * (.46 + .54 * Math.exp(-age / 10)); props.array[i * 3 + 1] = life * (.35 + .5 * Math.random()); dirty = true;
      }
    }
    if (dirty) born.needsUpdate = props.needsUpdate = true;
    debt = Math.min(90, debt + Math.abs(vy) * dt * 1150); const n = Math.floor(debt); debt -= n; if (-ey < 1.36 && Math.abs(vy) > .02) splash(n, now, ey, vy);
    shared.uAmt.value += ((settled ? 1 : 0) - shared.uAmt.value) * Math.min(1, dt * 1.2);
  };
  /** The emblem appears already risen (skip, jump, return): show it dripping, not bursting. */
  const calmDown = (now, ey) => { for (let i = 0; i < N; i++) { const up = ey + src[i * 3 + 1] > .01; upAt[i] = up ? now - 12 : -1; born.array[i] = up ? now + Math.random() * 6 : 1e7; props.array[i * 3] = full[i][0] * .6; } born.needsUpdate = props.needsUpdate = true; aP.array.fill(-1e6); aP.needsUpdate = true; debt = 0; };
  /** Drips that touched the lake between two clock readings, so the surface can answer them. */
  const landed = (a, b, ey) => shared.uAmt.value < .5 || b <= a || b - a > .5 ? [] : drips.filter(d => {
    const fall = HANG * d.period + Math.sqrt(2 * Math.max(ey + d.p.y, 0) / G); const k = t => Math.floor((t + d.phase - fall) / d.period);
    return fall < d.period + .9 && k(b) > k(a);
  }).map(d => [d.p.x, d.z]);
  return { group, uniforms: shared, landed, update, calmDown };
}
