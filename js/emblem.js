// The official MN Corporation emblem as real, bevelled 3D geometry.
import * as THREE from 'three';

export const RING = 1.25;            // world radius of the gold ring
export const PX = RING / 485;        // one logo pixel in world units
export const logo = (x, y) => new THREE.Vector2((x - 713) * PX, (711 - y) * PX);
export const ARROW_TIP = logo(678, 181);

/** Decode assets/emblem.bin: quantised positions + normals in material groups. */
function decode(buf) {
  const dv = new DataView(buf), R = dv.getFloat32(0, true), out = [];
  const n = dv.getUint32(4, true); let o = 8 + n * 8;
  for (let g = 0; g < n; g++) {
    const nv = dv.getUint32(8 + g * 8, true), ni = dv.getUint32(12 + g * 8, true);
    const q = new Int16Array(buf.slice(o, o + nv * 12)); o += nv * 12;
    const idx = new Uint32Array(buf.slice(o, o + ni * 4)); o += ni * 4;
    const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3);
    for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) {
      pos[i * 3 + k] = q[i * 6 + k] / 32767 * R;
      nrm[i * 3 + k] = q[i * 6 + 3 + k] / 32767;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2);
    out.push(geo);
  }
  return out;
}

/** Beads of water, as a tiling normal map (rg = slope, b = mask). */
function beadTexture() {
  const N = 512, d = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) { d[i * 4] = d[i * 4 + 1] = 128; d[i * 4 + 3] = 255; }
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 190; k++) {
    const r = 2.5 + 12 * rnd() ** 3.4, cx = rnd() * N, cy = rnd() * N, tall = 1 + rnd() * .5;
    for (let y = -Math.ceil(r * tall); y <= r * tall; y++) for (let x = -Math.ceil(r); x <= r; x++) {
      const u = x / r, v = y / (r * tall), q = u * u + v * v;
      if (q > 1) continue;
      const i = ((((cy + y) | 0) + N) % N * N + (((cx + x) | 0) + N) % N) * 4;
      d[i] = 128 + u * 118; d[i + 1] = 128 + v * 118; d[i + 2] = 255 * Math.min(1, (1 - q) * 4);
    }
  }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  t.anisotropy = 4; t.needsUpdate = true; return t;
}

export const unpack = j => Uint8Array.from(atob(j.data), c => c.charCodeAt(0)).buffer;

export function createEmblem(buffer, noise, shadow) {
  const uniforms = { uWet: { value: 1 }, uClock: { value: 0 }, uBeads: { value: beadTexture() }, uNoise: { value: noise }, uSheen: { value: 0 }, uGone: { value: 0 } };
  const APART = `#include <dithering_fragment>
    float apart = texture2D(uNoise, vObj.xy * .42).r; if (apart < uGone * 1.04 - .02) discard; gl_FragColor.rgb += vec3(2.6, 1.3, .38) * (1. - smoothstep(0., .09, apart - uGone)) * step(.002, uGone);`;
  const crumble = (mat, key) => { mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, { uGone: uniforms.uGone, uNoise: uniforms.uNoise }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;').replace('#include <project_vertex>', '#include <project_vertex>\nvObj = transformed;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj; uniform float uGone; uniform sampler2D uNoise;').replace('#include <dithering_fragment>', APART); }; mat.customProgramCacheKey = () => key; return mat; };
  // The logo's polished faces are gently domed; bending the shading normal gives them their travelling highlights.
  const water = (mat, bend) => {
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj; varying vec3 vWorld;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvObj = transformed; vWorld = (modelMatrix * vec4(transformed, 1.)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vObj; varying vec3 vWorld; uniform float uWet, uClock, uSheen, uGone; uniform sampler2D uBeads, uNoise;`)
        .replace('#include <dithering_fragment>', APART)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float face = smoothstep(.9, .999, normal.z);
        vec3 bd = texture2D(uBeads, vObj.xy * 1.15 + vec2(0., uClock * .012)).rgb;
        float above = abs(vWorld.y);
        float film = texture2D(uNoise, vec2(vObj.x * 1.7, vObj.y * .32 + uClock * .55)).r - .5;
        float film2 = texture2D(uNoise, vec2(vObj.x * 3.1 + .3, vObj.y * .5 + uClock * .8)).g - .5;
        float sheet = uWet * exp(-above * .55);
        vec2 slope = vec2(film, film2) * .55 * sheet + (bd.rg - .502) * 2. * bd.b * uWet * .8;
        normal = normalize(normal + vec3(slope, 0.) + vec3(${bend}) * mix(.35, 1., face));`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, .06, uWet * .6);`);
    };
    mat.customProgramCacheKey = () => bend;   // each metal is its own shader
    return mat;
  };
  const gold = water(new THREE.MeshStandardMaterial({ color: new THREE.Color(1.0, .57, .15), metalness: 1, roughness: .15 }),
    '.10 * sin(vObj.y * 3.1 + uSheen), .16 * sin(vObj.x * 1.9 - vObj.y * 1.3 + uSheen), 0.');
  const champagne = water(new THREE.MeshStandardMaterial({ color: new THREE.Color(.74, .50, .245), metalness: 1, roughness: .27, envMapIntensity: .62 }),
    '.16 * sin(vObj.x * 2.2 + vObj.y * 3.4 + .4 + uSheen), mix(.05, -.004 + .085 * sin(vObj.y * 9.6 + vObj.x * 2.4 - 7.55 + uSheen), smoothstep(-.44, -.36, vObj.y + step(vObj.x, -.85))), 0.');
  const burgundy = water(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(.29, .0006, .012), metalness: .83, roughness: .28, clearcoat: .24, clearcoatRoughness: .10, emissive: new THREE.Color(.066, .0002, .004) }),
    '.12 * sin(vObj.x * 2.6 + uSheen), -.085 + .17 * cos((vObj.y - .07) * 7.4 + vObj.x * 1.5 + uSheen * .6), 0.');
  // the small lettering carries no beads or film: clean, evenly lit faces with a dark bronze edge
  const type = crumble(new THREE.MeshStandardMaterial({ color: new THREE.Color(1.0, .80, .46), metalness: .55, roughness: .42, envMapIntensity: .62, emissive: new THREE.Color(.34, .22, .085) }), 'type');
  const edge = crumble(new THREE.MeshStandardMaterial({ color: new THREE.Color(.22, .11, .035), metalness: 1, roughness: .35, envMapIntensity: .5 }), 'edge');
  const group = new THREE.Group();
  decode(buffer).forEach((geo, i) => group.add(new THREE.Mesh(geo, [gold, champagne, burgundy, type, edge][i])));
  // a soft shadow behind CORPORATION and the tagline, so they stay readable over bright water
  const P = new THREE.PlaneGeometry(820 * PX, 190 * PX), sh = new THREE.Mesh(P, new THREE.ShaderMaterial({ uniforms: { uMap: { value: shadow }, uGone: uniforms.uGone }, transparent: true, depthWrite: false, clipping: true,
    vertexShader: '#include <clipping_planes_pars_vertex>\nvarying vec2 vUv; void main(){ vUv = uv; vec4 mvPosition = modelViewMatrix * vec4(position, 1.);\n#include <clipping_planes_vertex>\n gl_Position = projectionMatrix * mvPosition; }',
    fragmentShader: '#include <clipping_planes_pars_fragment>\nuniform sampler2D uMap; uniform float uGone; varying vec2 vUv; void main(){\n#include <clipping_planes_fragment>\n gl_FragColor = vec4(.020, .010, .005, texture2D(uMap, vUv).r * .72 * (1. - uGone)); }' }));
  sh.position.set((710 - 713) * PX, (711 - 945) * PX, -.012); sh.renderOrder = -1; group.add(sh);
  group.traverse(o => { o.frustumCulled = false; });
  return { group, uniforms };
}
