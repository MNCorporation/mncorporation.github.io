// The lake: one persistent WebGL world behind the whole page.
// Photographic plate + depth dolly, live water surface, 3D emblem with planar reflection, falling water, film finish.
import * as THREE from 'three';
import { createEmblem, logo, RING, ARROW_TIP } from './emblem.js';
import { createSpray } from './spray.js';
import { createWords } from './words.js';
import { createAscent } from './ascent.js';

const FOV = 30, TAN = Math.tan(FOV / 2 * Math.PI / 180), PLATE = 2400 / 1340, HORIZON = .580, SUN = [.7595, .4245];
const SIM = 256, SPAN = 8.4;                      // ripple field: resolution and width in world units
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const Y0 = -1.46, Y1 = 1.185;                     // emblem centre: fully submerged, fully risen

const VERT = 'out vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const quadGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const pass = (fragmentShader, uniforms, extra = {}) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: 'precision highp float; in vec2 vUv; out vec4 o;\n' + fragmentShader, uniforms, depthTest: false, depthWrite: false, ...extra });

function noiseTexture() {
  const N = 256, d = new Uint8Array(N * N * 4), G = [];
  let s = 99; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let c = 0; c < 4; c++) {
    const f = new Float32Array(N * N); let amp = 1, tot = 0;
    for (let oct = 4; oct <= 128; oct *= 2) {
      const g = Float32Array.from({ length: oct * oct }, rnd);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const u = x / N * oct, v = y / N * oct, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
        const i1 = (i + 1) % oct, j1 = (j + 1) % oct;
        f[y * N + x] += amp * ((g[j * oct + i] * (1 - a) + g[j * oct + i1] * a) * (1 - b) + (g[j1 * oct + i] * (1 - a) + g[j1 * oct + i1] * a) * b);
      }
      tot += amp; amp *= .55;
    }
    let lo = 1e9, hi = -1e9; for (const v of f) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    for (let i = 0; i < N * N; i++) d[i * 4 + c] = 255 * (f[i] - lo) / (hi - lo);
  }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

const LAKE = `
uniform sampler2D uPlate, uDepth, uNoise, uRip, uRefl, uRocks, uNightPlate, uMoonTex; uniform float uNite; uniform vec3 uMoon;
uniform float uA, uS, uHs, uCx, uTime, uDolly, uGlow, uH, uCalm, uRockA, uHush; uniform float uStars, uDark; uniform vec2 uShift, uRes; uniform vec3 uCam, uSunDir; uniform vec4 uContact;
const float HZ = ${HORIZON.toFixed(4)}, PA = ${PLATE.toFixed(4)}, TAN = ${TAN.toFixed(6)};
vec2 toPlate(vec2 s){ return vec2((s.x - .5) * uA / (uS * PA) + uCx, HZ + (s.y - uHs) / uS); }     // s.y and result measured from the top
vec4 depthAt(vec2 p){ return texture(uDepth, vec2(p.x, 1. - p.y)); }
vec3 plate(vec2 p, float b){ vec2 q = vec2(p.x, 1. - p.y); if (uNite <= 0.) return texture(uPlate, q, b).rgb; if (uNite >= 1.) return texture(uNightPlate, q, b).rgb; return mix(texture(uPlate, q, b).rgb, texture(uNightPlate, q, b).rgb, uNite); }
// the moon hangs in the photograph's own sky: disc, halo, and the clouds it lights
vec3 moon(vec2 p, vec3 c, float soft){ vec2 d = (p - uMoon.xy) * vec2(PA, 1.) / uMoon.z; float r = length(d), cl = smoothstep(.030, .120, dot(c, vec3(.33))); vec4 m = r < 1.05 ? textureLod(uMoonTex, vec2(d.x, -d.y) * .5 + .5, soft) : vec4(0.);
  return m.rgb * m.a * vec3(1., 1.02, 1.08) * 1.7 * (1. - .75 * cl) + vec3(.40, .52, .80) * (exp(-r * 1.05) * .55 + exp(-r * .34) * .16 + exp(-r * .10) * .055) * (.55 + 1.5 * cl); }
/** Fireflies over the shore, each one drifting and breathing at its own pace. Below the shoreline they are their own reflections. */
vec3 flies(vec2 s, float t){ vec3 c = vec3(0.); float up = abs(s.y - uHs); if (up > .24) return c; for (int i = 0; i < 9; i++) { float f = float(i), h1 = fract(sin(f * 91.7) * 43758.5), h2 = fract(sin(f * 47.3 + 2.) * 24634.6); vec2 q = vec2((h1 + .06 * sin(t * (.10 + .07 * h2) + f * 2.) + .03 * sin(t * .37 + f)) * uA, .022 + .13 * h2 * h2 + .02 * sin(t * (.23 + .12 * h1) + f * 5.)); vec2 d = vec2(s.x * uA, up) - q; float b = pow(.5 + .5 * sin(t * (.55 + .5 * h2) + f * 11.), 3.), e = dot(d, d); c += vec3(1., .74, .26) * b * (exp(-e * 90000.) * 2.6 + exp(-e * 5200.) * .16); } return c * (s.y > uHs ? .45 : 1.); }
vec2 dolly(vec2 p){ vec2 c = vec2(uCx, HZ), q = p; for (int i = 0; i < 3; i++) { float d = depthAt(q).r; q = c + (p - c) / (1. + uDolly * d) + uShift * d; } return q; }
float mist(vec2 p, float t){ return texture(uNoise, p * vec2(.55, 1.5) + vec2(t * .0032, 0.)).r * .6 + texture(uNoise, p * vec2(1.3, 3.1) + vec2(-t * .0051, t * .0012)).g * .4; }
float stars(vec2 p, float t){                                                                      // two sizes of star on a jittered grid, each with its own slow twinkle
  float s = 0.; for (int i = 0; i < 2; i++) { vec2 g = p * (i == 0 ? 34. : 78.) + float(i) * 7.3, id = floor(g), f = fract(g) - .5; vec4 h = fract(sin(vec4(dot(id, vec2(127.1, 311.7)), dot(id, vec2(269.5, 183.3)), dot(id, vec2(419.2, 371.9)), dot(id, vec2(93.1, 57.7)))) * 43758.5453);
    float d = length(f - (h.yz - .5) * .7), r = (i == 0 ? .085 : .10) * (.35 + h.w * h.w); s += step(i == 0 ? .74 : .62, h.x) * smoothstep(r, 0., d) * (.30 + 2.2 * h.w * h.w * h.w) * (.72 + .28 * sin(t * (.8 + 3. * h.y) + h.z * 40.)); } return s; }
vec3 heaven(vec2 p, float up, float t){                                                             // the night sky: p in screen heights, up = height above the shore
  float band = dot(p - vec2(uA * .52, .10), normalize(vec2(-.52, .85))), milk = exp(-band * band * 34.) * smoothstep(.30, .85, texture(uNoise, p * vec2(.35, .5)).r * .62 + texture(uNoise, p * 1.3 + .2).g * .38);
  return mix(vec3(.030, .036, .070), vec3(.006, .009, .024), smoothstep(0., .55, up)) + vec3(.16, .12, .13) * milk * .42 + mix(vec3(.20, .085, .025), vec3(.05, .08, .16), uNite) * exp(-up * 9.) * .32 + vec3(.92, .94, 1.05) * stars(p, t) * (.55 + milk * .8) * smoothstep(.0, .06, up); }
vec3 dusk(vec3 c){ float l = dot(c, vec3(.2126, .7152, .0722)); l /= 1. + 2.2 * l * l + .6 * l; return mix(c, vec3(l) * vec3(.050, .062, .115) * 1.1 + vec3(.002, .003, .007), uStars); }
vec3 gallery(vec3 c){ float l = dot(c, vec3(.2126, .7152, .0722)); l = l / (1. + l * 1.6); return mix(c, vec3(l) * vec3(.085, .058, .052) + vec3(.004, .003, .004), uDark); }
void main(){
  vec2 s = vec2(vUv.x, 1. - vUv.y), p0 = toPlate(s); vec3 col;
  if (s.y < uHs) {                                                                                   // sky, peaks, forest
    vec2 p = dolly(p0); p.y = min(p.y, HZ - .0015); vec4 dm = depthAt(p);
    col = plate(p, 0.);
    float sky = smoothstep(.75, .98, dm.g);
    if (sky > 0.) {                                                                                  // clouds drift, seamlessly looped
      float a = fract(uTime * .011), b = fract(a + .5); vec2 dir = vec2(.026, -.004);
      vec2 pa = p - dir * (a - .5), pb = p - dir * (b - .5);
      float ma = smoothstep(.8, 1., depthAt(pa).g), mb = smoothstep(.8, 1., depthAt(pb).g);
      vec3 ca = mix(col, plate(pa, 0.), ma), cb = mix(col, plate(pb, 0.), mb);
      col = mix(col, mix(ca, cb, abs(1. - 2. * a)), sky);
    }
    float band = exp(-pow((p.y - HZ + .035) / .055, 2.)); float m = mist(p * vec2(2., 3.) + vec2(uTime * .002, 0.), uTime);
    if (uNite > 0.) { vec2 q = vec2(s.x * uA, s.y) + uShift * vec2(1.4, -1.); float clear = 1. - smoothstep(.018, .075, dot(col, vec3(.33))); col += sky * uNite * (moon(p0 + uShift * .3, col, 0.) + vec3(.92, .95, 1.08) * stars(q + vec2(uTime * .0007, 0.), uTime) * clear * .85 * smoothstep(.02, .16, uHs - s.y)); }
    col = mix(col, mix(vec3(.95, .50, .21), vec3(.085, .125, .22), uNite) * (.45 + .5 * m), band * smoothstep(.40, .85, m) * .34 * (1. - dm.b)); if (uStars > .001) { vec2 q = vec2(s.x * uA, s.y) + uShift * vec2(1.4, -1.); col = mix(dusk(col), heaven(q + vec2(uTime * .0007, 0.), uHs - s.y, uTime), uStars * smoothstep(.42, .86, dm.g)); if (uNite > 0.) col += moon(p0 + uShift * .3, vec3(0.), 0.) * uStars * uNite * smoothstep(.42, .86, dm.g); }          // living mist over the shoreline
  } else {                                                                                           // the lake surface
    vec2 ndc = vec2((s.x - .5) * 2. * uA * TAN, (uHs - s.y) * 2. * TAN); float t = uCam.y / max(-ndc.y, 1e-4);
    vec2 w = vec2(uCam.x + ndc.x * t, uCam.z - t); float far = exp(-t * .045);
    vec2 n1 = texture(uNoise, w * vec2(.11, .34) + vec2(uTime * .008, uTime * .017)).rg - .5, n2 = texture(uNoise, w * vec2(.29, .83) + vec2(-uTime * .013, uTime * .024)).ba - .5;
    vec2 sl = (n1 * .020 + n2 * .012) * far * uCalm;
    vec2 ru = w / ${SPAN.toFixed(2)} + .5; float inside = step(abs(ru.x - .5), .5) * step(abs(ru.y - .5), .5); float px = 1. / ${SIM}.;
    vec4 r0 = texture(uRip, ru); vec2 rg = vec2(texture(uRip, ru + vec2(px, 0.)).r - texture(uRip, ru - vec2(px, 0.)).r, texture(uRip, ru + vec2(0., px)).r - texture(uRip, ru - vec2(0., px)).r) * inside;
    rg *= smoothstep(26., 6., t); sl += rg * 3.1;
    sl *= 1. - .95 * smoothstep(.2, .7, depthAt(p0).b) * smoothstep(.026, .012, p0.y - HZ); float grz = clamp(-ndc.y / TAN, 0., 1.); vec2 off = vec2(sl.x * (.55 + 1.6 * grz), sl.y * 3.4);
    vec2 pw = p0; pw.y += off.y / uS; pw.x += off.x / (uS * PA); pw = dolly(pw); pw.y = HZ + .0012 + abs(pw.y - HZ - .0012); pw.y = 1. - abs(1. - pw.y);
    col = plate(pw, min(length(off) * 26., 2.2)); if (uStars > .001) { float up = s.y - uHs; vec2 q = vec2(s.x * uA, uHs - up) + uShift * vec2(1.4, -1.) + vec2(off.x * uA * .6, off.y * .8); col = mix(dusk(col), heaven(q + vec2(uTime * .0007, 0.), up, uTime) * .62, uStars * smoothstep(.42, .86, depthAt(pw).g)); }
    if (uNite > 0.) { vec2 mp = vec2(pw.x, 2. * HZ - pw.y); float open = smoothstep(.42, .86, depthAt(vec2(mp.x, mp.y)).g); col += moon(mp, col, 3.) * mix(.24, .13, smoothstep(.10, .34, s.y - uHs)) * open * uNite; }
    // reflection of the emblem
    vec2 ruv = vec2(vUv.x + off.x * .55, vUv.y - off.y * .5); vec4 rf = vec4(0.); float dist = max(s.y - uContact.w, 0.);
    for (int i = -2; i <= 2; i++) rf += texture(uRefl, ruv + vec2(0., float(i) * (.0012 + dist * .010))) * (i == 0 ? .3 : (abs(i) == 1 ? .22 : .13));
    float fr = mix(.86, .62, grz); { float ra = clamp(rf.a, 0., 1.); col = col * (1. - ra * fr) + min(rf.rgb, vec3(24.)) * vec3(.93, .86, .80) * .86 * fr / max(rf.a, 1.); }
    // sun glitter
    vec3 v = normalize(vec3(ndc, -1.)), n = normalize(vec3(-sl.x * 2.2, 1., -sl.y * 2.2)), R = reflect(v, n);
    float g = max(dot(R, uSunDir), 0.); col += mix(vec3(1., .62, .27) * (pow(g, 2600.) * 1.5 + pow(g, 240.) * .10), vec3(.62, .76, 1.05) * (pow(g, 1500.) * .95 + pow(g, 130.) * .055), uNite) * (1. - uStars * (1. - uNite)) * (1. - uDark) * smoothstep(0., .02, s.y - uHs);
    // gold light waking beneath the surface
    vec2 gw = w - vec2(0., .12); float caus = texture(uNoise, w * .42 + sl * 9. + vec2(uTime * .021, -uTime * .017)).r * texture(uNoise, w * .55 - sl * 7. - vec2(uTime * .016, uTime * .02)).g;
    float body = exp(-dot(gw * vec2(.62, .95), gw * vec2(.62, .95))), core = exp(-dot(gw * vec2(1.5, 2.6), gw * vec2(1.5, 2.6)));
    vec3 au = vec3(1., .57, .15) * (body * (.18 + 3.2 * pow(caus * 1.9, 3.)) + core * 1.5) + vec3(1., .80, .42) * core * core * 1.5; col += au * uGlow * (1. + (rg.y + rg.x) * 6.);
    // bright broken water around the point of emergence
    float vel = abs(r0.g) * inside; col += vec3(1., .80, .52) * smoothstep(.012, .10, vel) * (.25 + .9 * texture(uNoise, w * 3.1 + uTime * .03).a) * .55 * smoothstep(20., 5., t);
    float haze = exp(-(s.y - uHs) / (.030 * uS)); float m = mist(vec2(s.x * uA * .8, .3) + vec2(0., s.y * 2.), uTime * 1.6); col = mix(col, mix(vec3(1., .56, .25) * .72, vec3(.10, .15, .26), uNite), haze * (.04 + .42 * m * m) * (1. - depthAt(p0).b) * (1. - uStars * .96) * (1. - uDark));
  }
  if (uNite > 0.) col += flies(s, uTime) * uNite * (1. - uDark);
  if (uDark > .001) col = gallery(col);
  col *= mix(1., .50, uHush * smoothstep(.85, .1, length((s - vec2(.5, uHs)) * vec2(1.1, 1.25)))) * mix(1., .86, uHush);
  { vec2 gd = (s - vec2(uContact.x, uContact.w)) * vec2(uA, 1.); col += vec3(1., .52, .15) * uGlow * (exp(-dot(gd * vec2(1.6, 5.), gd * vec2(1.6, 5.)) * 3.) * .34 + exp(-length(gd) * 3.6) * .10); }
  // foreground rocks, thrown softly out of focus
  if (uRockA > 0.) { float rw = .62; vec2 q = vec2((s.x - uShift.x * -5.2) * uA / rw, 1. - (1.035 - s.y + uShift.y * 5.) / (rw * .3986)); q.x = abs(q.x + .01); if (q.x < 1. && q.y > 0. && q.y < 1.) { vec4 rk = texture(uRocks, vec2(q.x, 1. - q.y), .9); rk.a *= smoothstep(1., .80, q.x + .10 * (1. - q.y)); col = mix(col, pow(rk.rgb, vec3(1.12)) * mix(vec3(.72, .58, .48), vec3(.10, .14, .26), uNite), rk.a * uRockA); } }
  o = vec4(col, 1.);
}`;

const RIPPLE = `
uniform sampler2D uPrev; uniform vec4 uDrops[12]; uniform vec4 uLines[4]; uniform float uSeed;
void main(){
  float px = 1. / ${SIM}.; vec4 c = texture(uPrev, vUv); float h = c.r, v = c.g;
  float lap = (texture(uPrev, vUv + vec2(px, 0.)).r + texture(uPrev, vUv - vec2(px, 0.)).r + texture(uPrev, vUv + vec2(0., px)).r + texture(uPrev, vUv - vec2(0., px)).r) * .2
    + (texture(uPrev, vUv + px).r + texture(uPrev, vUv - px).r + texture(uPrev, vUv + vec2(px, -px)).r + texture(uPrev, vUv + vec2(-px, px)).r) * .05 - h;
  v += lap * .62; v *= .9915; h += v; h *= .9975;
  vec2 w = (vUv - .5) * ${SPAN.toFixed(2)};
  for (int i = 0; i < 12; i++) { vec4 d = uDrops[i]; if (d.w != 0.) { float r = length(w - d.xy) / d.z; v += d.w * (1. - r * r) * exp(-r * r * 1.6); } }
  for (int i = 0; i < 4; i++) { vec4 l = uLines[i]; if (l.w > 0.) { float dx = max(max(l.x - w.x, w.x - l.y), 0.), r2 = (dx * dx + w.y * w.y) / (l.z * l.z); float k = (fract(sin(dot(floor(w * 14.), vec2(12.9, 78.2)) + floor(uSeed)) * 4375.5) - .5) * 1.1 + sin(uSeed * 11.); v += l.w * k * exp(-r2 * 1.4); } }
  vec2 e = smoothstep(vec2(0.), vec2(.09), vUv) * smoothstep(vec2(0.), vec2(.09), 1. - vUv); float q = e.x * e.y; o = vec4(h * mix(.9, 1., q), v * mix(.9, 1., q), 0., 1.);
}`;

const FINISH = `
uniform sampler2D uHdr, uB1, uB2, uB3, uNoise; uniform vec2 uRes; uniform float uTime, uA, uHs, uBloom, uFade, uNight, uDim, uGlint, uFlare, uVeil, uMistY, uSat, uNite; uniform vec2 uGlintPos, uSunPos; uniform vec3 uTint;
float star(vec2 d, float s){ d /= s; float r = length(d) + 1e-4; float v = exp(-abs(d.x) * 90.) * exp(-abs(d.y) * 6.), h = exp(-abs(d.y) * 110.) * exp(-abs(d.x) * 4.2); vec2 e = vec2(d.x + d.y, d.x - d.y) * .7071;
  float g = exp(-abs(e.x) * 120.) * exp(-abs(e.y) * 9.) + exp(-abs(e.y) * 120.) * exp(-abs(e.x) * 9.); return v * 1.1 + h * .8 + g * .5 + exp(-r * 22.) * 1.6 + exp(-r * 7.) * .16; }
void main(){
  vec3 c = texture(uHdr, vUv).rgb, b = texture(uB1, vUv).rgb * .5 + texture(uB2, vUv).rgb * .32 + texture(uB3, vUv).rgb * .3; c += b * uBloom;
  vec2 s = vec2(vUv.x, 1. - vUv.y); vec2 asp = vec2(uA, 1.);
  // sun: breathing rays and two quiet ghosts
  vec2 sd = (s - uSunPos) * asp; float an = atan(sd.y, sd.x), sr = length(sd);
  float rays = .5 + .5 * texture(uNoise, vec2(an * .55 + uTime * .0035, uTime * .004)).r + .35 * texture(uNoise, vec2(an * 1.7 - uTime * .005, .3)).g;
  c += mix(vec3(1., .60, .24) * (exp(-sr * 4.6) * .20 * rays + exp(-sr * 1.7) * .05), vec3(.42, .56, .90) * (exp(-sr * 5.) * .10 + exp(-sr * 1.6) * .030), uNite) * uFlare;
  vec2 ax = (vec2(.5) - uSunPos) * asp; for (int i = 0; i < 3; i++) { float k = i == 0 ? .62 : (i == 1 ? 1.28 : 1.62), rad = i == 0 ? .020 : (i == 1 ? .046 : .013); float d = length(sd - ax * k); c += mix(vec3(1., .45, .16), vec3(.35, .75, .45), float(i) * .5) * smoothstep(rad, rad * .72, d) * .030 * uFlare * (1. - uNite); }
  c += vec3(1., .80, .48) * star((s - uGlintPos) * asp, .30) * uGlint * 2.2;
  // mist passing in front of the emblem's foot
  float my = (s.y - uMistY) / .075; float m = texture(uNoise, vec2(s.x * uA * .45 + uTime * .006, s.y * 1.3)).r * .6 + texture(uNoise, vec2(s.x * uA * .9 - uTime * .009, s.y * 2.4 + uTime * .002)).g * .4;
  c = mix(c, mix(vec3(1., .63, .33) * .8, vec3(.16, .22, .36), uNite), uVeil * exp(-my * my) * smoothstep(.42, .85, m) * .5);
  // the page's changing light
  float l = dot(c, vec3(.2126, .7152, .0722)); vec3 night = mix(vec3(l), c, .55) * vec3(.42, .50, .70) * .62 + vec3(.004, .006, .012); night = night / (1. + night * 2.2) * 1.25; c = mix(c, night, uNight * (1. - .65 * smoothstep(.6, 1.1, l))); c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, uSat);
  c *= uTint * uDim * uFade * uFade;                                                                  // the shot opens like an iris: the sun arrives first
  float vg = smoothstep(1.25, .35, length((s - vec2(.5, .48)) * vec2(1.05, 1.)) ); c *= mix(.58, 1., vg);
  c = mix(c, c * c / (c + .13) * 1.16, .38);
  c = min(c, mix(c, .78 + .22 * (1. - exp(-(c - .78) / .5)), step(.78, c)));                             // soft highlight shoulder; everything below it stays photographic
  c = pow(max(c, 0.), vec3(1. / 2.2));
  float gr = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5; c += gr * .022 * (1. - .5 * l);
  o = vec4(c * smoothstep(0., .12, uFade), 1.);
}`;

const DOWN = `uniform sampler2D uIn; uniform vec2 uTx; uniform float uTh;
void main(){ vec3 c = vec3(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 s = min(texture(uIn, vUv + vec2(x, y) * uTx * 1.5).rgb, vec3(14.)); if (uTh > 0.) { float m = max(s.r, max(s.g, s.b)); s *= smoothstep(uTh, uTh + .9, m); } c += s * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.); } o = vec4(c / 16., 1.); }`;
const BLUR = `uniform sampler2D uIn; uniform vec2 uTx; void main(){ vec3 c = texture(uIn, vUv).rgb * .204; for (int i = 1; i < 5; i++) { float f = float(i) * 1.42, w = i == 1 ? .180 : (i == 2 ? .124 : (i == 3 ? .066 : .028)); c += (texture(uIn, vUv + uTx * f).rgb + texture(uIn, vUv - uTx * f).rgb) * w; } o = vec4(c, 1.); }`;

export class World {
  constructor(canvas, a, { dpr = 1, lite = false, dust = 14000 } = {}) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!r.capabilities.isWebGL2) throw new Error('WebGL2 needed');
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = false; r.localClippingEnabled = false;
    this.dpr = dpr; this.lite = lite; this.time = 0;
    this.ey = Y0; this.vy = 0; this.dry = 0;
    /** Everything the scroll journey may animate. lift: 0 submerged, 1 risen. stir: how restless the water is before the emblem comes. */
    this.s = { lift: 0, stir: 0, x: 0, y: 0, z: 0, hs: .62, glow: 0, calm: 1, fade: 0, night: 0, dim: 1, sat: 1, hush: 0, glint: 0, flare: 1, veil: 1, tr: 1, tg: 1, tb: 1, px: 0, py: 0, dolly: 0, rocks: 1, film: 0, stars: 0, dark: 0, idea: -9, flock: 0, shift: 0 }; this.seatZ = 13;
    const noise = this.noise = noiseTexture();
    const tex = (img, srgb, mip = true) => { const t = new THREE.Texture(img); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = mip; t.anisotropy = 4; t.needsUpdate = true; return t; };
    this.plate = tex(a.plate, true); const depth = tex(a.depth, false, false), rocks = tex(a.rocks, true);

    // light environment
    const cv = document.createElement('canvas'); cv.width = a.env.width; cv.height = a.env.height; const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(a.env, 0, 0);
    const px = cx.getImageData(0, 0, cv.width, cv.height).data, f = new Float32Array(px.length), W = cv.width, H = cv.height;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, j = ((H - 1 - y) * W + x) * 4; for (let k = 0; k < 3; k++) f[j + k] = (px[i + k] / 255) ** 3 * 16; f[j + 3] = 1; }
    const eq = new THREE.DataTexture(f, W, H, THREE.RGBAFormat, THREE.FloatType); eq.mapping = THREE.EquirectangularReflectionMapping; eq.magFilter = eq.minFilter = THREE.LinearFilter; eq.needsUpdate = true;
    const pm = new THREE.PMREMGenerator(r); const env = pm.fromEquirectangular(eq).texture; eq.dispose();

    this.scene = new THREE.Scene(); this.scene.environment = env; this.scene.environmentIntensity = 1;
    const sun = new THREE.DirectionalLight(0xffb066, 5.5); sun.position.set(4.2, 1.9, -7); const key = new THREE.DirectionalLight(0xffdcb0, .7); key.position.set(3, 4.4, 6); this.scene.add(sun, key);
    this.em = createEmblem(a.emblem, noise, tex(a.shadow, false)); this.scene.add(this.em.group); this.words = createWords(this.em, noise, dust); this.scene.add(this.words.group);
    this.spray = createSpray(); this.spray.uniforms.uPlate.value = this.plate; this.fx = new THREE.Scene(); this.fx.add(this.spray.group);
    this.cam = new THREE.PerspectiveCamera(FOV, 1, .05, 80);
    this.up = [new THREE.Plane(new THREE.Vector3(0, 1, 0), .004)]; this.down = [new THREE.Plane(new THREE.Vector3(0, -1, 0), .004)];

    const half = { type: THREE.HalfFloatType, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter };
    this.hdr = new THREE.WebGLRenderTarget(4, 4, { ...half, depthBuffer: true, samples: 4 }); this.refl = new THREE.WebGLRenderTarget(4, 4, { ...half, depthBuffer: true });
    this.rip = [0, 1].map(() => new THREE.WebGLRenderTarget(SIM, SIM, half)); this.bl = [0, 1, 2].map(() => [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, half)));
    const v2 = () => ({ value: new THREE.Vector2() }), v3 = () => ({ value: new THREE.Vector3() }), v4 = () => ({ value: new THREE.Vector4() }), n = (x = 0) => ({ value: x });
    this.nite = 0; const none = this.none = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); none.needsUpdate = true; this.tex = tex; this.lights = { sun, key };
    this.lake = pass(LAKE, { uNightPlate: { value: none }, uMoonTex: { value: none }, uNite: n(), uMoon: v3(), uPlate: { value: this.plate }, uDepth: { value: depth }, uRocks: { value: rocks }, uNoise: { value: noise }, uRip: n(null), uRefl: { value: this.refl.texture }, uA: n(), uS: n(), uHs: n(), uCx: n(), uTime: n(), uDolly: n(), uGlow: n(), uH: n(), uCalm: n(1), uStars: n(), uDark: n(), uRockA: n(1), uHush: n(), uShift: v2(), uRes: v2(), uCam: v3(), uSunDir: v3(), uContact: v4() });
    this.drops = Array.from({ length: 12 }, () => new THREE.Vector4()); this.lines = Array.from({ length: 4 }, () => new THREE.Vector4()); this.queue = [];
    this.sim = pass(RIPPLE, { uPrev: n(null), uDrops: { value: this.drops }, uLines: { value: this.lines }, uSeed: n() });
    this.fin = pass(FINISH, { uHdr: { value: this.hdr.texture }, uB1: { value: this.bl[0][0].texture }, uB2: { value: this.bl[1][0].texture }, uB3: { value: this.bl[2][0].texture }, uNoise: { value: noise }, uRes: v2(), uTime: n(), uA: n(), uHs: n(), uBloom: n(.42), uFade: n(), uNight: n(), uDim: n(1), uGlint: n(), uFlare: n(1), uVeil: n(1), uMistY: n(), uSat: n(1), uNite: n(), uGlintPos: v2(), uSunPos: v2(), uTint: v3() });
    this.dn = pass(DOWN, { uIn: n(null), uTx: v2(), uTh: n() }); this.bu = pass(BLUR, { uIn: n(null), uTx: v2() });
    this.q = new THREE.Mesh(quadGeo, this.lake); this.q.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.q); this.qc = new THREE.Camera();
    r.setClearColor(0, 0); for (const t of this.rip) { r.setRenderTarget(t); r.clear(); } r.setRenderTarget(null);
    this.resize();
  }
  /** The same lake by night: its photograph and the moon. After this, `nite` may go from 0 to 1. */
  addNight(a) { if (this.nightReady) return; const u = this.lake.uniforms; u.uNightPlate.value = this.nightPlate = this.tex(a.night, true); u.uMoonTex.value = this.tex(a.moon, true); this.r.initTexture(u.uNightPlate.value); this.r.initTexture(u.uMoonTex.value); this.nightReady = true; }
  blit(mat, target) { this.q.material = mat; this.r.setRenderTarget(target); this.r.render(this.qs, this.qc); }
  resize(w = innerWidth, h = innerHeight) {
    this.w = w; this.h = h; this.A = w / h; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false);
    const W = Math.round(w * this.dpr), H = Math.round(h * this.dpr); this.hdr.setSize(W, H); this.refl.setSize(W >> 1, H >> 1);
    this.bl.forEach((p, i) => p.forEach(t => t.setSize(Math.max(8, W >> (i * 1 + 2)), Math.max(8, H >> (i * 1 + 2)))));
    this.narrow = this.A < 1.05; this.D = Math.max(8.7, 3.02 / (this.A * 2 * TAN)); this.camH = (this.narrow ? .155 : .200) * this.D * 2 * TAN;
    this.baseHs = this.narrow ? .60 : .625;
  }
  /** Emblem-local point → CSS pixels. */
  project(p) { const v = new THREE.Vector3(p.x, p.y + this.ey, p.z ?? .06).project(this.cam); return { x: (v.x * .5 + .5) * this.w, y: (.5 - v.y * .5) * this.h, scale: this.h / (2 * TAN * Math.max(.2, this.cam.position.z)) }; }
  get perch() { return this.project(ARROW_TIP); }
  /** The story of the idea needs the bird's photographs, which arrive with the companion. */
  addAscent(assets, sp, count) { this.ascent = createAscent(assets, sp.box, this.noise, count); this.scene.add(this.ascent.group); }
  /** Draw everything once while the loader is still up, so no shader is compiled in the middle of the shot. */
  warm() { const l = this.s.lift; this.s.lift = 1; this.snap(); this.render(.012); this.words.rehearse = true; this.s.idea = 3.4; this.s.flock = .5; this.render(.012); this.words.rehearse = false; this.s.idea = -9; this.s.flock = 0; this.s.lift = l; this.snap(); this.queue.length = 0; this.r.setClearColor(0, 0); for (const t of this.rip) { this.r.setRenderTarget(t); this.r.clear(); } }
  /** Put the emblem exactly where the scroll wants it, without the journey in between. */
  snap() { this.ey = Y0 + (Y1 - Y0) * this.s.lift; this.vy = 0; this.dry = this.s.lift > .97 ? 9 : 0; this.spray.calmDown(this.time, this.ey); }
  /** Touch the lake at a screen position. */
  touch(x, y, k = .012) { const ny = (this.hs - y / this.h) * 2 * TAN; if (ny > -.012) return; const t = this.cam.position.y / -ny; this.queue.push([this.cam.position.x + (x / this.w - .5) * 2 * this.A * TAN * t, this.cam.position.z - t, .12, k]); }

  render(dt) {
    const { s, r, cam } = this, before = this.time; this.time += dt;
    // a heavy golden object on a soft spring: it follows the scroll with inertia and rocks gently when the scroll stops
    for (let left = Math.min(dt, .1); left > 1e-5; left -= 1 / 120) { const h = Math.min(left, 1 / 120); this.vy += ((Y0 + (Y1 - Y0) * s.lift - this.ey) * 34 - this.vy * 8.4) * h; this.ey += this.vy * h; }
    const ey = this.ey + (s.lift > .97 ? .004 * Math.sin(this.time * .7) : 0), vy = this.vy, risen = ey > Y1 - .10; this.dry = !risen || Math.abs(vy) > .12 ? Math.max(0, this.dry - dt * 6) : this.dry + dt; const u = this.lake.uniforms, fu = this.fin.uniforms;
    const hs = this.hs = s.hs + (this.baseHs - .62);
    // camera: true dolly over the water, with a shifted lens so verticals stay vertical
    cam.aspect = this.A; cam.position.set(s.x + s.px * .10, this.camH + s.y + s.py * .05, this.D + s.z + (s.back || 0) - (s.fly || 0) * (this.D + 1.4)); cam.updateProjectionMatrix(); cam.projectionMatrix.elements[9] = -(1 - 2 * hs); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    const S = Math.max(this.A / PLATE, hs / HORIZON, (1 - hs) / (1 - HORIZON) * .78) * 1.045; const spare = Math.max(0, .5 - this.A / (S * PLATE) / 2 - .012); const cx = .5 + Math.max(-spare, Math.min(spare, .035 + s.x * .012));
    u.uA.value = this.A; u.uS.value = S; u.uHs.value = hs; u.uCx.value = cx; u.uTime.value = this.time; u.uDolly.value = s.dolly; u.uGlow.value = s.glow; u.uCalm.value = s.calm; u.uHush.value = s.hush; u.uStars.value = s.stars; u.uDark.value = s.dark; u.uRockA.value = this.narrow ? 0 : s.rocks; u.uCam.value.copy(cam.position);
    u.uShift.value.set(s.px * .006 + s.x * .012, s.py * .004); u.uRes.value.set(this.hdr.width, this.hdr.height);
    const nite = this.nightReady ? this.nite : 0, MX = this.narrow ? .605 : .705, MY = this.narrow ? .195 : .190; u.uNite.value = fu.uNite.value = nite; u.uMoon.value.set(MX, MY, this.narrow ? .024 : .030); this.lights.sun.color.setRGB(1 - .52 * nite, .44 + .18 * nite, .13 + .87 * nite); this.lights.sun.intensity = 5.5 - 2.6 * nite; this.lights.key.intensity = .7 - .12 * nite; this.scene.environmentIntensity = 1 - .30 * nite; this.spray.uniforms.uPlate.value = nite > .5 ? this.nightPlate : this.plate;
    const sun0 = SUN[0] + (MX - SUN[0]) * nite, sun1 = SUN[1] + (MY - SUN[1]) * nite, sx = .5 + (sun0 - cx) * S * PLATE / this.A, sy = hs + (sun1 - HORIZON) * S; u.uSunDir.value.set((sx - .5) * 2 * this.A * TAN, (hs - sy) * 2 * TAN, -1).normalize();
    const deep = this.hdr.height / (2 * TAN), W = this.words, gone = this.gone = W.update(this.time, dt, s.film, { boost: Math.min(4, .92 / Math.max(.2, s.dim)), sheen: s.px * .9 + Math.sin(this.time * .31) * .6 + s.film * 2.1, scale: deep, shift: s.shift });
    const zoff = this.D + s.z + (s.back || 0) - (s.fly || 0) * (this.D + 1.4) - this.seatZ; W.group.position.set(s.x * Math.min(1, s.film), 0, zoff * Math.min(1, s.film)); const I = this.ascent; if (I) { I.update(this.time, dt, s.idea, { boost: .95 / Math.max(.2, s.dim), scale: deep, aspect: this.A, sheen: s.px, flock: s.flock }); I.group.position.set(s.x, 0, zoff); }
    const visible = ey > Y0 + .015 && cam.position.z > .35 && gone < .999; this.em.group.visible = visible; this.em.uniforms.uGone.value = gone; this.spray.uniforms.uOn.value = 1 - ss(0, .45, gone); const words = W.group.visible || !!I?.group.visible; const foot = hs + cam.position.y / Math.max(.4, cam.position.z) / (2 * TAN); u.uContact.value.set(this.project({ x: 0, y: -ey, z: 0 }).x / this.w, 0, 0, foot);

    // ripples: a small live height-field, fed by the emblem, falling drops and the visitor
    this.lines.forEach(l => l.set(0, 0, 0, 0)); const spd = Math.min(1.6, Math.abs(vy));
    if (visible && spd > .02 && cam.position.z > 2) { const lv = -ey, k = Math.min(.011, .0038 + spd * .009);
      if (lv > 1.13) { const w = (1.37 - lv) * .7 + .02, c = logo(678, 0).x; this.lines[0].set(c - w, c + w, .09, k); } else { const xc = Math.sqrt(Math.max(.01, RING * RING - lv * lv)); this.lines[0].set(-xc - .02, -xc + .10, .085, k); this.lines[1].set(xc - .10, xc + .02, .085, k); if (lv < .4 && lv > -.75) this.lines[2].set(-.7, .74, .05, k * .5); } }
    else if (visible && cam.position.z > 2) this.lines[0].set(-.42, .42, .10, .0011);                        // the settled ring keeps breathing on the surface
    if (W.group.visible) { const f = s.film % 1, w = 3.1; this.lines[0].set(-w, w, .10, .0009); if (Math.random() < dt * (1.2 + 16 * Math.sin(Math.PI * f))) this.queue.push([(Math.random() - .5) * 2 * w, (Math.random() - .35) * .7, .07 + Math.random() * .05, .010 + .012 * Math.random()]); }
    if (s.stir > .02 && Math.random() < dt * (.9 + 5.6 * s.stir)) this.queue.push([(Math.random() - .5) * .9, .1 + (Math.random() - .5) * .6, .16 + Math.random() * .1, .007 + .019 * s.stir]);
    if (visible) { this.spray.update(this.time, dt, ey, vy, risen); for (const [x, z] of this.spray.landed(before, this.time, ey)) this.queue.push([x, z, .07, .022]); }
    this.simT = Math.min((this.simT || 0) + dt, .05); let first = true;
    while (this.simT > 1 / 90) { this.simT -= 1 / 90; this.drops.forEach((d, i) => { const q = first && this.queue.shift(); q ? d.set(...q) : d.set(0, 0, 1, 0); }); first = false; this.sim.uniforms.uPrev.value = this.rip[0].texture; this.sim.uniforms.uSeed.value = this.simClock = (this.simClock || 0) + 1 / 90; this.blit(this.sim, this.rip[1]); this.rip.reverse(); }
    u.uRip.value = this.rip[0].texture;

    // emblem and its mirror image
    const eu = this.em.uniforms; eu.uClock.value = this.time; eu.uWet.value = 1 - .58 * ss(1, 16, this.dry); eu.uSheen.value = s.x * .55 + s.px * .28 + Math.sin(this.time * .23) * .18 + s.z * .1;
    const g = this.em.group; r.setClearColor(0, 0); r.setRenderTarget(this.refl); r.clear();
    if (visible || words) { const t = W.group, j = I ? I.group : t; g.scale.y = t.scale.y = j.scale.y = -1; g.position.y = -ey; W.uniforms.uFlip.value = -1; if (I) I.flip.value = -1; r.clippingPlanes = this.down; r.render(this.scene, cam); g.scale.y = t.scale.y = j.scale.y = 1; g.position.y = ey; W.uniforms.uFlip.value = 1; if (I) I.flip.value = 1; }
    r.clippingPlanes = []; this.blit(this.lake, this.hdr); r.clearDepth();
    if (visible || words) { r.clippingPlanes = this.up; r.render(this.scene, cam); r.clippingPlanes = []; }
    if (visible) {
      const su = this.spray.uniforms; su.uT.value = this.time; su.uEY.value = ey; su.uRes.value.set(this.hdr.width, this.hdr.height); su.uMap.value.set(this.A / (S * PLATE), cx, HORIZON, hs); r.render(this.fx, cam); }

    // bloom, then the final grade
    let src = this.hdr; this.bl.forEach((p, i) => { this.dn.uniforms.uIn.value = src.texture; this.dn.uniforms.uTx.value.set(1 / src.width, 1 / src.height); this.dn.uniforms.uTh.value = i ? 0 : .92; this.blit(this.dn, p[0]);
      const t = this.bu.uniforms.uTx.value; for (const [a, b, x, y] of [[0, 1, 1, 0], [1, 0, 0, 1]]) { this.bu.uniforms.uIn.value = p[a].texture; t.set(x / p[0].width, y / p[0].height); this.blit(this.bu, p[b]); } src = p[0]; });
    const gp = this.project({ ...logo(1040, 385), z: .05 }); fu.uGlintPos.value.set(gp.x / this.w, gp.y / this.h); fu.uSunPos.value.set(sx, sy); fu.uA.value = this.A; fu.uHs.value = hs; fu.uTime.value = this.time % 600;
    fu.uFade.value = s.fade; fu.uNight.value = s.night; fu.uDim.value = s.dim; fu.uSat.value = s.sat; fu.uGlint.value = visible ? s.glint * (1 - gone) : 0; fu.uFlare.value = s.flare * (1 - s.stars) * (1 - s.dark); fu.uVeil.value = s.veil * (1 - s.stars) * (1 - s.dark); fu.uMistY.value = foot - .012; fu.uTint.value.set(s.tr, s.tg, s.tb);
    this.blit(this.fin, null);
  }
}

export const loadImage = blob => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(blob); });
