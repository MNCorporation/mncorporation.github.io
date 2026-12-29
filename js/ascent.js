// How an idea takes flight, told in the night sky over the lake.
// A spark falls, draws a constellation, gathers dust into a body, grows wings, sets off low over the lake, and climbs into the sunrise as one bird of a flock.
import * as THREE from 'three';

const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, rnd = Math.random;
const HINGE = [1000, 604, 40], CENTER = [1010, 610], SPAN = 775;

/** One skeleton for everything the bird is ever made of. q.w: 0 body, +1 near wing, -1 far wing. Body points are photo pixels, wing points are (along, across). */
const BONES = `
uniform float uBeat, uSpan, uGo, uClock, uK, uYaw; uniform vec3 uAt; uniform float uReach, uHalf;
vec3 limbAt(vec4 q, float beat, float span){
  if (abs(q.w) < .5) return vec3(q.x - ${CENTER[0]}., ${CENTER[1]}. - q.y, q.z);
  float k = clamp(q.x / ${SPAN}., 0., 1.), ph = beat - k * k * .75, th = .62 + .70 * sin(ph);
  vec3 up = normalize(vec3(-.40, .91, 0.)), d = cos(th) * up + sin(th) * vec3(0., 0., q.w), back = vec3(-.86, -.30, 0.), t = normalize(back - d * dot(back, d));
  t = normalize(t + cross(d, t) * q.w * .42 * cos(ph) * k); float open = smoothstep(0., 1., span);
  vec3 p = d * q.x * (.06 + .94 * span) + t * q.y * mix(.18, 1., open) + cross(d, t) * q.w * 26. * (1. - pow(clamp((q.y + 115.) / 340., 0., 1.) * 2. - 1., 2.));
  return p + vec3(${HINGE[0] - CENTER[0]}., ${CENTER[1] - HINGE[1]}., ${HINGE[2]}. * q.w * .8);
}
vec3 limb(vec4 q){ return limbAt(q, uBeat, uSpan); }
/** The spiral every bird of the flock flies. I and J are its own random numbers, u its age, t the time. */
vec3 trail(vec4 I, vec4 J, float u, float t){ float a = I.x * 6.2832 + u * (2.2 + 2.6 * I.y) * (J.x < .82 ? 1. : -1.) + t * .10, near = step(.88, J.y), r = (.25 + sqrt(u) * (.5 + (uHalf * .92) * I.z)) * (1. - .45 * near);
  vec3 p = vec3(cos(a) * r * 1.15, .10 + pow(u, .85) * (.7 + 4.9 * I.w) + .16 * sin(t * (.6 + J.z) + I.x * 30.), sin(a) * r * 1.4 - .8); p.x += u * u * (uHalf * .22 + 1.2 * J.w); p.y += pow(max(u - 1.12, 0.), 1.4) * (9. + 14. * J.z); p.z += near * u * u * (uReach * (.34 + .30 * J.w)) - (1. - near) * u * u * (1. + 9. * J.z); return p; }
/** The great bird's own way: at g = 0 it hovers, then it swings out over the lake and round behind, and by g = 1.6 it is one bird among the others. */
float join(float g){ return smoothstep(.45, 1.45, g); }
float grown(float g){ return mix(uK, .00080 * (uHalf < 3. ? .78 : 1.), smoothstep(.18, 1.42, g)); }
vec3 path(float g, float t){ float out_ = smoothstep(.02, .5, g); return uAt + vec3(.05 * sin(t * .53), .07 * sin(t * .9), 0.) * (1. - .55 * out_) + vec3(uHalf * .36 * sin(1.9 * g) * out_, -.26 * sin(3.14159 * clamp(g * 3., 0., 1.)) - .42 * smoothstep(.35, 1.0, g) + 1.15 * smoothstep(.95, 2.3, g) + 5. * pow(max(g - 2.35, 0.), 1.5), -.62 * (1. - cos(1.9 * g))); }
mat3 turn(float g, float t){ vec3 f = path(g + .05, t) - path(g, t); f = normalize(f + vec3(1e-4, 0., 0.)); float w = smoothstep(.06, .5, g), h = atan(-f.z, f.x); h -= .40 * sin(2. * h); float to = h - uYaw, y = uYaw + atan(sin(to), cos(to)) * w, p = mix(.05 * sin(t * .8) + .26 * smoothstep(.02, .2, g), atan(f.y, length(f.xz) + .15) * .55 - .50, w);
  float a = cos(y), b = sin(y), c = cos(p), s = sin(p); return mat3(a, 0., -b, 0., 1., 0., b, 0., a) * mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }
vec3 place(vec4 q, float lag){ float g = clamp(uGo - lag, 0., 4.2), t = uClock - lag * 1.2; return turn(g, t) * limb(q) * grown(g) + path(g, t); }`;
const COL = `uniform float uWarm, uBoost;
vec3 glow(vec3 tex, vec3 n){ vec3 L = normalize(vec3(.50, .42, .75)); float d = max(dot(n, L), 0.), up = n.y * .5 + .5, f = pow(1. - abs(n.z), 2.4);
  vec3 c = tex * (mix(vec3(.62, .70, .95), vec3(1.05, .82, .60), uWarm) * (.55 + .75 * up) + mix(vec3(1.5, 1.22, .86), vec3(2.6, 1.7, .95), uWarm) * d * 1.35); c += (tex * 2.2 + vec3(.10, .065, .02)) * pow(max(dot(n, normalize(L + vec3(0., 0., 1.))), 0.), 16.) * 1.3; c += vec3(1.7, .92, .30) * f * (.10 + tex * 1.6) * (.55 + .45 * smoothstep(-.3, .7, n.x + n.y)); return c * uBoost * .60; }`;

// ---- the constellation: stars at the turning points of the photograph, and the order in which the spark visits them
const px = (x, y) => [750 + x / .9534, 300 + y / .9534, 0, 0], wing = (s, c, w) => [s, c, 0, w];
const STAR = { tip: px(797, 52), bill: px(541, 55), eye: px(458, 68), crown: px(420, 28), nape: px(350, 112), back: px(272, 246), low: px(188, 372), rump: px(96, 515), root: px(66, 690), t1: px(12, 835), t2: px(62, 875), t3: px(152, 835), t4: px(226, 802), t5: px(300, 742), vent: px(285, 560), belly: px(392, 424), breast: px(438, 272), throat: px(478, 162),
  a0: wing(20, 0, 1), a1: wing(230, -95, 1), a2: wing(470, -100, 1), a3: wing(770, -10, 1), a4: wing(640, 75, 1), a5: wing(500, 125, 1), a6: wing(350, 165, 1), a7: wing(215, 190, 1), a8: wing(95, 220, 1), b0: wing(20, 0, -1), b1: wing(300, -98, -1), b2: wing(770, -10, -1), b3: wing(560, 105, -1), b4: wing(330, 170, -1) };
const LINES = 'tip-bill bill-eye eye-crown crown-nape nape-back back-low low-rump rump-root root-t1 root-t2 root-t3 vent-t3 vent-t4 vent-t5 vent-belly belly-breast breast-throat throat-bill throat-eye breast-back belly-low vent-rump back-a0 a0-a1 a1-a2 a2-a3 a3-a4 a4-a5 a5-a6 a6-a7 a7-a8 a8-a0 a2-a5 a1-a7 back-b0 b0-b1 b1-b2 b2-b3 b3-b4 b4-b0'.split(' ').map(s => s.split('-'));

export function createAscent({ body, wing: feathers, pos, nrm, idx }, box, noise, count) {
  const group = new THREE.Group(), v = (x = 0) => ({ value: x }), B = { uBeat: v(1.35), uSpan: v(0), uGo: v(0), uClock: v(0), uK: v(.0028), uYaw: v(-.12), uAt: v(new THREE.Vector3()), uReach: v(12), uHalf: v(6), uWarm: v(0), uBoost: v(1), uNoise: v(noise) };
  const tex = im => { const t = new THREE.Texture(im); t.flipY = false; t.premultiplyAlpha = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; }, tb = tex(body), tw = tex(feathers), show = (m, o) => { m.frustumCulled = false; m.renderOrder = o; group.add(m); return m; };

  // --- the living bird, in its own photographic plumage
  const S = { uSolid: v(0), uFeather: v(0) }, EDGE = `float nz = (texture2D(uNoise, vUv * 1.3).r * .7 + texture2D(uNoise, vUv * 4.7).g * .3)`;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('nrm', new THREE.BufferAttribute(nrm, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  for (const side of [-1, 1]) show(new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...B, ...S, uMap: v(tb), uSide: v(side) }, side: THREE.DoubleSide, alphaToCoverage: true,
    vertexShader: `${BONES} attribute vec3 nrm; uniform float uSide; varying vec2 vUv; varying vec3 vN; void main(){ vUv = vec2((position.x - ${box[0]}.) / ${box[2]}., 1. - (position.y - ${box[1]}.) / ${box[3]}.); vN = turn(clamp(uGo, 0., 4.2), uClock) * vec3(nrm.xy, nrm.z * uSide); gl_Position = projectionMatrix * modelViewMatrix * vec4(place(vec4(position.xy, position.z * uSide * 1.15, 0.), 0.), 1.); }`,
    fragmentShader: `uniform sampler2D uMap, uNoise; uniform float uSolid; varying vec2 vUv; varying vec3 vN; ${COL} void main(){ vec4 t = texture2D(uMap, vUv); ${EDGE} * .35 + (1. - vUv.y) * .65; nz = mix(nz, 1. - vUv.x * .45 - nz * .55, .35); float cut = uSolid * 1.25 - .10; if (t.a < .5 || nz > cut) discard; vec3 n = normalize(vN); if (n.z < 0.) n = -n; gl_FragColor = vec4(glow(t.rgb * 1.5, n) + vec3(3.4, 1.7, .5) * (1. - smoothstep(0., .10, cut - nz)) * step(uSolid, .995) * uBoost, 1.); }` })), 2);
  const wg = new THREE.PlaneGeometry(1, 1, 30, 8), W0 = [-50, SPAN, -115, 225];
  for (const side of [-1, 1]) show(new THREE.Mesh(wg, new THREE.ShaderMaterial({ uniforms: { ...B, ...S, uMap: v(tw), uSide: v(side) }, side: THREE.DoubleSide, alphaToCoverage: true,
    vertexShader: `${BONES} uniform float uSide; varying vec2 vUv; varying vec3 vN; vec3 at(vec2 u){ return place(vec4(mix(${W0[0]}.0, ${W0[1]}.0, u.x), mix(${W0[2]}.0, ${W0[3]}.0, 1. - u.y), 0., uSide), 0.); } void main(){ vUv = uv; vec3 p = at(uv); vN = cross(at(uv + vec2(.02, 0.)) - p, at(uv + vec2(0., .02)) - p); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform sampler2D uMap, uNoise; uniform float uFeather; varying vec2 vUv; varying vec3 vN; ${COL} void main(){ vec4 t = texture2D(uMap, vUv); ${EDGE} * .30 + vUv.x * .70; float cut = uFeather * 1.25 - .10; if (t.a < .45 || nz > cut) discard; vec3 n = normalize(vN); if (n.z < 0.) n = -n; vec3 thin = t.rgb * vec3(1.9, 1.15, .55) * smoothstep(.15, .9, vUv.x) * (.35 + 1.1 * uWarm); gl_FragColor = vec4(glow(t.rgb * 1.45, normalize(n + vec3(0., 0., .6))) + thin * uBoost + vec3(3.4, 1.7, .5) * (1. - smoothstep(0., .09, cut - nz)) * step(uFeather, .995) * uBoost, 1.); }` })), 2);

  // --- the same bird in dust, each grain carrying the colour of the place it belongs to
  const N = count, P = new THREE.BufferGeometry(), at = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(N * k), k); P.setAttribute(n, a); return a; }, from = at('position', 3), home = at('aHome', 4), tint = at('aCol', 3), R = at('aRnd', 4); R.array.forEach((_, i) => { R.array[i] = rnd(); });
  const read = im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, o = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 140) o.push(i); return { d, o, w: c.width, h: c.height }; };
  const bd = read(body), wd = read(feathers), lin = u => (u / 255) ** 2.2;
  for (let i = 0; i < N; i++) { const w = i % 5 > 2, src = w ? wd : bd, q = src.o[rnd() * src.o.length | 0], n = q / 4, x = (n % src.w + rnd()) / src.w, y = 1 - ((n / src.w | 0) + rnd()) / src.h;                    // the bitmaps are stored upside down
    if (w) home.array.set([W0[0] + x * (W0[1] - W0[0]), W0[2] + y * (W0[3] - W0[2]), 0, i % 2 ? 1 : -1], i * 4); else { const e = 1 - Math.abs(x - .5); home.array.set([box[0] + x * box[2], box[1] + y * box[3], (rnd() - .5) * 150 * e, 0], i * 4); }
    tint.array.set([0, 1, 2].map(k => lin(src.d[q + k])), i * 3); from.array.set([(rnd() - .5) * 15, 1.5 + rnd() * 7, -1 - rnd() * 7], i * 3); }
  const D = { uGather: v(0), uGrow: v(0), uTone: v(0), uShow: v(0), uScale: v(1), uFlip: v(1) };
  const dust = show(new THREE.Points(P, new THREE.ShaderMaterial({ uniforms: { ...B, ...D }, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: `${BONES} attribute vec4 aHome, aRnd; attribute vec3 aCol; uniform float uGather, uGrow, uTone, uShow, uScale, uFlip, uWarm; varying vec4 vC;
      void main(){
        float w = abs(aHome.w), go = mix(uGather, uGrow, w), late = aRnd.x * .30 + .28 * (w > .5 ? aHome.x / ${SPAN}. : (aHome.y - 300.) / 944.), u = clamp(go * 1.6 - late, 0., 1.), e = u * u * (3. - 2. * u), arc = sin(3.14159 * e);
        float far = join(uGo), lag = aRnd.y * aRnd.y * mix(.40, .62, far) * smoothstep(0., .15, uGo); vec3 to = place(aHome, lag); to.y -= lag * lag * 5. * aRnd.w * (1. - .8 * far); to += (aRnd.xzw - .5) * lag * mix(2.2, .75, far);
        vec3 p = mix(position, to, e); float a = 5.5 * (1. - e) * e; vec3 o = p - uAt; p = uAt + vec3(o.x * cos(a) - o.z * sin(a), o.y, o.x * sin(a) + o.z * cos(a));                                  // spiralling in, like a small galaxy
        p += vec3(sin(p.y * 2. + uClock * .7), cos(p.x * 1.7 + uClock * .5), 0.) * .22 * arc + vec3(sin(uClock * 2.1 + aRnd.y * 40.), cos(uClock * 1.7 + aRnd.z * 40.), 0.) * .007;
        vec4 m = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m; float tw = pow(.5 + .5 * sin(uClock * (2. + 5. * aRnd.w) + aRnd.y * 40.), 8.);
        gl_PointSize = clamp(mix(.010, .024, pow(aRnd.z, 2.5)) * (1. - .25 * far) * (1. + .8 * arc + .5 * tw) * uScale / max(.4, -m.z), 1.1, 14.);
        float when = smoothstep(0., .35, uTone * 1.35 - aRnd.x * .3 - (w > .5 ? .25 : 1. - (aHome.x - 750.) / 864. * .8)); vec3 gold = mix(vec3(1., .50, .12), vec3(1., .80, .42), aRnd.y); vec3 col = mix(gold * (.8 + 1.2 * aRnd.x), aCol * 3.6 + gold * .16, when * (1. - smoothstep(.02, .3, lag)) * (1. - far)); 
        vC = vec4(col * (1. + 4. * tw), uShow * step(.004, u) * step(0., p.y) * (.55 + .45 * aRnd.w) * mix(1., smoothstep(.02, .10, lag) * (1. - smoothstep(.14, .60, lag)) * step(aRnd.w, .55) * 1.8, far) * smoothstep(.35, 1.4, -m.z));
      }`,
    fragmentShader: 'varying vec4 vC; uniform float uBoost; void main(){ float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; gl_FragColor = vec4(vC.rgb * uBoost, vC.a * (1. - smoothstep(.45, 1., r))); }' })), 3);

  // --- lines and stars of the constellation
  const E = { uDraw: v(0), uLine: v(0), uScale: D.uScale, uAspect: v(1.6) }, n = LINES.length, qa = [], qb = [], qt = [], qc = [], ix = [];
  LINES.forEach(([a, b], i) => { for (const [e, s] of [[0, -1], [0, 1], [1, 1], [1, -1]]) { qa.push(...STAR[a]); qb.push(...STAR[b]); qt.push(i / n, (i + 1) / n); qc.push(e, s, 0); } const o = i * 4; ix.push(o, o + 1, o + 2, o, o + 2, o + 3); });
  const lg = new THREE.BufferGeometry(), put = (g, n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k)); put(lg, 'position', qc, 3); put(lg, 'aA', qa, 4); put(lg, 'aB', qb, 4); put(lg, 'aT', qt, 2); lg.setIndex(ix);
  show(new THREE.Mesh(lg, new THREE.ShaderMaterial({ uniforms: { ...B, ...E }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide,
    vertexShader: `${BONES} attribute vec4 aA, aB; attribute vec2 aT; uniform float uDraw, uAspect; varying float vS, vA, vE; void main(){ float k = clamp((uDraw - aT.x) / (aT.y - aT.x), 0., 1.); mat4 M = projectionMatrix * modelViewMatrix; vec4 a = M * vec4(place(aA, 0.), 1.), b = M * vec4(place(aB, 0.), 1.); vec2 A = a.xy / a.w, C = b.xy / b.w, d = normalize((C - A) * vec2(uAspect, 1.) + 1e-5), nn = vec2(-d.y / uAspect, d.x); vE = position.x; vec2 p = mix(A, C, position.x * k); vS = position.y; vA = step(.001, k); gl_Position = vec4(p + nn * position.y * .0085, 0., 1.); }`,
    fragmentShader: `varying float vS, vA, vE; uniform float uLine, uBoost; void main(){ float r = abs(vS); float l = exp(-r * r * 60.) * 1.25 + exp(-r * 5.) * .20; gl_FragColor = vec4(vec3(1., .72, .34) * l * vA * uLine * uBoost * (.75 + .25 * vE), 1.); }` })), 4);
  const names = Object.keys(STAR), first = names.map(s => { const i = LINES.findIndex(l => l[0] === s), j = LINES.findIndex(l => l[1] === s); return Math.min(i < 0 ? 9e9 : i, j < 0 ? 9e9 : j + 1) / n; }), ng = new THREE.BufferGeometry(); put(ng, 'position', new Array(names.length * 3).fill(0), 3); put(ng, 'aA', names.flatMap(s => STAR[s]), 4); put(ng, 'aT', names.flatMap((s, i) => [first[i], rnd()]), 2);
  show(new THREE.Points(ng, new THREE.ShaderMaterial({ uniforms: { ...B, ...E }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `${BONES} attribute vec4 aA; attribute vec2 aT; uniform float uDraw, uLine, uScale; varying float vB; void main(){ vec4 m = modelViewMatrix * vec4(place(aA, 0.), 1.); gl_Position = projectionMatrix * m; float hit = clamp((uDraw - aT.x + .012) * 26., 0., 1.), pop = hit * (1. - clamp((uDraw - aT.x) * 7., 0., 1.)); vB = uLine * hit * (.75 + .25 * sin(uClock * (2. + 3. * aT.y) + aT.y * 30.)) + pop * 1.4 * step(.001, uLine); gl_PointSize = (.20 + .16 * aT.y + .34 * pop) * uScale / -m.z; }`,
    fragmentShader: `varying float vB; uniform float uBoost; void main(){ vec2 d = abs(gl_PointCoord - .5) * 2.; float s = exp(-d.x * 26.) * exp(-d.y * 5.) + exp(-d.y * 26.) * exp(-d.x * 5.) + exp(-dot(d, d) * 46.) * 1.6 + exp(-dot(d, d) * 9.) * .16; s *= smoothstep(1., .55, max(d.x, d.y)); gl_FragColor = vec4(vec3(1., .84, .56) * s * vB * 1.6 * uBoost, 1.); }` })), 5);

  // --- the spark itself, with the tail it draws behind it
  const K = { uPos: v(new THREE.Vector3()), uTail: v(new THREE.Vector3()), uPower: v(0), uAspect: E.uAspect, uClock: B.uClock, uBoost: B.uBoost, uNoise: B.uNoise }, sq = new THREE.PlaneGeometry(2, 2);
  show(new THREE.Mesh(sq, new THREE.ShaderMaterial({ uniforms: K, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide, vertexShader: `uniform vec3 uPos; varying vec2 vQ; void main(){ vQ = position.xy; vec4 m = modelViewMatrix * vec4(uPos, 1.); m.xy += position.xy * 1.05; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `varying vec2 vQ; uniform float uPower, uClock, uBoost; uniform sampler2D uNoise; void main(){ float r = length(vQ), an = atan(vQ.y, vQ.x); float ray = texture2D(uNoise, vec2(an * .32 + uClock * .02, uClock * .05)).r; vec2 d = abs(vQ); float s = exp(-r * r * 420.) * 6. + exp(-r * 11.) * (.55 + .7 * ray) + exp(-r * 3.4) * .085 + (exp(-d.x * 60.) * exp(-d.y * 5.5) + exp(-d.y * 60.) * exp(-d.x * 5.5)) * .8; s *= smoothstep(1., .6, r) * (.86 + .14 * sin(uClock * 5.3)); gl_FragColor = vec4(mix(vec3(1., .60, .20), vec3(1., .90, .70), exp(-r * 14.)) * s * uPower * uBoost, 1.); }` })), 6);
  show(new THREE.Mesh(sq, new THREE.ShaderMaterial({ uniforms: K, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide, vertexShader: `uniform vec3 uPos, uTail; uniform float uAspect; varying vec2 vQ; void main(){ mat4 M = projectionMatrix * modelViewMatrix; vec4 a = M * vec4(uPos, 1.), b = M * vec4(uTail, 1.); vec2 A = a.xy / a.w, C = b.xy / b.w, e = (C - A) * vec2(uAspect, 1.), d = e / max(length(e), 1e-4); vQ = vec2(position.x * .5 + .5, position.y); gl_Position = vec4(mix(A, C, vQ.x) + vec2(-d.y / uAspect, d.x) * position.y * .012 * step(.004, length(e)), 0., 1.); }`,
    fragmentShader: `varying vec2 vQ; uniform float uPower, uBoost; void main(){ float r = abs(vQ.y); gl_FragColor = vec4(vec3(1., .72, .36) * exp(-r * r * (6. + 40. * vQ.x)) * pow(1. - vQ.x, 2.) * uPower * uBoost * .9, 1.); }` })), 6);

  // --- the flock: the same photographs, many times over
  const M = Math.round(count / 50), fg = new THREE.InstancedBufferGeometry(), Q = [], T = [], I = [], sheet = (nx, f) => { const o = Q.length / 4; for (let i = 0; i <= nx; i++) for (const v of [0, 1]) { const { q, t } = f(i / nx, v); Q.push(...q); T.push(...t); } for (let i = 0; i < nx; i++) { const a = o + i * 2; I.push(a, a + 2, a + 3, a, a + 3, a + 1); } };
  sheet(1, (u, w) => ({ q: [box[0] + u * box[2], box[1] + w * box[3], 0, 0], t: [u, 1 - w, 0] })); for (const side of [-1, 1]) sheet(5, (u, w) => ({ q: [W0[0] + u * (W0[1] - W0[0]), W0[2] + w * (W0[3] - W0[2]), 0, side], t: [u, 1 - w, 1] }));
  put(fg, 'position', T, 3); put(fg, 'aQ', Q, 4); fg.setIndex(I); fg.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(M * 4).map(rnd), 4)); fg.setAttribute('aJ', new THREE.InstancedBufferAttribute(new Float32Array(M * 4).map(rnd), 4)); fg.instanceCount = M;
  const F = { uFlock: v(0), uBody: v(tb), uWing: v(tw) };
  const flock_ = show(new THREE.Mesh(fg, new THREE.ShaderMaterial({ uniforms: { ...B, ...F }, side: THREE.DoubleSide, alphaToCoverage: true,
    vertexShader: `${BONES} uniform float uFlock; attribute vec4 aQ, aI, aJ; varying vec3 vT; varying float vK, vZ, vUp;
      void main(){ float u = max(0., uFlock * 1.30 - aJ.x * .42), t = uClock; vec3 p = trail(aI, aJ, u, t), f = trail(aI, aJ, u + .035, t + .12) - p; f = normalize(f + vec3(1e-4, 0., 0.));
        float side = f.x < 0. ? -1. : 1., climb = atan(f.y, abs(f.x) + abs(f.z) * .7 + .15) * .55 - .62 + .10 * sin(t * 1.3 + aI.x * 40.), turnY = clamp(-f.z * 1.1, -.9, .9), k = (.00036 + .00030 * aJ.w * aJ.w) * smoothstep(0., .10, u) * (uHalf < 3. ? .72 : 1.);
        vec3 l = limbAt(aQ, t * (13. + 7. * aJ.z) + aI.x * 50., 1.); float c = cos(climb), s = sin(climb); l = vec3(l.x * c - l.y * s, l.x * s + l.y * c, l.z); float cy = cos(turnY), sy = sin(turnY); l = vec3(l.x * cy + l.z * sy, l.y, -l.x * sy + l.z * cy); l.x *= side;
        vec3 w = p + l * k; vec4 m = modelViewMatrix * vec4(w, 1.); vT = position; vK = aJ.w; vZ = -m.z; vUp = clamp(l.y / 700. * .5 + .5, 0., 1.); gl_Position = projectionMatrix * m; if (u <= 0. || w.y < .01) gl_Position = vec4(2., 2., 2., 1.); }`,
    fragmentShader: `varying vec3 vT; varying float vK, vZ, vUp; uniform sampler2D uBody, uWing; uniform float uBoost; void main(){ vec4 a = vT.z > .5 ? texture2D(uWing, vT.xy) : texture2D(uBody, vT.xy); if (a.a < .38) discard; vec3 c = a.rgb * mix(vec3(1.05, .78, .58), vec3(2.9, 2.0, 1.25), vUp) * 1.15; if (vT.z > .5) c = a.rgb * vec3(1.9, 1.28, .74) + vec3(.13, .07, .025); else c += vec3(.55, .26, .06) * smoothstep(.55, 1., vUp) * .35; c = mix(c, vec3(1., .56, .24) * .55, smoothstep(17., 40., vZ) * .6); gl_FragColor = vec4(c * uBoost, 1.); }` })), 2);

  const limb = q => { if (!q[3]) return [q[0] - CENTER[0], CENTER[1] - q[1], q[2]]; const k = Math.min(1, q[0] / SPAN), ph = B.uBeat.value - k * k * .75, th = .62 + .70 * Math.sin(ph), up = [-.4025, .9154, 0], d = [Math.cos(th) * up[0], Math.cos(th) * up[1], Math.sin(th) * q[3]], b = [-.86, -.30, 0], dt = b[0] * d[0] + b[1] * d[1], t = b.map((x, i) => x - d[i] * dt), l = Math.hypot(...t), sp = .06 + .94 * B.uSpan.value; return [0, 1, 2].map(i => d[i] * q[0] * sp + t[i] / l * q[1] + [HINGE[0] - CENTER[0], CENTER[1] - HINGE[1], HINGE[2] * q[3] * .8][i]); };
  const put3 = (o, q) => { const [x, y, z] = limb(q), a = Math.cos(B.uYaw.value), b = Math.sin(B.uYaw.value), k = B.uK.value, A = B.uAt.value, t = B.uClock.value; return o.set((x * a + z * b) * k + A.x + .05 * Math.sin(t * .53), y * k + A.y + .07 * Math.sin(t * .9), (z * a - x * b) * k + A.z); };
  const s0 = new THREE.Vector3(), s1 = new THREE.Vector3(); let beat = 1.35;
  group.visible = false;
  return {
    group, flip: D.uFlip,
    /** Where the bird hovers, how large it is, how far the camera is, and half the width of the view, all in world units. */
    place(at, k, reach, half) { B.uAt.value.copy(at); B.uK.value = k; B.uReach.value = reach; B.uHalf.value = half; },
    get at() { return B.uAt.value; },
    /** p counts the six steps: 0 discovery … 5 growth. Negative: not begun. */
    update(time, dt, p, { boost, scale, aspect, sheen, flock }) {
      const on = p > -.05 && p < 90; group.visible = on; if (!on) return; const A = B.uAt.value; B.uClock.value = time; B.uBoost.value = boost; D.uScale.value = scale; E.uAspect.value = aspect; B.uYaw.value = -.40 + .09 * Math.sin(time * .27) + sheen * .18;
      const go = B.uGo.value = Math.max(0, (p - 4.10) / .80); const alive = ss(3.35, 3.75, p), rush = ss(3.98, 4.14, p) + 1.6 * ss(0, .3, go); beat += dt * (alive * (4.6 + 8 * rush)); B.uBeat.value = alive > 0 ? 1.35 * (1 - alive) + beat * alive : (beat = 1.35);
      Object.assign(this.wings, { power: alive, beat, far: ss(.3, 1.4, go) }); B.uSpan.value = p < 3 ? 1 : 1; D.uGather.value = ss(2.03, 2.80, p); D.uGrow.value = ss(3.02, 3.50, p); D.uTone.value = ss(2.50, 2.98, p); S.uSolid.value = ss(3.10, 3.60, p); S.uFeather.value = ss(3.30, 3.78, p); B.uWarm.value = ss(4.3, 5.4, p);
      D.uShow.value = ss(2.03, 2.10, p) * (1 - .80 * ss(3.45, 3.80, p) + .60 * ss(.0, .12, go)); E.uDraw.value = Math.max(0, (p - 1.06) / .76); E.uLine.value = ss(1.03, 1.10, p) * (1 - .80 * ss(2.35, 2.90, p)) * (1 - ss(3.2, 3.6, p));
      // the spark: a falling star, a held breath, a pen
      const fall = Math.min(1, Math.max(0, p / .46)), f = 1 - (1 - fall) ** 2, hover = [0, .1 + .05 * Math.sin(time * 1.6)]; const arcPos = (o, u) => o.set(A.x - 5.2 * (1 - u) ** 1.3 * (B.uHalf.value / 6), A.y - .15 + 3.3 * (1 - u) ** 1.6, -.4 * (1 - u));
      if (p < 1.06) { arcPos(s0, f); arcPos(s1, Math.max(0, f - .30 * (1 - f) - .02 * (f < 1))); s0.y += hover[1] * f; if (p > .96) { put3(s1, STAR.tip); s0.lerp(s1, ss(.90, 1.06, p)); s1.copy(s0); } if (f > .97) s1.copy(s0); }
      else { const u = Math.min(LINES.length - 1e-3, E.uDraw.value * LINES.length), l = LINES[u | 0]; put3(s0, STAR[l[0]]); put3(s1, STAR[l[1]]); s0.lerp(s1, u % 1); const e = Math.max(0, u - .9), m = LINES[e | 0]; put3(K.uTail.value, STAR[m[0]]); put3(s1, STAR[m[1]]); s1.lerpVectors(K.uTail.value, s1, e % 1); if (E.uDraw.value >= 1) { put3(s1, STAR.breast); s0.lerp(s1, ss(1.82, 2.0, p)); s1.copy(s0); } }
      K.uPos.value.copy(s0); K.uTail.value.copy(s1); K.uPower.value = ss(0, .05, p) * (1 - ss(2.04, 2.34, p)) * (p < 1.06 ? .75 + .5 * ss(.3, .5, p) : .8);
      F.uFlock.value = flock; flock_.visible = flock > 0;
    },
    /** For the ear: how loud the great wings are, the angle of the beat, and how far the bird has joined the others. */
    wings: { power: 0, beat: 0, far: 0 }, get spark() { return K.uPos.value; }, get power() { return K.uPower.value; },
  };
}
