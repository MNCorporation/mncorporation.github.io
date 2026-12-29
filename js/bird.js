// A companion bird: photographic plumage on an inflated 3D body, with bones for head, neck and tail,
// and wings whose beat is rendered through an open shutter so it blurs the way a camera would see it.
import * as THREE from 'three';
import { unpack } from './emblem.js';

const BOX = 480;                                   // CSS size of the bird's own small canvas
const GHOSTS = 18;                                 // wing samples inside one exposure

const COMMON = `
uniform float uHead, uHeadYaw, uTail, uSpread, uBreath, uPuff; uniform vec2 uC, uNeck, uTailP; uniform vec2 uNeckDir, uTailDir; uniform vec2 uReach;
vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }`;

const BODY_V = `${COMMON}
attribute vec3 nrm; uniform float uSide; uniform mat3 uRot; uniform vec4 uTexBox; varying vec2 vUv, vPx; varying vec3 vN; varying float vTail;
void main(){
  vec3 p = position, n = nrm; vPx = p.xy; vUv = vec2((p.x - uTexBox.x) / uTexBox.z, 1. - (p.y - uTexBox.y) / uTexBox.w);
  p.xy = vec2(p.x, -p.y); p.z *= uSide; n.z *= uSide;
  vec2 nk = vec2(uNeck.x, -uNeck.y), tp = vec2(uTailP.x, -uTailP.y);
  float hw = smoothstep(0., uReach.x, dot(p.xy - nk, uNeckDir)), tw = smoothstep(0., uReach.y, dot(p.xy - tp, uTailDir)); vTail = tw;
  float body = (1. - hw) * (1. - tw); p.z *= 1. + body * (uBreath * .03 + uPuff * .10);
  vec2 q = p.xy - tp, perp = vec2(-uTailDir.y, uTailDir.x); q += perp * dot(q, perp) * (uSpread - 1.) * tw; p.xy = tp + rot(q, uTail * tw); n.xy = rot(n.xy, uTail * tw);
  q = p.xy - nk; float hy = uHeadYaw * hw, c = cos(hy), s = sin(hy); vec3 h = vec3(q.x * c + p.z * s, q.y, -q.x * s + p.z * c); n = mix(n, vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c), hw);
  h.xy = rot(h.xy, uHead * hw); n.xy = rot(n.xy, uHead * hw); p = vec3(h.xy + nk, h.z);
  p.xy -= vec2(uC.x, -uC.y); p = uRot * p; vN = uRot * n;
  float w = 1. - p.z / 3400.; gl_Position = vec4(p.xy / uScale, -p.z / 4000., 1.) ; gl_Position.xy /= w;
}`.replace('uniform float uSide;', 'uniform float uSide; uniform vec2 uScale;');

const LIGHT = `
uniform vec3 uKey, uFill, uRim, uSunDir; 
vec3 lit(vec3 tex, vec3 n, float gloss){
  float up = n.y * .5 + .5; vec3 L = normalize(vec3(.35, .65, .72)); float d = max(dot(n, L), 0.);
  vec3 c = tex * (uFill * (.42 + .62 * up) + uKey * (d * .82 + .12));
  float f = pow(1. - clamp(n.z, 0., 1.), 2.2), side = smoothstep(-.25, .75, dot(n.xy, uSunDir.xy)); c += uRim * f * side * (.18 + tex * 1.7);
  vec3 h = normalize(L + vec3(0., 0., 1.)); float l = dot(tex, vec3(.3, .6, .1)); c += (tex * 1.9 + vec3(.05, .04, .01)) * pow(max(dot(n, h), 0.), 14.) * gloss * smoothstep(.02, .30, l);
  return c;
}`;
const BODY_F = `
uniform sampler2D uMap; uniform float uBlink, uIrid; uniform vec4 uEye; varying vec2 vUv, vPx; varying vec3 vN; varying float vTail; ${LIGHT}
void main(){
  vec4 t = texture2D(uMap, vUv); float a = clamp((t.a - .5) / max(fwidth(t.a), .001) + .5, 0., 1.); if (a < .02) discard;
  vec3 n = normalize(vN); if (!gl_FrontFacing) n.z = abs(n.z);
  vec3 c = t.rgb; float green = smoothstep(.0, .12, c.g - max(c.r, c.b));                             // structural colour shifts with the angle of view
  float ang = dot(n, normalize(vec3(-.25, .35, .9))); vec3 gold = vec3(c.g * .66, c.g * .94, c.b * .7), teal = vec3(c.r * .30, c.g * .86, c.g * .60);
  c = mix(c, mix(teal, gold, smoothstep(.55, .98, ang)), green * uIrid * smoothstep(.10, .0, abs(ang - .97)) * .38 + green * uIrid * smoothstep(.55, .2, ang) * .45);
  vec2 e = (vPx - uEye.xy) / uEye.zw; float lid = smoothstep(1.25, 1., length(e)) * smoothstep(0., .25, uBlink - (e.y * .5 + .5) + .0); c = mix(c, vec3(.045, .06, .035), lid * step(.01, uBlink));
  c = lit(c, n, .85 * (1. - vTail * .5)); c = 1. - exp(-c * 1.12); gl_FragColor = vec4(pow(c, vec3(1. / 2.2)) * a, a);
}`;

const WING_V = `
attribute vec2 sc; attribute float ghost; uniform float uSide, uPhase, uShutter, uAmp, uMean, uLag, uPitch0, uPitchA, uFold, uTuck; uniform vec2 uScale, uC, uStroke; uniform vec3 uHinge, uFoldDir, uFoldTrail; uniform vec4 uFrame; uniform mat3 uRot; uniform vec3 uFoldK;
varying vec2 vUv; varying vec3 vN; varying float vS;
void main(){
  float s = mix(uFrame.x, uFrame.y, sc.x), c = mix(uFrame.z, uFrame.w, sc.y), k = clamp(s / uFrame.y, 0., 1.); vUv = vec2(sc.x, 1. - sc.y); vS = k;
  float ph = uPhase + ghost * uShutter - k * k * uLag, th = uMean + uAmp * sin(ph), al = uPitch0 + uPitchA * cos(ph + .25) * smoothstep(-.1, .35, k);
  vec3 z = vec3(0., 0., uSide), F = vec3(uStroke, 0.), A = vec3(-uStroke.y, uStroke.x, 0.);
  vec3 d = cos(th) * z + sin(th) * F, e = -sin(th) * z + cos(th) * F, t = -e * cos(al) - A * sin(al);
  float bend = uTuck * max(0., -cos(ph)) ; // wrist folds on the recovery stroke
  vec3 fd = normalize(vec3(uFoldDir.xy, uFoldDir.z * uSide)), ft = normalize(vec3(uFoldTrail.xy, uFoldTrail.z * uSide));
  float f = smoothstep(0., 1., uFold); d = normalize(mix(d, fd, f)); t = mix(t, ft, f); t = normalize(t - d * dot(t, d));
  float camber = 26. * (1. - pow(sc.y * 2. - 1., 2.)) * (1. - f); vec3 nn = normalize(cross(d, t));
  vec3 p = d * s * mix(1. - bend * .28 * k, uFoldK.x, f) + t * c * mix(1., uFoldK.y, f) + nn * camber * .35 * uSide;
  p += t * k * k * bend * 90.; p.z += uSide * f * uFoldK.z * sin(3.1416 * clamp(k * 1.15, 0., 1.));
  p -= t * 26. * f; p += vec3(uHinge.x + 14. * f - uC.x, -(uHinge.y - uC.y), uHinge.z * uSide * mix(1., 1.25, f));
  p = uRot * p; vN = uRot * nn; float w = 1. - p.z / 3400.; gl_Position = vec4(p.xy / uScale / w, -p.z / 4000., 1.);
}`;
const WING_F = `
uniform sampler2D uMap; uniform float uAlpha; varying vec2 vUv; varying vec3 vN; varying float vS; ${LIGHT}
void main(){
  vec4 t = texture2D(uMap, vUv); if (t.a < .02) discard; vec3 n = normalize(vN); if (n.z < 0.) n = -n;
  vec3 c = lit(t.rgb, normalize(n + vec3(0., 0., .5)), .35); float back = .35 + .65 * smoothstep(.1, 1., vS);
  c += t.rgb * uRim * .34 * back;                                                                     // sun through the feathers
  c = 1. - exp(-c * 1.12); float a = t.a * uAlpha * mix(1., .93, vS); gl_FragColor = vec4(pow(c, vec3(1. / 2.2)) * a, a);
}`;

const cache = new Map();
export function loadSpecies(sp, base = 'assets/') {
  if (!cache.has(sp.id)) cache.set(sp.id, (async () => {
    const img = async f => { const r = await fetch(base + f); if (!r.ok) throw new Error(f); return createImageBitmap(await r.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none' }); };
    const [body, wing, mesh] = await Promise.all([img(sp.body), img(sp.wing), fetch(base + sp.mesh).then(r => r.json()).then(unpack)]);
    const dv = new DataView(mesh), nv = dv.getUint32(0, true), ni = dv.getUint32(4, true), q = new Int16Array(mesh.slice(8, 8 + nv * 12)), idx = new Uint16Array(mesh.slice(8 + nv * 12, 8 + nv * 12 + ni * 2));
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) { pos[i * 3 + k] = k === 2 ? q[i * 6 + 2] / 4 : q[i * 6 + k]; nrm[i * 3 + k] = q[i * 6 + 3 + k] / 32767; }
    return { body, wing, pos, nrm, idx };
  })());
  return cache.get(sp.id);
}

export class Bird {
  constructor(canvas, dpr = 1) {
    this.canvas = canvas; canvas.style.width = canvas.style.height = BOX + 'px';
    const r = this.r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false }); r.setPixelRatio(dpr); r.setSize(BOX, BOX, false); r.setClearColor(0, 0); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.sortObjects = true;
    this.scene = new THREE.Scene(); this.cam = new THREE.Camera(); this.rot = new THREE.Matrix3(); this.m4 = new THREE.Matrix4(); this.phase = 0;
    /** The whole pose. Flight code writes it; render() draws it. */
    this.pose = { x: -999, y: -999, size: 1, yaw: 0, pitch: 0, roll: 0, head: 0, headYaw: 0, tail: 0, spread: 1, fold: 0, amp: 1, rate: 1, legs: 0, blink: 0, breath: 0, puff: 0, opacity: 1 };
    this.light = { key: new THREE.Color(1.35, 1.12, .86), fill: new THREE.Color(.86, .84, .92), rim: new THREE.Color(2.3, 1.35, .62), sun: new THREE.Vector3(.75, .55, 0) };
  }
  async use(sp) { const a = await loadSpecies(sp); this.set(sp, a); }
  set(sp, a) {
    this.scene.clear(); this.sp = sp; const v = (...x) => ({ value: x.length === 2 ? new THREE.Vector2(...x) : x.length === 3 ? new THREE.Vector3(...x) : new THREE.Vector4(...x) }), n = (x = 0) => ({ value: x });
    const tex = im => { const t = new THREE.Texture(im); t.flipY = false; t.premultiplyAlpha = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; };
    const L = this.light, light = { uKey: { value: L.key }, uFill: { value: L.fill }, uRim: { value: L.rim }, uSunDir: { value: L.sun } }, shared = this.u = { uRot: { value: this.rot }, uScale: v(1, 1), uC: v(...sp.center), ...light };
    const bodyU = this.bu = { ...shared, uMap: { value: tex(a.body) }, uHead: n(), uHeadYaw: n(), uTail: n(), uSpread: n(1), uBreath: n(), uPuff: n(), uNeck: v(...sp.neck), uTailP: v(...sp.tail), uNeckDir: v(...sp.neckDir), uTailDir: v(...sp.tailDir), uReach: v(...sp.reach), uTexBox: v(...sp.box), uEye: v(...sp.eye), uBlink: n(), uIrid: n(sp.irid ?? 1) };
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a.pos, 3)); g.setAttribute('nrm', new THREE.BufferAttribute(a.nrm, 3)); g.setIndex(new THREE.BufferAttribute(a.idx, 1));
    for (const s of [-1, 1]) { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...bodyU, uSide: n(s) }, vertexShader: BODY_V, fragmentShader: BODY_F, side: THREE.DoubleSide, alphaToCoverage: true, blending: THREE.NoBlending })); m.frustumCulled = false; m.renderOrder = 1; this.scene.add(m); }
    const wg = new THREE.InstancedBufferGeometry(), nx = 26, ny = 7, sc = [], ix = [], gh = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) sc.push(i / nx, j / ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i; ix.push(q, q + 1, q + nx + 2, q, q + nx + 2, q + nx + 1); } for (let i = 0; i < GHOSTS; i++) gh.push(i / (GHOSTS - 1) - .5);
    wg.setAttribute('sc', new THREE.BufferAttribute(new Float32Array(sc), 2)); wg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(sc.length / 2 * 3), 3)); wg.setIndex(ix); wg.setAttribute('ghost', new THREE.InstancedBufferAttribute(new Float32Array(gh), 1)); wg.instanceCount = GHOSTS;
    const w = sp.wingbeat; const wu = this.wu = { ...shared, uMap: { value: tex(a.wing) }, uPhase: n(), uShutter: n(), uAmp: n(1), uMean: n(w.mean), uLag: n(w.lag), uPitch0: n(w.pitch), uPitchA: n(w.pitchSwing), uFold: n(), uTuck: n(w.tuck), uStroke: v(...w.stroke), uHinge: v(...sp.hinge), uFoldDir: v(...sp.foldDir), uFoldTrail: v(...sp.foldTrail), uFoldK: v(...sp.foldShape), uFrame: v(...sp.wingFrame), uAlpha: n(.2) };
    this.wings = [-1, 1].map(s => { const m = new THREE.Mesh(wg, new THREE.ShaderMaterial({ uniforms: { ...wu, uSide: n(s) }, vertexShader: WING_V, fragmentShader: WING_F, side: THREE.DoubleSide, transparent: true, depthWrite: false, premultipliedAlpha: true })); m.frustumCulled = false; this.scene.add(m); return m; });
    // feet
    this.legs = new THREE.Group(); const lm = new THREE.ShaderMaterial({ uniforms: shared, transparent: true, vertexShader: `uniform mat3 uRot; uniform vec2 uScale, uC; varying vec3 vN; void main(){ vec3 p = uRot * vec3(position.x - uC.x, -(position.y - uC.y), position.z); vN = uRot * vec3(normal.x, -normal.y, normal.z); gl_Position = vec4(p.xy / uScale / (1. - p.z / 3400.), -p.z / 4000., 1.); }`, fragmentShader: `varying vec3 vN; uniform vec3 uKey, uRim; void main(){ vec3 n = normalize(vN); gl_FragColor = vec4(pow(vec3(.13, .085, .07) * (.5 + uKey * max(0., n.y * .5 + .5)) + uRim * .07 * pow(1. - abs(n.z), 2.), vec3(1. / 2.2)), 1.); }`, side: THREE.DoubleSide });
    const tube = (pts, r) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 14, r, 6), lm); m.frustumCulled = false; m.renderOrder = 0; this.legs.add(m); };
    const [fx, fy] = sp.feet, k = sp.footSize ?? 1, z0 = sp.footZ ?? 16; for (const s of [-1, 1]) { const z = z0 * s; tube([[fx - 22 * k, fy - 62 * k, z * 1.5], [fx - 6 * k, fy - 30 * k, z * 1.3], [fx, fy - 4 * k, z]], 4.4 * k); for (const [dx, dz] of [[16, 7], [19, 0], [14, -7]]) tube([[fx, fy - 4 * k, z], [fx + dx * .55 * k, fy - 5 * k, z + dz * k], [fx + dx * k, fy + 5 * k, z + dz * 1.3 * k], [fx + (dx + 2) * k, fy + 13 * k, z + dz * 1.3 * k]], 3.3 * k); tube([[fx, fy - 4 * k, z], [fx - 9 * k, fy - 1 * k, z], [fx - 14 * k, fy + 9 * k, z]], 3.3 * k); }
    this.scene.add(this.legs);
  }
  /** Where a point of the photographic bird sits relative to its centre, in CSS px, in the current pose. */
  offset(px, py, pose = this.pose) { const v = new THREE.Vector3(px - this.sp.center[0], -(py - this.sp.center[1]), 0).applyMatrix4(this.matrix(pose)); const k = this.sp.scale * pose.size; return { x: v.x * k, y: -v.y * k }; }
  matrix(p) { const m = new THREE.Matrix4().makeRotationY(p.yaw); return m.multiply(new THREE.Matrix4().makeRotationZ(p.pitch)).multiply(new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(.47, .88, 0), p.roll)); }
  render(dt) {
    const p = this.pose, sp = this.sp; if (!sp) return; const c = this.canvas; if (p.opacity < .01) { c.style.visibility = 'hidden'; return; } c.style.visibility = 'visible';
    this.m4.copy(this.matrix(p)); this.rot.setFromMatrix4(this.m4); const hz = sp.wingbeat.hz * p.rate; this.phase = (this.phase + dt * hz * 6.28318) % 6283.18;
    const half = BOX / 2 / sp.scale; this.u.uScale.value.set(half, half); const b = this.bu; b.uHead.value = p.head; b.uHeadYaw.value = p.headYaw; b.uTail.value = p.tail; b.uSpread.value = p.spread; b.uBreath.value = p.breath; b.uPuff.value = p.puff; b.uBlink.value = p.blink;
    const w = this.wu; w.uPhase.value = this.phase + (Math.random() - .5) * .16 * Math.min(1, hz / 12); w.uAmp.value = sp.wingbeat.amp * p.amp; w.uFold.value = p.fold; w.uShutter.value = Math.min(4.6, hz * 6.28318 / 60 * sp.wingbeat.shutter); w.uAlpha.value = 1 - Math.pow(.035, 1 / GHOSTS);
    const nearIsPlus = this.rot.elements[8] >= 0; this.wings[0].renderOrder = nearIsPlus ? 2 : 3; this.wings[1].renderOrder = nearIsPlus ? 3 : 2; this.legs.visible = p.legs > .02;
    this.r.render(this.scene, this.cam);
    const k = p.size; c.style.opacity = p.opacity; c.style.transform = `translate3d(${(p.x - BOX / 2).toFixed(2)}px,${(p.y - BOX / 2).toFixed(2)}px,0) scale(${k.toFixed(4)})`;
  }
}

const HUMMINGBIRD = {
    id: 'hummingbird', name: 'Emerald hummingbird', note: 'The original, and the brand’s own.', body: 'bird-hummingbird-body.webp', wing: 'bird-hummingbird-wing.webp', mesh: 'bird-hummingbird.json',
    scale: .205, box: [750, 300, 864, 944], center: [1000, 660], neck: [1078, 560], neckDir: [.62, .78], tail: [915, 838], tailDir: [-.45, -.89], reach: [150, 170], eye: [1232, 371, 21, 20], feet: [1058, 922], hinge: [1000, 604, 40],
    wingFrame: [-50, 775, -115, 225], foldDir: [-.455, -.89, .0], foldTrail: [-.86, .47, -.22], foldShape: [.80, .37, 30],
    wingbeat: { hz: 21, amp: 1.02, mean: -.18, lag: .28, pitch: 1.5, pitchSwing: -.85, tuck: 0, stroke: [.80, -.60], shutter: 1.35 }, irid: 1, perchPitch: -.20, cruisePitch: -.72, agility: 1, portrait: [1190, 420, 2.1],
};
/** Every companion is a complete entry. A new species needs its own body, wing and mesh files plus the numbers above. */
export const SPECIES = {
  hummingbird: HUMMINGBIRD,
  peacock: { ...HUMMINGBIRD, id: 'peacock', name: 'Peacock plumage', note: 'Royal blue into teal, with gold in the lights.', body: 'bird-peacock-body.webp', wing: 'bird-peacock-wing.webp', irid: .35 },
  gold: { ...HUMMINGBIRD, id: 'gold', name: 'Golden plumage', note: 'The colour of the emblem, burgundy tail and all.', body: 'bird-gold-body.webp', wing: 'bird-gold-wing.webp', irid: 0 },
};
