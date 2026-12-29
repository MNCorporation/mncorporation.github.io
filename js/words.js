// Words made of gold. The emblem comes apart into gold dust, the dust gathers into a word standing on the lake,
// lets go, and gathers into the next. Letters are drawn from content.js at run time, chiselled from a distance field.
import * as THREE from 'three';

const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const FACE = { caps: '600 $px Cinzel, "Times New Roman", serif', script: '400 $px "Luxurious Script", "Snell Roundhand", cursive' }, FLOAT = .085;                       // letters hover just above the water

/** Exact distance to the nearest zero, one line at a time (Felzenszwalb). */
function edt(f, w, h) {
  const n = Math.max(w, h), d = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1), g = new Float32Array(n);
  const line = (at, step, len) => { let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 0; q < len; q++) g[q] = f[at + q * step];
    for (let q = 1; q < len; q++) { let s; do { const r = v[k]; s = (g[q] + q * q - g[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = (q - r) * (q - r) + g[r]; } for (let q = 0; q < len; q++) f[at + q * step] = d[q]; };
  for (let x = 0; x < w; x++) line(x, w, h); for (let y = 0; y < h; y++) line(y * w, 1, w); for (let i = 0; i < w * h; i++) f[i] = Math.sqrt(f[i]);
}
function soften(a, w, h, r) { const t = new Float32Array(a.length), k = 1 / (2 * r + 1); for (const [s, o, n, m] of [[1, w, w, h], [w, 1, h, w]]) { for (let j = 0; j < m; j++) { const b = j * o; let c = 0; for (let i = -r; i <= r; i++) c += a[b + Math.min(n - 1, Math.max(0, i)) * s]; for (let i = 0; i < n; i++) { t[b + i * s] = c * k; c += a[b + Math.min(n - 1, i + r + 1) * s] - a[b + Math.max(0, i - r) * s]; } } a.set(t); } }

/**
 * Draw a line of type and return its chisel texture (rg slope, b order, a shape) with everything needed to place it.
 * order: 'write' runs along the line like a pen, 'letters' steps from letter to letter.
 */
function engrave({ text, face = 'caps', order = '' }) {
  const script = face === 'script', rows = (script ? text : text.toUpperCase()).split('\n'), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
  const fit = px => { x.font = FACE[face].replace('$', px); try { x.letterSpacing = (script ? 0 : px * .045) + 'px'; } catch { /* older browsers: normal spacing */ } return rows.map(t => x.measureText(t)); }, wide = m => Math.max(...m.map(q => q.width));
  let px = script ? 420 : 270, m = fit(px); if (wide(m) > 1880) { px = Math.floor(px * 1880 / wide(m)); m = fit(px); }
  const pad = 30, step = Math.round(px * (script ? .86 : 1.06)), up = Math.ceil(m[0].actualBoundingBoxAscent), low = Math.max(0, Math.ceil(m.at(-1).actualBoundingBoxDescent)), ink = Math.ceil(wide(m)), w = ink + pad * 2, h = up + low + step * (rows.length - 1) + pad * 2, base = pad + up + step * (rows.length - 1); c.width = w; c.height = h; fit(px); x.fillStyle = '#fff';
  const at = rows.map((t, k) => ({ x: Math.round((w - m[k].width) / 2), y: pad + up + step * k, w: m[k].width })); rows.forEach((t, k) => x.fillText(t, at[k].x, at[k].y));
  const src = x.getImageData(0, 0, w, h).data, f = new Float32Array(w * h), out = new Uint8Array(w * h * 4), solid = []; for (let i = 0; i < w * h; i++) { const a = src[i * 4 + 3]; f[i] = a > 127 ? 1e9 : 0; if (a > 150) solid.push(i); }
  const letters = []; rows.forEach((t, k) => { for (let i = 0; i < t.length; i++) if (t[i] !== ' ') { const a = x.measureText(t.slice(0, i)).width, b = x.measureText(t.slice(0, i + 1)).width; letters.push({ a: at[k].x + a - 4, b: at[k].x + b - 2, k }); } });
  const row = j => { let k = 0; while (k < rows.length - 1 && j > at[k].y + low * .55) k++; return k; }, rank = new Uint8Array(w * rows.length); for (let k = 0; k < rows.length; k++) for (let i = 0; i < w; i++) { let o = 0; if (order === 'write') o = (k + Math.min(1, Math.max(0, (i - at[k].x) / at[k].w))) / rows.length; else if (order === 'letters') { let n = letters.findIndex(q => q.k === k && i < q.b); if (n < 0) n = letters.length - 1; o = n / letters.length; } rank[k * w + i] = o * 250; }
  edt(f, w, h); soften(f, w, h, 2); soften(f, w, h, 1);
  for (let j = 0; j < h; j++) { const k = row(j) * w; for (let i = 0; i < w; i++) { const p = j * w + i, q = ((h - 1 - j) * w + i) * 4, gx = f[j * w + Math.min(w - 1, i + 1)] - f[j * w + Math.max(0, i - 1)], gy = f[Math.max(0, j - 1) * w + i] - f[Math.min(h - 1, j + 1) * w + i]; out[q] = 128 - gx * 62; out[q + 1] = 128 - gy * 62; out[q + 2] = rank[k + i]; out[q + 3] = src[p * 4 + 3]; } }
  // the pen's way along the writing: the middle of the ink, column by column
  const pen = order === 'write' ? rows.map((t, k) => { const n = 72, y = new Float32Array(n), y0 = Math.max(0, at[k].y - Math.round(px * .62)), y1 = Math.min(h, at[k].y + Math.round(px * .26)); let v = at[k].y - px * .2; for (let q = 0; q < n; q++) { const i = Math.round(at[k].x + (q + .5) / n * at[k].w); let a = 0, b = 0; for (let j = y0; j < y1; j += 2) if (src[(j * w + i) * 4 + 3] > 90) { a += j; b++; } if (b) v = a / b; y[q] = v; } return { x: at[k].x, w: at[k].w, y: Array.from(y, (_, q) => (y[Math.max(0, q - 1)] + y[q] * 2 + y[Math.min(n - 1, q + 1)]) / 4) }; }) : null;
  const t = new THREE.DataTexture(out, w, h); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  return { text, order, tex: t, w, h, solid, base, cap: base - pad, low: script ? low : 0, ink, letters, pen, rank, row };
}

export function createWords(em, noise, count) {
  const N = count, group = new THREE.Group(), rnd = Math.random, U = { uNoise: { value: noise }, uClock: { value: 0 }, uSheen: { value: 0 }, uBoost: { value: 1 }, uFlip: { value: 1 } };
  const blank = new THREE.DataTexture(new Uint8Array([128, 128, 0, 0]), 1, 1); blank.needsUpdate = true;

  // --- solid gold letters
  const plate = () => { const own = { uMap: { value: blank }, uFill: { value: 0 }, uSweep: { value: 0 }, uLit: { value: 2 } }, m = new THREE.MeshStandardMaterial({ color: new THREE.Color(1, .63, .21), metalness: 1, roughness: .17, transparent: true, depthWrite: false });
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, own);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW; varying vec3 vObj;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = uv; vObj = (modelMatrix * vec4(transformed, 1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vW; varying vec3 vObj; uniform sampler2D uMap, uNoise; uniform float uFill, uSweep, uLit, uClock, uSheen, uBoost, uFlip; float hot, lamp;')
        .replace('#include <map_fragment>', `vec4 g = texture2D(uMap, vW); float nz = texture2D(uNoise, vObj.xy * vec2(.23, .23 * uFlip)).r * .72 + texture2D(uNoise, vObj.xy * 1.1).g * .28; float cut = uFill * 1.16 - .08; nz = mix(nz, g.b * 1.02, uSweep); float nib = mix(.05, .008, uSweep);
          lamp = smoothstep(g.b * 1.02, g.b * 1.02 + .030, uLit) * mix(1., .86 + .14 * sin(uClock * 47. + g.b * 60.), step(uLit, g.b * 1.02 + .09));
          float in1 = smoothstep(nz - nib, nz + nib, cut); hot = in1 * (1. - smoothstep(nz + .02, nz + mix(.20, .13, uSweep), cut)); diffuseColor.a = g.a * in1; if (diffuseColor.a < .004) discard;`)
        .replace('#include <normal_fragment_maps>', `vec2 sl = (g.rg - .502) * 2.; normal = normalize(vec3(sl.x * 1.15 + .10 * sin(vObj.x * 1.1 + uSheen * 1.4), (sl.y * 1.15 + .10 * sin(vObj.x * .7 - vObj.y * 2.2 + uSheen)) * uFlip, .80));`)
        .replace('#include <dithering_fragment>', `vec3 fn = vec3(normal.x, normal.y * uFlip, normal.z); float key = dot(fn, normalize(vec3(-.42, .80, .46))), rim = dot(fn, normalize(vec3(.86, .16, .42)));      // a sunrise from the right, open sky from above
          vec3 leaf = mix(vec3(.10, .036, .006), vec3(.92, .44, .085), smoothstep(-.35, .62, key)); leaf = mix(leaf, vec3(1.75, 1.22, .50), smoothstep(.62, .98, key)); leaf += vec3(1.0, .46, .12) * pow(max(rim, 0.), 5.) * .75;
          leaf += vec3(2.2, 1.6, .8) * pow(max(0., 1. - abs(vObj.x * .30 + vObj.y * .24 - 2.6 * sin(uSheen * .8))), 14.) * .8;                                             // one slow gleam across the word
          gl_FragColor.rgb = (gl_FragColor.rgb * .55 + leaf) * uBoost * mix(.055, 1., lamp) + vec3(3.2, 1.7, .55) * hot * uBoost;`); };
    m.customProgramCacheKey = () => 'gold-word'; const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m); mesh.frustumCulled = false; mesh.renderOrder = 2; mesh.visible = false; group.add(mesh); return { mesh, own, word: null }; };
  const pair = [plate(), plate()];

  // --- gallery lamps: one soft cone of light for every letter
  const LAMPS = 24, bg = new THREE.InstancedBufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); bg.setIndex([0, 1, 2, 0, 2, 3]); const aL = new THREE.InstancedBufferAttribute(new Float32Array(LAMPS * 4), 4); bg.setAttribute('aL', aL); bg.instanceCount = 0;
  const BU = { uLit: { value: 0 }, uTop: { value: 4 }, uHold: { value: 1 }, ...U }, beams = new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: BU, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `attribute vec4 aL; uniform float uTop, uLit, uClock; varying vec2 vQ; varying float vOn; void main(){ vQ = position.xy; float o = aL.z; vOn = smoothstep(o, o + .03, uLit) * mix(1., .80 + .20 * sin(uClock * 47. + o * 60.), step(uLit, o + .09)); float y = mix(aL.w - .02, uTop, position.y), w = mix(aL.y * 1.25, .05, position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(aL.x + position.x * w + (uTop * .0) , y, -.06, 1.); }`,
    fragmentShader: `varying vec2 vQ; varying float vOn; uniform float uHold, uClock; uniform sampler2D uNoise; void main(){ float r = abs(vQ.x), haze = .62 + .55 * texture2D(uNoise, vec2(vQ.x * .13 + uClock * .012, vQ.y * .7 - uClock * .02)).r; float y = clamp(vQ.y, 0., 1.), a = (exp(-r * r * 4.2) - .015) * (.16 + .84 * pow(y, 1.7)) * smoothstep(0., .05, y) * haze * vOn * uHold; gl_FragColor = vec4(mix(vec3(1., .60, .20), vec3(1., .80, .50), y) * max(a, 0.) * 1.15, 0.); }` })); beams.frustumCulled = false; beams.renderOrder = 1; group.add(beams);

  // --- glints: small four-pointed stars that catch on the finished letters
  const G = 46, gg = new THREE.BufferGeometry(), gP = new THREE.BufferAttribute(new Float32Array(G * 3), 3), gR = new THREE.BufferAttribute(new Float32Array(G * 3).map(rnd), 3); gg.setAttribute('position', gP); gg.setAttribute('aRnd', gR);
  const GU = { uShow: { value: 0 }, uScale: { value: 1 }, ...U }, glints = new THREE.Points(gg, new THREE.ShaderMaterial({ uniforms: GU, transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: `attribute vec3 aRnd; uniform float uShow, uScale, uClock; varying float vB; void main(){ float t = fract(uClock * (.10 + .16 * aRnd.x) + aRnd.y); vB = pow(sin(3.14159 * clamp(t * 3.2, 0., 1.)), 2.) * uShow; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = (.10 + .30 * aRnd.z * aRnd.z) * (.4 + .6 * vB) * uScale / -m.z; }`,
    fragmentShader: `varying float vB; uniform float uBoost; void main(){ vec2 d = abs(gl_PointCoord - .5) * 2.; float s = exp(-d.x * 22.) * exp(-d.y * 4.) + exp(-d.y * 22.) * exp(-d.x * 4.) + exp(-dot(d, d) * 40.) * .9; s *= smoothstep(1., .5, max(d.x, d.y)); gl_FragColor = vec4(vec3(1., .82, .50) * s * vB * 2.4 * uBoost, 0.); }` })); glints.frustumCulled = false; glints.renderOrder = 4; group.add(glints);

  // --- the dust
  const geo = new THREE.BufferGeometry(), at = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(N * k), k); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, a); return a; };
  const A = at('position', 3), B = at('aTo', 3), C = at('aTint', 3), R = at('aRnd', 4); for (let i = 0; i < N * 4; i++) R.array[i] = rnd();
  const D = { uMove: { value: 0 }, uShow: { value: 0 }, uScale: { value: 1 }, uWrite: { value: 0 }, uPen: { value: new THREE.Vector3() }, uShift: { value: 0 }, ...U };
  const dust = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: D, transparent: true, depthWrite: false, depthTest: false,
    vertexShader: `attribute vec3 aTo, aTint; attribute vec4 aRnd; uniform float uMove, uShow, uScale, uClock, uFlip, uWrite, uShift; uniform vec3 uPen; varying vec4 vC;
      void main(){
        float late = aRnd.x * .30 + .22 * (.5 + .5 * sin(position.x * .9 + 1.)), u = clamp((uMove * 1.52 - late) , 0., 1.), e = u * u * (3. - 2. * u), arc = sin(3.14159 * e);
        vec3 goal = aTo + vec3(0., uShift, 0.), p = mix(position, goal, e); float fade = 1.; float t = uClock * .5 + aRnd.y * 6.283;
        vec3 q = p * .75 + vec3(0., 0., uClock * .10);                                                  // one shared wind, so the dust moves like a flock
        vec3 wind = vec3(sin(q.y * 1.9 + uClock * .55) + .6 * sin(q.x * 1.3 - q.y * 2.3 + 1.7), .75 + sin(q.x * 1.25 + uClock * .4) * .8 + .4 * sin(q.x * 2.9 + 2.), cos(q.x * 1.1 + q.y * 1.4 + uClock * .3));
        p += arc * (wind * vec3(.85, .62, 1.5) * (.55 + .75 * aRnd.z) + (aRnd.wyz - .5) * vec3(.9, .55, 1.6));
        p += vec3(sin(t * 2.1), cos(t * 1.7), 0.) * .006;
        p.y = mix(p.y, abs(p.y) + .02, arc * step(0., aTo.y));                                             // never under water on the way
        if (uWrite > .5) {                                                                              // poured from the bird's beak: a swarm around the pen, then sparks that settle into the line or fall to the lake
          float rel = uMove * 1.10 - aTint.z * 1.02 - aRnd.x * .012; vec3 whirl = vec3(cos(t * 6. + aRnd.w * 9.), sin(t * 7. + aRnd.z * 9.), sin(t * 5.)) * (.05 + .20 * aRnd.x * aRnd.x);
          if (rel < 0.) { p = uPen + whirl; fade = step(aRnd.w, .16) * smoothstep(0., .04, uMove) * (1. - smoothstep(.97, 1., uMove)); e = 0.; arc = .5; }
          else { e = clamp(rel / .14, 0., 1.); vec3 from = aTo + (aRnd.yzw - vec3(.5, .35, .5)) * vec3(.42, .46, .5); float falls = step(.80, aRnd.w), age = rel * 7.; p = mix(mix(from, aTo, 1. - (1. - e) * (1. - e)), from + vec3((aRnd.y - .5) * age * .5, .25 * age - 1.05 * age * age, 0.), falls); fade = mix(1., smoothstep(0., .06, p.y) * (1. - smoothstep(.9, 1.6, age)), falls); arc = 1. - e; }
        }
        float below = step(p.y, 0.) * step(uFlip, 0.);
        vec4 m = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * m;
        float tw = pow(.5 + .5 * sin(uClock * (2. + 5. * aRnd.w) + aRnd.y * 40.), 8.), s = mix(.0085, .021, pow(aRnd.z, 3.)) * (1. + arc * .9 * aRnd.x + tw * .5);
        gl_PointSize = max(1.1, s * uScale / -m.z); float tint = mix(aTint.x, aTint.y, e);
        vec3 col = mix(mix(vec3(1., .52, .13), vec3(1., .78, .40), aRnd.y), vec3(.95, .035, .05), tint); vC = vec4(col * (.75 + 1.1 * aRnd.x + 5. * tw + uWrite * arc * 2.4), uShow * fade * (1. - below) * (.62 + .38 * aRnd.w));
      }`,
    fragmentShader: 'varying vec4 vC; uniform float uBoost; void main(){ float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard; gl_FragColor = vec4(vC.rgb * uBoost, vC.a * (1. - smoothstep(.45, 1., r))); }' }));
  dust.frustumCulled = false; dust.renderOrder = 3; group.add(dust); group.visible = false;

  // --- the stations of the journey. Dust travels from one to the next; `how` says in which way a station is reached.
  let st = [{ kind: 'emblem' }], view = { w: 8, h: 1.3 }, room = { ring: { x: 0, y: 0, r: 1 }, frames: [], half: 6 }, held = -9, stamp = 0, dressed = null;
  const tail = (P, T, O) => { const o = Array.from({ length: N }, (_, i) => i), k = o.map(i => P[i * 3] + (rnd() - .5) * 1.3); o.sort((a, b) => k[a] - k[b]); const p = new Float32Array(N * 3), t = new Float32Array(N), r = new Float32Array(N); o.forEach((j, i) => { p.set(P.subarray(j * 3, j * 3 + 3), i * 3); t[i] = T[j]; r[i] = O ? O[j] : 0; }); return { p, t, o: r }; };
  const scatter = f => { const P = new Float32Array(N * 3), T = new Float32Array(N), O = new Float32Array(N); for (let i = 0; i < N; i++) { const [x, y, z, t = 0, o = 0] = f(i); P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; T[i] = t; O[i] = o; } return tail(P, T, O); };
  function fromEmblem() {
    const tri = []; let sum = 0; em.group.children.slice(0, 4).forEach((m, g) => { const p = m.geometry.attributes.position.array, n = m.geometry.attributes.normal.array, ix = m.geometry.index.array; for (let i = 0; i < ix.length; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3; if (n[a + 2] < .3) continue; const s = Math.abs((p[b] - p[a]) * (p[c + 1] - p[a + 1]) - (p[c] - p[a]) * (p[b + 1] - p[a + 1])) + 1e-7; tri.push([sum += s, p, a, b, c, g]); } });
    return scatter(() => { const r = rnd() * sum; let lo = 0, hi = tri.length - 1; while (lo < hi) { const m = lo + hi >> 1; tri[m][0] < r ? lo = m + 1 : hi = m; } const [, p, a, b, c, g] = tri[lo]; let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const q = k => p[a + k] + (p[b + k] - p[a + k]) * u + (p[c + k] - p[a + k]) * v; return [q(0), q(1) + 1.185, q(2), g === 2 ? 1 : 0]; });
  }
  const size = s => { const w = s.word, k = Math.min(view.h * (s.tall || 1) / w.cap, view.w * (s.wide || 1) / w.ink); return { k, W: w.w * k, H: w.h * k, foot: FLOAT + w.low * k + (s.rise || 0) * view.h, cap: w.cap * k, ink: w.ink * k }; };
  const SPOT = {
    emblem: fromEmblem,
    word(s) { const w = s.word, { k, foot } = size(s); return scatter(() => { const q = w.solid[rnd() * w.solid.length | 0], i = q % w.w, j = q / w.w | 0; return [(i + rnd() - w.w / 2) * k, (w.base - j - rnd()) * k + foot, (rnd() - .5) * .05, rnd() < .05 ? 1 : 0, w.rank[w.row(j) * w.w + i] / 250]; }); },
    quill(s) { const p = penAt(st[st.indexOf(s) + 1], 0); return scatter(() => { const a = rnd() * 6.283, r = .05 + .26 * rnd() ** 2; return [p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, (rnd() - .5) * .3, 0]; }); },
    ring: () => scatter(() => { const { x, y, r: R } = room.ring, a = rnd() * 6.2832, r = R * (1 + (rnd() < .7 ? (rnd() - .5) * .022 : (rnd() - .5) * .16)); return [x + Math.cos(a) * r, y + Math.sin(a) * r, 0, rnd() < .10 ? 1 : 0]; }),
    frames: () => scatter(() => { const f = room.frames; if (!f.length) return [0, -9, 0]; const sum = f.reduce((a, q) => a + q.w + q.h, 0); let u = rnd() * sum, q = f[0]; for (q of f) { if (u < q.w + q.h) break; u -= q.w + q.h; } const inner = rnd() < .28 ? .035 * q.w : 0, w = q.w / 2 - inner, h = q.h / 2 - inner, e = rnd() * 2 - 1, side = rnd() < .5 ? -1 : 1, j = (rnd() - .5) * .025; const [x, y] = rnd() < q.w / (q.w + q.h) ? [e * w, side * h + j] : [side * w + j, e * h], c = Math.cos(q.a || 0), s = Math.sin(q.a || 0); return [q.x + x * c + y * s, q.y - x * s + y * c, 0, 0]; }),
    lake: () => scatter(() => [(rnd() - .5) * room.half * 2.4, .02 + rnd() * .05, 1.5 - rnd() * 6, rnd() < .06 ? 1 : 0]),
    sky: () => scatter(() => [(rnd() - .5) * room.half * 3, 1.2 + rnd() * 7, -1 - rnd() * 8, 0]),
  };
  const spot = i => st[i].spot ||= SPOT[st[i].kind](st[i]);
  /** The nib, in world units, when `t` of the line has been written. */
  function penAt(s, t) { const w = s?.word; if (!w?.pen) return { x: 0, y: 1 }; const { k, foot } = size(s), n = w.pen.length, u = Math.min(n - 1e-4, Math.max(0, t) * n), l = w.pen[u | 0], f = u % 1, q = Math.min(l.y.length - 1.001, f * l.y.length), a = q | 0; return { x: (l.x + f * l.w - w.w / 2) * k, y: (w.base - (l.y[a] + (l.y[a + 1] - l.y[a]) * (q - a))) * k + foot }; }
  const wear = (pl, s) => { if (pl.station === s && pl.stamp === stamp) return; pl.station = s; pl.stamp = stamp; if (!s) { pl.mesh.visible = false; return; } const z = size(s), w = s.word; pl.own.uMap.value = w.tex; pl.mesh.scale.set(z.W, z.H, 1); pl.y = z.foot + (w.base - w.h / 2) * z.k; pl.z = z; };
  const word = i => st[i]?.kind === 'word' && st[i].word ? st[i] : null;

  return {
    group, uniforms: U, get ready() { return st.length > 1; }, get stations() { return st; },
    /** Engrave every line, one at a time, between frames. */
    async set(list) { const mine = this.job = {}, out = []; for (const s of list) { const q = { ...s }; if (q.kind === 'word') { q.word = engrave(q); await new Promise(r => setTimeout(r, 12)); if (this.job !== mine) return; } out.push(q); } st.forEach(s => s.word?.tex.dispose()); st = out; held = -9; stamp++; dressed = null; },
    /** Replace a word: the visitor's own name. */
    rename(i, text) { const s = word(i); if (!s || s.word.text === text) return; s.word.tex.dispose(); s.word = engrave({ ...s, text }); s.spot = null; held = -9; stamp++; dressed = null; this.swap = 1; this.renamed = i; },
    /** Room for a word, and where the ring and the picture frames will stand, in world units. */
    place(w, h, r) { view = { w, h }; room = r; st.forEach(s => { if (s.kind !== 'emblem') s.spot = null; }); held = -9; stamp++; dressed = null; },
    /** Work out every flight path while nothing is moving. */
    async prime() { const at = stamp; for (let i = 0; i < st.length; i++) { await new Promise(r => setTimeout(r, 40)); if (at !== stamp) return; spot(i); } },
    box(i) { const s = word(i); if (!s) return null; const z = size(s); return { x: z.ink / 2, y: z.cap + z.foot }; },
    pen(q) { const k = Math.floor(q), s = st[k + 1]; return s?.how === 'write' ? penAt(s, (q - k) * 1.10) : null; },
    /** q counts stations, from 0 (emblem). Returns how far the emblem has come apart. */
    update(time, dt, q, { boost, sheen, scale, shift = 0 }) {
      if (this.rehearse) { group.visible = true; bg.instanceCount = 1; group.children.forEach(c => { c.visible = true; }); return 0; }
      const last = st.length - 1, k = Math.min(last - 1, Math.floor(q)), f = q - k, to = st[k + 1], how = to?.how || 'dust', on = last > 0 && q > 0 && q < last && !(how === 'hide' && f > 0); group.visible = on; if (!on) return q > 0 ? 1 : 0;
      const dusty = how === 'dust' || how === 'write'; if (dusty && held !== k) { held = k; const a = spot(k), b = spot(k + 1); A.array.set(a.p); B.array.set(b.p); for (let i = 0; i < N; i++) { C.array[i * 3] = a.t[i]; C.array[i * 3 + 1] = b.t[i]; C.array[i * 3 + 2] = b.o[i]; } A.needsUpdate = B.needsUpdate = C.needsUpdate = true; }
      const wa = word(k), wb = word(k + 1); wear(pair[0], wa); wear(pair[1], wb); this.swap = Math.max(0, (this.swap || 0) - dt / 1.1); const fresh = i => i === this.renamed ? 1 - ss(0, 1, this.swap) : 1;
      const a = pair[0].own, b = pair[1].own; a.uFill.value = wa ? (1 - ss(.02, .22, f)) * fresh(k) : 0; a.uSweep.value = 0; a.uLit.value = 2; b.uLit.value = 2; b.uSweep.value = 0; b.uFill.value = 0; let sink = 0, lit = 0;
      if (wb && how === 'dust') b.uFill.value = ss(.76, 1, f) * fresh(k + 1); else if (wb && how === 'write') { b.uSweep.value = 1; b.uFill.value = Math.min(1, f * 1.0); } else if (wb && how === 'lamps') { b.uFill.value = f > .002 ? 1 : 0; sink = (1 - ss(0, .44, f)) * (pair[1].z.cap * 1.2 + .1); lit = b.uLit.value = ss(.44, .50, f) * .001 + Math.max(0, (f - .47) / .50) * 1.1; }
      pair.forEach((p, i) => { if (p.station) p.mesh.position.set(0, p.y - (i ? sink : 0), 0); p.mesh.visible = !!p.station && p[`own`].uFill.value > .001; });
      const lamps = wa?.how === 'lamps' ? wa : wb?.how === 'lamps' ? wb : null; beams.visible = !!lamps && (lamps === wa || lit > 0); if (beams.visible) { if (dressed !== lamps) { dressed = lamps; const z = size(lamps), w = lamps.word; w.letters.slice(0, LAMPS).forEach((l, i) => aL.array.set([((l.a + l.b) / 2 - w.w / 2) * z.k, (l.b - l.a) / 2 * z.k + .10, i / w.letters.length * 1.02, z.foot + (w.letters[0].k === l.k && w.letters.at(-1).k !== l.k ? z.cap * .52 : 0)], i * 4)); aL.needsUpdate = true; bg.instanceCount = Math.min(LAMPS, w.letters.length); BU.uTop.value = view.top || 5.4; } BU.uLit.value = lamps === wa ? 2 : lit; BU.uHold.value = lamps === wa ? 1 - ss(0, .30, f) : 1; }
      const proud = wa && f < .06 ? wa : wb && f > .94 ? wb : how === 'write' && f > .3 ? wb : null; if (proud && glints.station !== proud.word) { glints.station = proud.word; const { k: z, foot } = size(proud), w = proud.word; for (let i = 0; i < G; i++) { const s = w.solid[rnd() * w.solid.length | 0]; gP.array.set([(s % w.w - w.w / 2) * z, (w.base - (s / w.w | 0)) * z + foot, .03], i * 3); } gP.needsUpdate = true; }
      const wish = proud ? how === 'write' && proud === wb ? ss(.86, 1, f) : how === 'lamps' && proud === wb ? ss(.97, 1, f) : 1 : 0; GU.uShow.value += (wish - GU.uShow.value) * Math.min(1, dt * 3.5); GU.uScale.value = scale; glints.visible = GU.uShow.value > .01;
      const swap = this.swap * (k === this.renamed && f < .02 || k + 1 === this.renamed && f > .98 ? 1 : 0); dust.visible = dusty || how === 'lamps' && !!wa || f < .001; D.uWrite.value = how === 'write' ? 1 : 0; D.uShift.value = to?.kind === 'frames' ? shift : 0;
      if (how === 'write') { const p = penAt(to, f * 1.10); D.uPen.value.set(p.x, p.y, .1); D.uMove.value = f; D.uShow.value = f > 0 ? 1 - .955 * ss(.97, 1, f) : 0; } else { D.uMove.value = ss(.04, .94, f) * .35 + Math.min(1, Math.max(0, (f - .05) / .86)) * .65; D.uShow.value = how === 'dust' ? Math.max(to.kind === 'sky' || to.kind === 'frames' ? 0 : .045, ss(0, .10, f) * (1 - (to.kind === 'sky' ? 1 : .955) * ss(to.kind === 'sky' ? .70 : .86, 1, f)), swap) : 0; if (f < .001 && wa) D.uShow.value = Math.max(.045, swap); }
      D.uScale.value = scale; U.uClock.value = time; U.uBoost.value = boost; U.uSheen.value = sheen; return k ? 1 : ss(.0, .30, f);
    },
  };
}
