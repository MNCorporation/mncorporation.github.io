import { World, loadImage } from './world.js';
import { unpack } from './emblem.js';
import { Bird, SPECIES, loadSpecies } from './bird.js';
import { Flight } from './flight.js';
import { sections, film, craft, services, gallery, shelf as kinds, shelfWords, flightTitle, process, letter as note, birdNote, sold, reviews, contact, gate, helper as answers, theme, rights } from './content.js';
import { ink, stroke, stamp, Easel } from './hand.js';
import { Sound } from './sound.js';
import { Shelf } from './shelf.js';
import { Lights } from './lights.js';
import { helper } from './helper.js';

const { gsap, ScrollTrigger } = window; gsap.registerPlugin(ScrollTrigger);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), smooth = x => x * x * (3 - 2 * x);
const store = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* private mode */ } } };
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// ---------------------------------------------------------------- content
$('#links').append(...sections.map(s => el('li', {}, el('a', { href: '#' + s.id, textContent: s.label }))));
const words = (text, tag = 'span', props = {}) => { const e = el(tag, props), t = text.split(' '); e.append(...t.flatMap((w, i) => { const s = el('span', { className: 'w', textContent: w }); s.style.setProperty('--j', i); return i ? [' ', s] : [s]; })); e.style.setProperty('--n', t.length); return e; };
$('#lead').replaceWith(words(film.lead, 'h2', { id: 'lead' })); $('#lead').dataset.way = 'wide';
const WAYS = ['rise', 'deep', 'turn', 'drop'];
$('#frames').append(...film.frames.map((f, i) => { const li = el('li', {}, el('strong', { textContent: f.word }), words(f.line, 'p')); li.dataset.way = WAYS[i % 4]; return li; }), (() => {
  const y = film.yours, box = el('input', { type: 'text', maxLength: 22, placeholder: y.ask, autocomplete: 'off', spellcheck: false }); box.setAttribute('aria-label', y.ask); box.id = 'yours';
  const li = el('li', {}, words(y.lead, 'p', { className: 'lead' }), el('strong', { textContent: y.word }), el('div', { className: 'ask' }, box, el('a', { className: 'btn solid', href: '#contact', textContent: y.act }))); li.dataset.way = 'deep'; return li; })());
const say = (id, text, way) => { const p = words(text, 'p', { className: 'say', id }); p.dataset.way = way; $('#' + id).replaceWith(p); };
$('#craft').textContent = craft.title; say('craftLine', craft.line, 'rise'); $('#gallery').textContent = gallery.title; say('galleryLine', gallery.line, 'deep'); $('#flightTitle').textContent = flightTitle;
$('#wheel').append(...services.map(([h, a, p, f]) => el('li', {}, el('div', {}, el('img', { src: 'assets/services/' + f, alt: '', width: 960, height: 960, loading: 'lazy' }), el('div', {}, el('h3', { textContent: h }), el('div', { className: 'under' }, el('p', { className: 'accent', textContent: a }), el('p', { className: 'more', textContent: p })))))));
const PLATES = [craft.image, ...services.map(s => s[3])], easel = new Easel($('#easel'), PLATES.map(f => ['assets/services/' + f, 'assets/sketch/' + f]));
$('.fix').append(stroke('strike')); $('#tell').append(ink(birdNote), stroke('arrow'));
{ const t = $('#letter .txt'); note.lines.forEach((l, i) => { const p = ink(l, 'p'); if (!i) p.classList.add('hail'); t.append(p); }); const g = ink(note.sign, 'p'), ps = ink(note.ps, 'p'); g.classList.add('sign'); ps.classList.add('ps'); t.append(g, ps); }
$('#dial textPath').textContent = 'MN Corporation  •  Elevate  •  Grow  •  Dominate  •  '.toUpperCase().repeat(2);
$('#ticks').innerHTML = Array.from({ length: services.length * 6 }, (_, i) => `<path ${i % 6 ? '' : 'class="b" '}d="M${i % 6 ? 484 : 474} 0H494" transform="rotate(${i * 60 / services.length})"/>`).join('');
$('#steps').append(...process.map(([n, a, p]) => el('li', {}, words(n, 'h3'), el('p', { className: 'accent', textContent: a }), el('p', { className: 'more', textContent: p }))));
const NODES = process.map((_, i) => [30 + i * 108, 20 + [6, -7, 4, -3, 7, -8][i % 6]]); $('#thread').innerHTML = `<polyline points="${NODES.map(q => q.join()).join(' ')}"/><polyline class="done" pathLength="1" points="${NODES.map(q => q.join()).join(' ')}"/>` + NODES.map(q => `<path d="M0-9L1.6-1.6 9 0 1.6 1.6 0 9-1.6 1.6-9 0-1.6-1.6Z" transform="translate(${q})"/>`).join('');
const ch = $('#channels');
const nice = n => '+' + n.replace(/^(91)(\d{5})(\d{5})$/, '$1 $2 $3'); if (contact.phone) ch.append(el('a', { className: 'btn solid', href: 'tel:+' + contact.phone, textContent: 'Call ' + nice(contact.phone) }));
if (contact.whatsapp) ch.append(el('a', { className: 'btn', href: 'https://wa.me/' + contact.whatsapp, target: '_blank', rel: 'noopener' }, el('span', { textContent: 'Write on\u00a0' }), 'WhatsApp'));
if (contact.email) ch.append(el('a', { className: 'btn', href: 'mailto:' + contact.email, textContent: contact.email }));
if (!ch.children.length) ch.append(el('p', { className: 'note', textContent: 'Placeholder: your WhatsApp number and email will appear here.' }));
$('#yr').textContent = new Date().getFullYear();

const WA = 'https://wa.me/' + contact.whatsapp, ICON = { phone: '<path d="M6.5 3.5h3l1.6 4.2-2 1.6a11 11 0 0 0 5.6 5.6l1.6-2 4.2 1.6v3a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z"/>', wa: '<path d="M4 20.2 5.2 16a8.3 8.3 0 1 1 3 2.9Z"/><path d="M8.7 11.9h.01M12 11.9h.01M15.3 11.9h.01" stroke-width="2.4"/>', mail: '<path d="M3.5 5.5h17v13h-17Z"/><path d="m4 6.2 8 6.6 8-6.6"/>' };
$('#reach').append(...[['phone', 'tel:+' + contact.phone, nice(contact.phone), 'Call ' + nice(contact.phone)], ['wa', WA, 'WhatsApp', 'Write to us on WhatsApp'], ['mail', 'mailto:' + contact.email, contact.email, 'Email ' + contact.email]].map(([k, href, t, say]) => { const a = el('a', { href, className: k, title: say, innerHTML: `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>` }, el('span', { textContent: t })); a.setAttribute('aria-label', say); if (k === 'wa') Object.assign(a, { target: '_blank', rel: 'noopener' }); return a; }));
$('#links').append(el('li', { className: 'in' }, el('a', { href: 'tel:+' + contact.phone, textContent: nice(contact.phone) }), el('a', { href: WA, target: '_blank', rel: 'noopener', textContent: 'WhatsApp' }), el('a', { href: 'mailto:' + contact.email, textContent: contact.email })));

const headline = (id, t) => { const h = $(id + ' .head'); h.replaceChildren(words(t.title, 'h2'), el('p', { className: 'accent', textContent: t.line })); h.dataset.way = 'rise'; };
headline('#sold', sold); headline('#reviews', reviews);
$('#prints').append(...sold.prints.map((p, i) => { const name = `Open the ${p.title} website in a new tab`.replace('the The', 'The'), a = el('a', { className: 'card', href: p.url, target: '_blank', rel: 'noopener' }, el('img', { src: 'assets/work/' + p.image, alt: '', width: 1280, height: 800, loading: 'lazy', decoding: 'async' }), el('div', { className: 'foot' }, el('h3', { textContent: p.title }), el('span', { textContent: p.kind }), el('p', { textContent: p.line }), el('b', { textContent: 'Open the website' })), stamp(i + 3)); a.setAttribute('aria-label', `${p.title}, sold. ${name}`); return el('li', {}, a); }));
$('#slips').append(...reviews.slips.map(q => { const li = el('li', {}, el('i', { className: 'peg' })); if (q.words) li.append(ink(q.words, 'blockquote')); else li.append(el('div', { className: 'blank' }, el('p', { textContent: `Placeholder: what ${q.from} says about us goes here, in their own words.`.replace('what The', 'what The') }))); li.append(el('p', { className: 'by' }, ...(q.who ? [el('b', { textContent: q.who }), ' '] : []), q.from)); li.dataset.rise = ''; return li; }));

// ---------------------------------------------------------------- loading, with real progress
const FILES = [['plate', innerWidth * devicePixelRatio < 1100 ? 'plate-m.webp' : 'plate.webp'], ['depth', 'plate-depth.png'], ['rocks', 'rocks.webp'], ['env', 'env.png'], ['emblem', 'emblem.json'], ['shadow', 'type-shadow.png']];
const NIGHT = [['night', innerWidth * devicePixelRatio < 1100 ? 'plate-night-m.webp' : 'plate-night.webp'], ['moon', 'moon.webp']]; let dark = root.classList.contains('dark');
const EXPECT = 3300000; let got = 0; const ring = $('#ring');
async function grab(name) {
  const r = await fetch('assets/' + name); if (!r.ok) throw new Error(name + ' ' + r.status); const rd = r.body.getReader(), parts = [];
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; ring.style.strokeDasharray = `${Math.min(97, got / EXPECT * 100)} 100`; } return new Blob(parts);
}

/** The opening, in screen-heights of scroll. The visitor's hand on the wheel is the clock. */
const ACT = { stir: [.06, .62], rise: [.42, 2.12], enter: [2.18, 2.98], hold: 3.42, done: 3.30 };
let PRE = calm.matches ? 0 : ACT.done, calledOut = false, flash = { v: 0 };
let world, bird, flight, W = innerWidth, H = innerHeight, stops = [], route = [], marks = {}, Y = scrollY, lastY = scrollY, region = 'home';
async function boot() {
  const chosen = SPECIES[store.get('mn-bird')] || SPECIES.hummingbird, a = {};
  const [, sp] = await Promise.all([Promise.all([...FILES, ...(dark ? NIGHT : [])].map(async ([k, f]) => { const b = await grab(f); a[k] = f.endsWith('.json') ? unpack(JSON.parse(await b.text())) : await loadImage(b); })), loadSpecies(chosen)]);
  const area = innerWidth * innerHeight, dpr = Math.min(devicePixelRatio || 1, 1.75, Math.sqrt((matchMedia('(pointer: coarse)').matches ? 1.7e6 : 3.1e6) / area)); world = new World($('#lake'), a, { dpr, dust: matchMedia('(pointer: coarse)').matches ? 7000 : 15000 });
  if (dark) { world.addNight(a); world.nite = 1; easel.night = true; } bird = new Bird($('#bird'), Math.min(devicePixelRatio || 1, 2)); bird.set(chosen, sp);
  flight = new Flight(bird, { heroPerch: () => world.em.group.visible && world.gone < .04 ? world.perch : null, holdHero, pen: penCue, ghost: ghostCue, headroom: () => world.narrow ? (innerWidth < 600 ? 66 : 24) : null, canLandHero: () => region !== 'journey' && region !== 'film' && world.s.lift > .97 && world.ey > 1, route: () => routeAt(Y), onTouch: (x, y, k) => world.touch(x, y, k) }); flight.still = calm.matches; if (store.get('mn-bird-off')) { flight.enabled = false; $('#birdOn').checked = false; root.classList.add('off'); }
  root.classList.toggle('film', !calm.matches); await Promise.all(['600 80px Cinzel', '400 40px Cinzel', '400 80px "Luxurious Script"', '400 30px Hand'].map(f => document.fonts?.load(f, 'MN your name').catch(() => 0))); await (document.fonts?.ready); ring.style.strokeDasharray = '100 100'; if (filmed()) world.addAscent(sp, chosen, matchMedia('(pointer: coarse)').matches ? 6000 : 13000); layout(); companions(); world.warm(); region = zone(); bird.pose.opacity = 1; bird.render(0); bird.pose.opacity = 0; bird.render(0); opening(); root.classList.add('ready'); last = performance.now(); requestAnimationFrame(tick); letter(); welcome(); setTimeout(() => easel.load(), 1200); setTimeout(() => shelf.warm(), 9000); if (!dark) setTimeout(() => evening().catch(() => { }), 5000);
  window.mn = { sound, shelf, lights, enter, theme: turn, world, bird, flight, frame, intro, get marks() { return marks; }, ACT, get region() { return region; } };          // for inspection in the console
}

// ---------------------------------------------------------------- the opening: light first, then the visitor's own scroll
let intro;
function opening() {
  intro = gsap.fromTo(world.s, { fade: 0 }, { fade: 1, duration: 2.4, ease: 'power2.out', paused: true }); if (calm.matches) intro.progress(1); else intro.play();
  world.s.lift = liftAt(scrollY); world.snap(); if (location.hash === '#contact') requestAnimationFrame(() => scrollTo({ top: marks.end, behavior: 'instant' }));
}
const filmed = () => root.classList.contains('film');
const zone = () => Y > marks.contact - .50 * H ? 'contact' : filmed() && Y > marks.about - .96 * H && Y < marks.services - .02 * H ? 'film' : Y > marks.about - .25 * H ? 'journey' : 'home';
/** How far the emblem has risen for a scroll position. Slow to break the surface, long to settle. */
function liftAt(y) {
  if (filmed() && y > marks.about - .96 * H && y < marks.services - .02 * H) return 1;
  if (y > marks.contact - .50 * H) return calm.matches ? 1 : liftEase((y - marks.contact + .30 * H) / (1.08 * H)); if (y > marks.about - .25 * H) return 0; if (calm.matches) return 1; return liftEase((y / H - ACT.rise[0]) / (ACT.rise[1] - ACT.rise[0]));
}
const liftEase = x => { x = clamp(x, 0, 1); return .45 * x + .55 * x * x * (3 - 2 * x); };
/** Scroll positions where the bird simply rests on the arrow and watches the visitor. */
const holdHero = () => region === 'home' ? calm.matches || (Y > (ACT.enter[1] - .04) * H && Y < ACT.hold * H) : region === 'contact' && world.s.lift > .97;
const headlineY = () => marks.about - 1.55 * H;
/** The gold's whole journey: every station it gathers at, in order. Two-line titles on narrow screens. */
const two = t => { const w = t.split(' '); let best = 1, d = 1e9; for (let i = 1; i < w.length; i++) { const e = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (e < d) { d = e; best = i; } } return w.slice(0, best).join(' ') + '\n' + w.slice(best).join(' '); };
const NAME = film.frames.length + 1, QUILL = NAME + 1, CRAFT = NAME + 2, RINGS = NAME + 3, HALL = NAME + 4, FRAMES = NAME + 5, LAKE = NAME + 6, TITLE = NAME + 7, SKY = NAME + 8, REVIEW = NAME + 10; let lettered = null, yourName = '';
function letter() {
  if (!filmed()) return; const n = lettered = world.narrow, W1 = (text, o = {}) => ({ kind: 'word', text, ...o });
  world.words.set([{ kind: 'emblem' }, ...film.frames.map(f => W1(f.word)), W1(yourName || film.yours.word), { kind: 'quill' }, W1(n ? two(craft.title) : craft.title, { face: 'script', order: 'write', how: 'write', tall: n ? 1.9 : 1.7, wide: n ? .92 : 1.12, rise: n ? .1 : .22 }), { kind: 'ring' },
    W1(n ? two(gallery.title) : gallery.title, { order: 'letters', how: 'lamps', tall: n ? 1.9 : 1, wide: n ? .97 : 1.08 }), { kind: 'frames' }, { kind: 'lake', how: 'hide' }, W1(two(flightTitle), { tall: n ? 1.7 : 1.62, wide: 1 }), { kind: 'sky' }, { kind: 'lake', how: 'hide' }, W1(n ? two(reviews.title) : reviews.title, { tall: n ? 1.7 : 1.1, wide: n ? 1.03 : 1.16 }), { kind: 'lake' }]).then(() => { if (lettered === n) { seat(); world.words.prime(); } });
}
/** Where the gold is for a scroll position: whole numbers are stations, fractions are gold in flight. */
function filmAt(y) { if (!filmed()) return 0; const c = marks.cues; if (y > marks.contact - .7 * H || y <= c[0][0]) return 0; let i = 0; while (i < c.length - 1 && y > c[i + 1][0]) i++; if (i === c.length - 1) return c[i][1]; const [a, p] = c[i], [b, q] = c[i + 1]; return p + (q - p) * clamp((y - a) / Math.max(1, b - a), 0, 1); }
/** The six steps of the idea, as a number from 0; far below zero while it has not begun. */
const ideaAt = y => filmed() ? (y - marks.night) / (.92 * H) : -9;
/** Which service is at the front of the wheel; it rests on each one before turning on. */
function wheelAt(y) { const a = marks.wheel, n = services.length - 1; if (y < a) return -1.5 * (1 - smooth(clamp((y - a + .45 * H) / (.45 * H), 0, 1))); const u = clamp((y - a) / (.72 * H), 0, n), i = Math.floor(u); return Math.min(n, i + smooth(clamp((u - i - .46) / .54, 0, 1))); }
/** Tell the lake how much room a word has, and where the ring, the picture frames and the bird of stars will stand. */
function seat() {
  if (!filmed()) return; const n = world.narrow, z = world.seatZ = world.D + marks.look.back, v = z * 2 * Math.tan(Math.PI / 12), lens = world.baseHs - .62, d = marks.dial, X = x => (x / W - .5) * v * world.A, Yw = (y, hs = marks.look.hs) => world.camH + (hs + lens - y / H) * v, half = v * world.A / 2;
  const cap = n ? .13 : .185, foot = marks.look.hs + lens + (world.camH - .085) / v, lead = $('#lead'), free = foot - (lead.offsetTop + lead.offsetHeight) / H - .028, tight = clamp(free / cap, .35, 1); world.words.stations.forEach((s, i) => { if (i > 0 && i <= NAME) s.tall = tight; });   // the words of the film keep clear of the line above them
  world.words.place((n ? .90 : .70) * v * world.A, cap * v, { ring: { x: X(d.x), y: Yw(d.y), r: d.r / H * v * .985 }, frames: marks.frames.map(f => ({ x: X(f.x), y: Yw(f.y), w: f.w / W * v * world.A, h: f.h / H * v, a: f.a })), half });
  { const b = world.words.box(REVIEW), top = b ? (marks.said.hs + lens - (b.y - world.camH) / v) * H : 0; if (b) $('#reviews').style.setProperty('--over', top - (n ? 16 : 26) + 'px'); $('#reviews').classList.toggle('close', !b || top < (n ? 150 : 128)); }
  const floor = Math.min(...steps.map(li => li.offsetTop)) / H, roof = .075, tallest = (floor - roof - .015) * v / 1390;                                                    // the great bird fits between the top of the screen and the text of its step
  world.ascent?.place({ x: n ? .12 : .1, y: Yw(Math.min(n ? .34 : .392, roof + (floor - roof) * .53) * H, marks.skyHs), z: 0 }, Math.min(.0030 * v / 7.29, half * 2 * .96 / 1230, tallest), z + 1.2, half);
}
/** Cues for the bird: the nib while it writes the heading; the moment it becomes a spark, and comes back out of the gold. */
function penCue() { if (!filmed() || region === 'home') return null; const q = world.s.film; if (q < QUILL - .5 || q > CRAFT - .002) return null; const p = q < QUILL ? world.words.pen(QUILL) : world.words.pen(q); if (!p) return null; const t = world.project({ x: p.x, y: p.y - world.ey, z: .1 }); return { x: t.x, y: t.y }; }
function ghostCue() { const p = ideaAt(Y); if (p < -.95 || p > 6.45) return null; const k = smooth(clamp((p + .95) / .5, 0, 1)) * (1 - smooth(clamp((p - 6.05) / .30, 0, 1))); return k > .001 ? { k, x: p < 2 ? W * .5 : p < 4.8 ? W * .60 : W + 170, y: p < 2 ? H * .20 : H * .34 } : null; }
// the emblem in the corner replays the whole opening when the visitor is already at the top: hands-free, until they scroll, tap or press a key
let replay = null; const takeOver = () => { replay?.kill(); replay = null; };
$('.brand').addEventListener('click', e => {
  if (!world || calm.matches || scrollY > 12 || !root.classList.contains('open')) return; e.preventDefault(); toggleMenu(false); takeOver();
  root.classList.remove('open'); calledOut = false; intro.restart(); const reel = { y: 0 }; replay = gsap.to(reel, { y: ACT.enter[1] + .2, duration: 14, delay: 1.2, ease: 'sine.inOut', onUpdate: () => scrollTo({ top: reel.y * H, behavior: 'instant' }), onComplete: () => { replay = null; } });
});
for (const t of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(t, takeOver, { passive: true });
$('#skip').addEventListener('click', () => scrollTo({ top: headlineY(), behavior: calm.matches ? 'auto' : 'smooth' }));

// ---------------------------------------------------------------- the journey: where camera, light and bird are for every scroll position
const top = q => { const r = $(q).getBoundingClientRect(); return r.top + scrollY; };
function layout() {
  W = innerWidth; H = innerHeight; world.resize(W, H); const n = world.narrow; flight.base = n ? .64 * clamp(H / 740, .72, 1) : clamp(H / 900, .74, 1.12); $('#home').style.height = (2.5 + PRE) * H + 'px'; const O = PRE * H;
  if (filmed()) { $('#services').style.height = (2.85 + services.length * .72 + .30) * H + 'px'; $('.hall').style.height = 2.15 * H + 'px'; $('#process').style.height = (2.10 + process.length * .92 + .15) * H + 'px'; marks.stand = H < 560 ? .47 : n ? .40 : .42; $('#reviews').style.height = (n ? 2.30 + (reviews.slips.length - 1) * .62 : 2.6) * H + 'px'; lights.layout(W, H, n, marks.stand * H); } shelf.layout(W, H, n);
  const dr = n ? Math.min(.41 * W, .235 * H) : Math.min(.405 * H, .235 * W), dial = marks.dial = n ? { x: W / 2, y: (H < 720 ? .318 : .335) * H, r: dr } : { x: Math.max(.265 * W, dr + 28), y: .535 * H, r: dr }, sv = $('#services').style; sv.setProperty('--r', dr + 'px'); sv.setProperty('--cx', dial.x + 'px'); sv.setProperty('--cy', dial.y + 'px'); dial.gap = n ? (H < 720 ? 18 : 26) : clamp(.035 * W, 26, 60); sv.setProperty('--room', (n ? W - 44 : W * .955 - dial.x - dr - dial.gap) + 'px'); root.classList.toggle('slim', n);
  marks = { dial, stand: marks.stand, ...Object.fromEntries(sections.map(s => [s.id, top('#' + s.id)])) }; marks.filmEnd = marks.about + $('#about').offsetHeight - H; marks.letter = top('#letter'); marks.reviews = top('#reviews'); marks.hang = top('.shelf'); marks.paneEnd = marks.letter - H; easel.resize((dr * 2 * .796) * Math.min(devicePixelRatio || 1, 2)); const { about: A, services: S, work: K, process: P, contact: C } = marks, end = document.documentElement.scrollHeight - H; marks.end = end;
  const side = n ? 0 : -world.A * world.D * .268 * .245 * 2, b = { x: 0, fly: 0, hs: .62, night: 0, dim: 1, sat: 1, tr: 1, tg: 1, tb: 1, dolly: 0, rocks: 1, shade: 0, flare: 1, back: 0, stars: 0, dark: 0 };
  // the emblem always stands clear above the text beneath it: measure the text, then place the camera
  const lens = world.baseHs - .62, K2 = 2 * Math.tan(Math.PI / 12), above = (sel, look, roof) => { const t = $(sel).offsetTop / H - .022, v0 = (world.D + look.back) * K2, foot = look.hs + lens + world.camH / v0; if (foot <= t && !(n && foot - 2.56 / v0 < roof)) return look; const v = clamp(2.56 / Math.max(.05, t - roof), v0, 2.56 / .13); return { ...look, back: v / K2 - world.D, hs: t - world.camH / v - lens }; };
  const look = { ...b, back: n ? 3.4 : 4.9, hs: n ? .392 : .378, shade: 1, dim: .94, rocks: .55 }, seatAt = Math.max(.12, (flight.base * 134 + (W < 600 ? 66 : 26)) / H), home = above('#home .hero', look, n ? .125 : .135), dusk = { ...b, x: n ? -1.6 : -3.0, fly: 1, night: .34, dim: .29, sat: .92, tr: 1.10, tg: .84, tb: .80, dolly: .22, rocks: 0, flare: .5 }, dark = { ...dusk, night: .92, dim: .27, tr: 1, tg: 1, tb: 1.06, dolly: .34, flare: .12 }, wine = { ...dusk, night: .42, dim: .28, tr: 1.32, tg: .66, tb: .66, sat: .85, dolly: .46, flare: .3 }, blue = { ...dusk, night: .8, dim: .36, tr: .92, tg: 1, tb: 1.10, sat: .9, dolly: .58, flare: .3 }, back = { ...home, dolly: .10, dim: .9, ...(n ? above('#contact .hero', { ...look, back: 4.5, hs: .352 }, Math.min(seatAt, $('#contact .hero').offsetTop / H - .19)) : (() => { const v = Math.max(world.D * K2, 5.96 / world.A); return { back: v / K2 - world.D, x: -world.A * v * .245, hs: .62 }; })()) }; if (n) Object.assign(back, { dolly: 0, dim: .9 });
  stops = [[0, b], [O + .16 * H, b], [O + .64 * H, home], [A - 1.02 * H, home], [A - .30 * H, dusk], [S - .9 * H, dusk], [S - .2 * H, dark], [K - .8 * H, dark], [K - .2 * H, wine], [P - .8 * H, wine], [P - .05 * H, blue], [C - 1.0 * H, blue], [C - .40 * H, { ...back, fly: 0, dim: .62, shade: 0 }], [C + .45 * H, { ...back, shade: .25 }], [C + .85 * H, back]];
  marks.look = look; marks.skyHs = n ? .60 : .655; marks.wheel = S + 1.85 * H; marks.night = P + 1.10 * H; const st = .92 * H, N0 = marks.night;
  if (filmed()) {
    const E = marks.filmEnd, F = (E - A) * .95 / (.95 * (NAME - 1) + .9), a = A - .07 * H, T = marks.hang; marks.frames = [shelf.seat()];
    marks.cues = [[A - .95 * H, 0], [a, 1], ...film.frames.flatMap((_, k) => [[a + (k + .48) * F, k + 1], [a + (k + 1) * F, k + 2]]), [E + .06 * H, NAME], [E + .60 * H, QUILL], [E + .72 * H, QUILL], [S + .84 * H, CRAFT], [S + 1.27 * H, CRAFT], [S + 1.85 * H, RINGS - .001], [S + 1.98 * H, RINGS - .001], [S + 2.0 * H, RINGS], [K - .72 * H, RINGS], [K + .80 * H, HALL], [K + 1.10 * H, HALL], [T - .02 * H, FRAMES - .001], [T + .03 * H, FRAMES - .001], [T + .04 * H, FRAMES], [T + .14 * H, FRAMES], [T + .52 * H, LAKE - .001], [T + .53 * H, LAKE], [P - .95 * H, LAKE], [P - .02 * H, TITLE], [P + .48 * H, TITLE], [P + 1.14 * H, SKY - .001], [P + 1.16 * H, SKY], [P + 1.17 * H, SKY + .5], [marks.reviews - .62 * H, SKY + .5], [marks.reviews - .61 * H, REVIEW - 1], [marks.reviews + .30 * H, REVIEW], [marks.paneEnd - .02 * H, REVIEW], [marks.paneEnd + .52 * H, REVIEW + 1]];
    const gilt = { ...look, shade: .80, dim: .52, night: .26, rocks: 0, flare: .8 }, still = o => ({ ...look, shade: 0, rocks: 0, flare: .3, ...o }), eve = still({ shade: .72, dim: .46, night: .44, flare: .5 }), low = still({ night: .90, dim: .25, flare: .08, tb: 1.06 }), hall = still({ dark: 1, dim: .9, shade: .25 }), ruby = still({ night: .42, dim: .28, tr: 1.32, tg: .66, tb: .66, sat: .85, dolly: .24 }), late = still({ stars: .55, dim: .82, shade: .60 }), sky = { ...late, hs: marks.skyHs, stars: 1, dim: .95, shade: .70, flare: 1 }, dawn = { ...sky, stars: 0, dim: 1, shade: .62, flare: 1.25 }, hush = { ...dawn, dim: .50, night: .30, flare: .7, shade: .8 }, said = marks.said = still({ hs: marks.stand - (world.baseHs - .62) - (world.camH - .085) / ((world.D + look.back) * 2 * Math.tan(Math.PI / 12)), dim: .58, night: .24, shade: .62, flare: .6 });
    stops.splice(4, 8, [A - .16 * H, gilt], [E, gilt], [S - .10 * H, eve], [S + 1.30 * H, eve], [S + 1.95 * H, low], [K - 1.0 * H, { ...low, dolly: .30 }], [K - .55 * H, hall], [K + .10 * H, hall], [K + .85 * H, { ...hall, dark: .93 }], [K + 1.10 * H, { ...hall, dark: .93 }], [T, ruby], [T + .80 * H, { ...ruby, dolly: .30 }], [P - .35 * H, late], [P + .45 * H, late], [N0, sky], [N0 + 4.2 * st, sky], [N0 + 5.45 * st, dawn], [marks.sold - .62 * H, dawn], [marks.sold - .05 * H, hush], [marks.reviews - .80 * H, hush], [marks.reviews - .16 * H, said], [marks.paneEnd + .12 * H, said], [marks.letter - .05 * H, dawn], [C - .98 * H, dawn]); if (lettered !== null && lettered !== n) letter(); seat();
  }
  // bird waypoints: scroll, x, y (viewport fractions), size, may rest, face
  const w = (y, x, v, size = 1, rest = false, face = 0) => ({ y, x: x * W, v: v * H, size, rest, face }), hang = [], F0 = filmed();
  if (F0) { const T = marks.hang, q = shelf.seat(), air = shelf.airy(), [x, v] = n ? [air ? .84 : 1.35, Math.max(.16, (q.y - q.h / 2) / H - .07)] : [clamp(.5 + 400 / W, .70, .86), .60]; hang.push(w(T - .10 * H, x, v, n ? .9 : 1, true, -1), w(T + .40 * H, x, v, n ? .9 : 1, true, -1), w(T + .90 * H, x, v, n ? .9 : 1, true, -1)); }
  const reel = [], turn = [], F = filmed() ? (marks.filmEnd - A) * .95 / (.95 * film.frames.length + .9) : 0; if (F) for (let k = 0; k <= film.frames.length; k++) { const y = A + k * F, side = k % 2; reel.push(n ? w(y, side ? (W < 520 ? .15 : .08) : (W < 520 ? .85 : .92), .145, .95, true, side ? 1 : -1) : w(y, side ? .09 : .91, .36, 1.05, true, side ? 1 : -1), n ? w(y + .74 * F, .5, .24, 1.3) : w(y + .74 * F, side ? .40 : .60, .22, 1.45)); }
  if (F) { for (let k = 0; k < services.length; k += 2) turn.push(n ? w(marks.wheel + k * .72 * H, .86, .12, 1, false, -1) : w(marks.wheel + k * .72 * H, .91, k % 4 ? .22 : .28, 1.05, false, -1)); turn.push(w(K - .45 * H, .16, .34, 1.3), w(K + .2 * H, n ? .84 : .90, n ? .15 : .30, 1, false, -1), w(K + .95 * H, n ? .84 : .90, n ? .15 : .34, 1, true, -1)); } else turn.push(w(S, n ? .87 : .8, .2, 1, true));
  const upward = F ? [w(P - .55 * H, .22, .30, 1.25), w(P + .05 * H, n ? .84 : .89, n ? .14 : .30, 1, true, -1), w(P + .5 * H, .60, .24, 1.1), w(N0 + 4.6 * st, .60, .34, 1.1), w(N0 + 5.2 * st, .74, .26, 1.25), w(N0 + 6 * st, .30, .22, 1.1), ...(n ? [w(marks.sold - .2 * H, .85, .115, .92, true, -1), w(marks.sold + .5 * H, .84, .13, .95, true, -1), w(marks.sold + 1.6 * H, .18, .14, 1, true, 1), w(marks.reviews - .55 * H, .84, .13, 1, true, -1), w(marks.reviews - .10 * H, 1.35, .2, 1), w(marks.letter - .9 * H, 1.35, .2, 1), w(marks.letter - .5 * H, .84, .14, 1, true, -1), w(marks.letter + .02 * H, 1.35, .24, 1.1), w(marks.letter + 1.05 * H, 1.35, .30, 1.1), w(marks.letter + 1.35 * H, .16, .20, 1, true, 1)] : [w(marks.sold - .1 * H, .86, .24, 1.1, true, -1), w(marks.sold + 1.0 * H, .915, .30, 1, true, -1), w(marks.sold + 2.1 * H, .085, .26, 1.05, true, 1), w(marks.reviews - .6 * H, .10, .30, 1.1, true, 1), w(marks.reviews + .05 * H, .93, .60, 1, false, -1), w(marks.reviews + 1.0 * H, .93, .56, 1, false, -1), w(marks.reviews + 1.6 * H, .945, .62, 1, false, -1), w(marks.letter - .8 * H, .945, .60, 1, false, -1), w(marks.letter - .3 * H, .87, .22, 1, true, -1), w(marks.letter + .3 * H, .87, .34, 1, true, -1), w(marks.letter + .85 * H, .88, .30, 1, true, -1), w(marks.letter + 1.3 * H, .16, .34, 1.15, true, 1)])] : [];
  route = n ? [w(0, .62, .26), w(O, .62, .26), w(O + .6 * H, .80, .19, 1), w(A - .95 * H, .74, .22, 1), ...reel, ...turn, ...hang, ...upward, w(C - .1 * H, .30, .34, 1.1), w(end, .30, .20, 1)]
    : [w(0, .60, .24), w(O, .60, .24), w(O + .45 * H, .62, .22, 1.05), w(O + .95 * H, .69, .27, 1.05, false, -1), w(A - .95 * H, .68, .25, 1, false, -1), w(A - .5 * H, .34, .22, 1.4), ...reel, ...turn, ...hang, ...upward, w(C - .25 * H, .40, .28, 1.3), w(C + .1 * H, .50, .38, 1, false, 1), w(end, .54, .30, 1, false, 1)];
  route.sort((p, q) => p.y - q.y); ScrollTrigger.refresh();
}
function between(list, y, key) { let i = 0; while (i < list.length - 2 && y > key(list[i + 1])) i++; const a = list[i], b = list[i + 1], h = Math.max(1, key(b) - key(a)); return [i, clamp((y - key(a)) / h, 0, 1)]; }
function routeAt(y) {
  const [i, k] = between(route, y, r => r.y), P = j => route[clamp(j, 0, route.length - 1)], cr = f => { const p0 = f(P(i - 1)), p1 = f(P(i)), p2 = f(P(i + 1)), p3 = f(P(i + 2)); return .5 * (2 * p1 + (p2 - p0) * k + (2 * p0 - 5 * p1 + 4 * p2 - p3) * k * k + (3 * p1 - p0 - 3 * p2 + p3) * k ** 3); }, near = k < .5 ? P(i) : P(i + 1); return { x: cr(r => r.x), y: clamp(cr(r => r.v), 100, H - 90), size: cr(r => r.size), rest: near.rest, face: near.face };
}

// ---------------------------------------------------------------- every frame
let last = 0, slow = 0, odd = 0, shown = -1, frameNo = 0, way = 0; const shade = $('#shade'), mouse = { x: 0, y: 0, px: 0, py: 0 };
function frame(dt) {
  dt = Math.max(dt, .001);
  const y = scrollY, s = world.s; Y += (y - Y) * (1 - Math.exp(-dt / .11)); if (Math.abs(y - lastY) > .01) { flight.scrolled(y - lastY); lastY = y; }
  const [i, k0] = between(stops, Y, r => r[0]), k = smooth(k0), a = stops[i][1], b = stops[i + 1][1]; for (const q in a) { const v = a[q] + (b[q] - a[q]) * k; if (q === 'fly') s.fly = v; else if (q === 'shade') shade.style.opacity = v.toFixed(3); else s[q] = v; }
  if (world.nite > 0 && world.nightReady) { const N = world.nite, m = (p, q) => p + (q - p) * N; s.dim = m(s.dim, .62 + s.dim * .50); s.night *= 1 - .8 * N; s.sat = m(s.sat, 1); s.flare *= 1 - .3 * N; for (const c of ['tr', 'tg', 'tb']) s[c] = m(s[c], 1 + (s[c] - 1) * .55); }
  if (calm.matches) $('#home .hero').style.opacity = region === 'home' ? clamp(+shade.style.opacity * 1.5 - .4, 0, 1) : 0;
  s.px += (mouse.px + sway(world.time) - s.px) * (1 - Math.exp(-dt / .5)); s.py += (mouse.py - s.py) * (1 - Math.exp(-dt / .5));
  // scroll sets the scene; the lake, the falling water and the bird live in real time inside it
  const now = zone(), v = Y / H; if (now !== region) { const from = region; region = now; s.lift = liftAt(Y); if (now === 'journey' || from === 'journey') world.snap(); }
  s.lift = liftAt(Y); const pre = region === 'home' && !calm.matches ? clamp((v - ACT.stir[0]) / (ACT.stir[1] - ACT.stir[0]), 0, 1) : region === 'contact' && !calm.matches ? clamp((Y - marks.contact + .50 * H) / (.4 * H), 0, 1) : 0;
  s.stir = region === 'journey' ? 0 : pre * clamp(1 - s.lift * 5, 0, 1); s.glow = region === 'journey' ? 0 : s.lift > 0 ? .05 + .95 * (1 - s.lift) ** 1.5 * (s.lift < .02 ? smooth(pre) : 1) : smooth(pre); s.hush = region === 'journey' ? 0 : smooth(clamp(s.lift * 1.35, 0, 1));
  const far = region === 'home' && !calm.matches ? 1 - smooth(clamp(v / ACT.rise[1], 0, 1)) : 0; s.z = 3.4 * far; s.y = .30 * far;
  if (s.lift > .985 && world.ey > 1.12 && !flash.on) { flash.on = true; if (region !== 'journey') gsap.timeline().to(flash, { v: 1, duration: .42, ease: 'power3.out' }).to(flash, { v: 0, duration: 1.8, ease: 'power2.out' }); } else if (s.lift < .8) flash.on = false;
  s.glint = region === 'journey' ? 0 : flash.v + (s.lift > .97 ? .08 + .30 * Math.max(0, Math.sin(world.time * .42)) ** 24 : 0);
  if (!calledOut && root.classList.contains('ready') && (calm.matches || Y > ACT.rise[1] * H)) { calledOut = true; root.classList.add('open'); }
  root.classList.toggle('top', y < .10 * H); root.classList.toggle('playing', !calledOut);

  s.film = filmAt(Y); s.shift = 0; const idea = ideaAt(Y); s.idea = idea > -.05 && idea < 7.4 ? idea : -9; s.flock = s.idea > 0 ? Math.max(0, (idea - 4.66) / 1.30) : 0;
  if (world.words.group.visible && region !== 'home') s.glow = .08 + .34 * Math.sin(Math.PI * (s.film % 1)); else if (s.idea > 0) s.glow = .42 * world.ascent.power + .22 * smooth(clamp((idea - 2.3) / .8, 0, 1)) * (1 - smooth(clamp((idea - 4.2) / .5, 0, 1))) + .5 * smooth(clamp((idea - 4.7) / .5, 0, 1)) * (1 - smooth(clamp((idea - 5.5) / .6, 0, 1))); if (filmed()) { stageCraft(s.film); pile(); } easel.tick(dt);
  // the bird's cues
  way += (clamp((v - ACT.enter[0]) / (ACT.enter[1] - ACT.enter[0]), -.05, 1.02) - way) * (1 - Math.exp(-dt / .16)); const on = flight.enabled && !flight.still;
  if (on && region === 'home') {
    if (Y < ACT.hold * H) { if (way > 0 && way < .97 && !['intro', 'leave'].includes(flight.state)) flight.enter(); else if (way >= .97 && ['journey', 'follow'].includes(flight.state) && world.ey > 1) { flight.perch = { hero: true }; flight.settling = false; flight.go('land'); } else if (way >= .97 && flight.state === 'hidden') flight.enter(); }
    else if (flight.state === 'hidden') { flight.setEnabled(true); } else if (flight.state === 'intro' || (flight.state === 'land' && flight.perch?.hero && flight.energy > .2)) { flight.perch = null; flight.go('journey'); }
  } else if (on && flight.state === 'hidden') flight.setEnabled(true);
  else if (on && region === 'contact' && s.lift > .985 && world.ey > 1.12 && flight.energy < .12 && (flight.state === 'journey' || (flight.state === 'follow' && flight.t - flight.m.last > 1.4))) { flight.perch = { hero: true }; flight.settling = false; flight.go('land'); }
  if (flight.still && flight.enabled) { if (region === 'journey') { bird.pose.opacity = 0; flight.state = 'hidden'; } else if (flight.state !== 'perched') flight.settle(); }


  root.classList.toggle('deep', region === 'journey'); root.classList.toggle('closing', region === 'contact');
  shelf.tick(dt, filmed() ? Y > marks.hang - .03 * H && Y < marks.hang + .985 * H : inView($('#shelf')), filmed() && Y < marks.hang + .45 * H);
  if (flight.still && Math.abs(y - (frame.y ?? -1)) < .5 && frame.n > 8 && !flash.v) { flight.update(dt); bird.render(0); return; } frame.n = Math.abs(y - (frame.y ?? -1)) < .5 ? (frame.n || 0) + 1 : 0; frame.y = y;        // reduced motion: a still lake
  const quiet = region === 'journey' && !world.words.group.visible && s.idea < 0; const drawn = !quiet || (odd = !odd); if (drawn) world.render(quiet ? dt * 2 : dt); if (filmed()) pane(dt, y);
  flight.update(dt, way >= 1 ? 1 : way); const L = bird.light, d = s.night * .62 + (1 - s.dim) * .22; L.key.setRGB(1.35 - d * .55, 1.12 - d * .34, .86 + d * .06); L.fill.setRGB(.86 - d * .42, .84 - d * .36, .92 - d * .22); L.rim.setRGB(2.3 - d * .9, 1.35 - d * .3, .62 + d * .3); if (world.nite > 0) { const N = world.nite, m = (c, r, g, b, k) => c.setRGB(c.r + (r - c.r) * k, c.g + (g - c.g) * k, c.b + (b - c.b) * k); m(L.key, .74, .84, 1.08, .8 * N); m(L.fill, .40, .46, .66, .8 * N); m(L.rim, 1.15, 1.4, 2.1, .75 * N); } bird.render(dt);
  sound.update(dt, { lift: region === 'home' || region === 'contact' ? s.lift : 0, stir: s.stir, bird: flight.enabled && flight.state !== 'hidden' && flight.state !== 'perched' ? bird.pose.opacity * (1 - (flight.fold || 0)) : 0, fast: Math.hypot(flight.v.x, flight.v.y), pan: flight.p.x / W * 2 - 1, size: flight.size, night: Math.max(world.nite, smooth(clamp((s.stars - .5) / .5, 0, 1))), great: s.idea > 0 ? world.ascent.wings : null, flock: s.idea > 0 ? clamp(s.flock * 3, 0, 1) * (1 - smooth(clamp((s.idea - 6) / 1.3, 0, 1))) : 0 });
}
/** Everything on the page that answers the golden words and the wheel. */
let onFrame = 0, onServ = -2; const lis = $$('#frames li'), spokes = $$('#wheel li'), tell = $('#tell'), sig = $('.sig'), ledge = $('#ledge'), dialEl = $('#dial'), orbit = $('#dial svg>g');
const steps = $$('#steps li'), done = $('#thread .done'), sayCraft = $('#craftLine'), sayHall = $('#galleryLine'), svc = $('#services'), lead = $('#lead'); let onStep = -1;
function stageCraft(q) {
  const s = world.s, k = Math.round(q), near = Math.abs(q - k), now = near < .17 && k >= 1 && k <= lis.length ? k : 0; if (now !== onFrame) { onFrame = now; lis.forEach((li, i) => li.classList.toggle('on', i + 1 === now)); }
  lead.classList.toggle('on', q > .70 && q < lis.length - .55); sayCraft.classList.toggle('on', q > CRAFT - .06 && q < CRAFT + .10); sayHall.classList.toggle('on', q > HALL - .05 && q < HALL + .12);
  const b = near < .03 && k !== CRAFT && region !== 'home' && world.words.box(k); if (b) { const p = world.project({ x: -b.x, y: b.y - world.ey, z: 0 }), r = world.project({ x: b.x, y: b.y - world.ey, z: 0 }); Object.assign(ledge.style, { display: 'block', left: p.x + 'px', top: p.y + 'px', width: r.x - p.x + 'px' }); } else ledge.style.display = 'none';
  if (region === 'home') sig.style.setProperty('--sx', s.px.toFixed(3));
  const p = ideaAt(Y), f = p - Math.floor(p), step = p > 0 && Y < marks.sold - .9 * H && f > .09 && (f < .93 || p > process.length - 1) ? Math.min(process.length - 1, Math.floor(p)) : -1; if (step !== onStep) { onStep = step; steps.forEach((li, i) => li.classList.toggle('on', i === step)); }
  if (p > -1 && p < 8) { $('#process').classList.toggle('lit', p > -.05); done.style.strokeDashoffset = 1 - clamp(p / (process.length - 1), 0, 1); $$('#thread path').forEach((e, i) => e.classList.toggle('on', p > i - .02)); }
  tell.classList.toggle('on', region === 'home' && Y > (PRE + .6) * H && Y < marks.about - 1.12 * H);
  const S = marks.services, up = Y > S + .9 * H && Y < marks.work + .1 * H; svc.classList.toggle('lit', Y > S + 1.80 * H); if (!up) { if (Y < S + H) spokes.forEach(li => { li.style.visibility = 'hidden'; }); return; } dialEl.style.setProperty('--sx', s.px.toFixed(3)); dialEl.style.setProperty('--sy', s.py.toFixed(3));
  const v = wheelAt(Y), at = v < -.30 ? -1 : clamp(Math.round(v), 0, spokes.length - 1), { x, y, r, gap } = marks.dial, slim = world.narrow; dialEl.style.setProperty('--turn', (v * 24).toFixed(2) + 'deg'); orbit.setAttribute('transform', `rotate(${(-v * 360 / spokes.length).toFixed(2)})`);
  spokes.forEach((li, i) => { const d = i - v, a = Math.abs(d), show = a < 2.4 && Y > marks.wheel - .45 * H; li.style.visibility = show ? 'visible' : 'hidden'; if (!show) return; li.style.opacity = (a < .5 ? 1 - a * .5 : Math.max(0, .75 - (a - .5) * (slim ? 1.3 : .62))).toFixed(3); const z = (1 - .2 * Math.min(1, a)).toFixed(3); li.style.transform = slim ? `translate(${x}px,${y}px) rotate(${(-d * 72).toFixed(2)}deg) translateY(${(r + gap).toFixed(1)}px) scale(${z})` : `translate(${x}px,${y}px) rotate(${(d * 29).toFixed(2)}deg) translateX(${(r + gap).toFixed(1)}px) scale(${z})`; });
  if (at !== onServ) { easel.show(at + 1); spokes.forEach((li, i) => { li.classList.toggle('on', i === at); const h = li.querySelector('h3'); if (i === at && !slim) h.dataset.perch = '.5'; else delete h.dataset.perch; }); onServ = at; }
}
/** Under the golden "Customer reviews": the wire of lights and the slips. */
let paneY = 0;
function pane(dt, y) {
  const n = world.narrow, u = (Y - marks.reviews) / H, E = (marks.paneEnd - marks.reviews) / H, push = clamp((y - paneY) / H * 34, -7, 7), q = world.s.film; paneY = y; $('#reviews .stage').classList.toggle('clear', q > REVIEW - .08 && q < REVIEW + .14); const gone = u < -.2 || u > E + 1.1; if (gone && !lights.busy) return;
  lights.busy = !gone; lights.draw(dt, gone ? { wire: 0, push: 0, pull: 0, top: 0 } : { wire: clamp((u - .36) / .54, 0, 1), push, pull: n ? smooth(clamp((u - .98) / Math.max(.1, E - 1.06), 0, 1)) : 0, top: Math.max(0, marks.reviews - y) });
}
const inView = e => { const r = e.getBoundingClientRect(); return r.bottom > innerHeight * .25 && r.top < innerHeight * .75; };
/** The sold websites: prints dropped one over another, each stamped as it settles. */
const prints = $$('#prints li');
function pile() {
  if (Y < marks.sold - H || Y > marks.letter) return; prints.forEach((li, i) => { const r = li.getBoundingClientRect(), d = clamp((r.top - (li.rest ??= parseFloat(getComputedStyle(li).top) || 0)) / H, 0, 1), side = i % 2 ? 1 : -1; li.style.setProperty('--d', (d * side).toFixed(4)); const down = d < .05 && r.top < H * .6; if (down !== !!li.down) { li.down = down; li.classList.toggle('done', down); if (down) setTimeout(() => sound.hit('stamp', .55), 190); } });
}
let typing; $('#yours').addEventListener('input', e => { clearTimeout(typing); typing = setTimeout(() => { yourName = e.target.value.trim(); const t = yourName || film.yours.word; world?.words.rename(NAME, t); lis.at(-1).querySelector('strong').textContent = t; }, 240); });
$('#yours').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
function tick(now) {
  requestAnimationFrame(tick); if (window.mn?.hold) return; const ms = now - last; last = now; if (document.hidden) return; frame(Math.min(ms / 1000, .05));
  if (++frameNo > 40 && ms < 200) { slow = slow * .96 + ms * .04; if (slow > 25 && world.dpr > .62) { world.dpr = Math.max(.6, world.dpr * .82); world.resize(W, H); slow = 14; frameNo = 0; } }                                        // step resolution down before motion ever stutters
}

// ---------------------------------------------------------------- visitor input
addEventListener('pointermove', e => { if (!flight || e.pointerType === 'touch') return; mouse.px = (e.clientX / W - .5) * 2; mouse.py = (e.clientY / H - .5) * 2; flight.pointer(e.clientX, e.clientY, false); if (region !== 'journey' && Math.hypot(e.movementX, e.movementY) > 5) world.touch(e.clientX, e.clientY, .0045); }, { passive: true });
addEventListener('click', e => { if (!flight || e.target.closest('#companion,#nav,#cord,#helper')) return; if (e.pointerType === 'touch') flight.pointer(e.clientX, e.clientY, true); if (region !== 'journey') world.touch(e.clientX, e.clientY, .03); });
let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (world && (innerWidth !== W || Math.abs(innerHeight - H) > 130)) layout(); }, 160); });
$('#menu').addEventListener('click', () => toggleMenu()); $('#links').addEventListener('click', () => toggleMenu(false));
// the emblem needs its scroll distance to rise, so links to the closing scene lead to its end
// long jumps pass behind a curtain and arrive where the heading of that part stands complete
const landing = id => id === 'contact' ? marks.end : id === 'home' ? 0 : (marks[id] ?? 0) + (filmed() ? { services: 1.02, work: .95, process: .22 }[id] || 0 : 0) * H;
function leap(top) { if (calm.matches || Math.abs(top - scrollY) < 2.2 * H) return scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' }); const c = $('#curtain'); c.classList.add('on'); clearTimeout(c.t); c.t = setTimeout(() => { scrollTo({ top, behavior: 'instant' }); Y = top; c.t = setTimeout(() => c.classList.remove('on'), 380); }, 430); }
addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || !world || e.defaultPrevented || a.classList.contains('skip')) return; const id = a.hash.slice(1); if (!sections.some(s => s.id === id)) return; e.preventDefault(); leap(landing(id)); });
function toggleMenu(on = !root.classList.contains('menu')) { root.classList.toggle('menu', on); $('#menu').setAttribute('aria-expanded', on); $('#menu span').textContent = on ? 'Close' : 'Menu'; document.body.style.overflow = on ? 'hidden' : ''; }

// ---------------------------------------------------------------- type and navigation
/** Nobody holds a camera perfectly still. */
const sway = t => .085 * Math.sin(t * .31) + .045 * Math.sin(t * .83 + 2) + .012 * Math.sin(t * 2.7);
function reveals() {
  const lines = (box, trigger, start, toggle) => { if (calm.matches) return; const h = $$(box + ' .ln>span'), rest = $$(box + ' .hero>p,' + box + ' .act'), pen = $$(box + ' .sig'), cut = $$(box + ' .fix path'); gsap.set(h, { yPercent: 112 }); gsap.set(rest, { opacity: 0, y: 22 }); if (pen.length) { gsap.set(pen, { '--w': 0 }); gsap.set(cut, { strokeDashoffset: 1 }); } gsap.timeline({ scrollTrigger: { trigger, start, toggleActions: toggle } }).to(h, { yPercent: 0, duration: 1.35, stagger: .13, ease: 'expo.out' }).to(cut.length ? cut : { n: 0 }, { ...(cut.length ? { strokeDashoffset: 0 } : { n: 1 }), duration: cut.length ? .5 : .01, stagger: .1, ease: 'power2.inOut' }, cut.length ? '-=.2' : '-=.75').to(pen.length ? pen : { n: 0 }, { ...(pen.length ? { '--w': 1 } : { n: 1 }), duration: pen.length ? 1.5 : .01, ease: 'power1.inOut' }, cut.length ? '+=.1' : '<').to(rest, { opacity: 1, y: 0, duration: 1, stagger: .14, ease: 'power3.out' }, '-=.85'); };
  lines('#home', '#home', () => 'top+=' + innerHeight * (PRE + .52) + ' top', 'play none none reverse'); lines('#contact', '#contact', () => 'top+=' + innerHeight * .58 + ' top', 'play none none reverse');
  if (!calm.matches) gsap.to('#home .hero', { opacity: 0, y: -24, ease: 'none', scrollTrigger: { trigger: '#home', start: () => 'bottom-=' + innerHeight * 1.24 + ' top', end: () => 'bottom-=' + innerHeight * .96 + ' top', scrub: true } });
  // the letter comes down the way paper does, and is written while you read
  if (!calm.matches) gsap.fromTo('#letter .sheet', { rotate: -13, x: () => -innerWidth * .10, y: () => -innerHeight * .16, rotationX: 34, transformPerspective: 1100 }, { rotate: -1.6, x: 0, y: 0, rotationX: 0, ease: 'sine.out', scrollTrigger: { trigger: '#letter .sheet', start: 'top 105%', end: 'top 22%', scrub: .8 } });
  $$('#letter .ink').forEach(e => ScrollTrigger.create({ trigger: e, start: 'top 84%', onEnter: () => e.classList.add('on'), onLeaveBack: () => e.classList.remove('on') }));
  $$('.head').forEach(e => ScrollTrigger.create({ trigger: e.firstElementChild, start: 'top 82%', onEnter: () => e.classList.add('on'), onLeaveBack: () => e.classList.remove('on') }));
  $$('[data-rise]').forEach(e => ScrollTrigger.create({ trigger: e, start: 'top 88%', onEnter: () => e.classList.add('in'), onLeaveBack: () => e.classList.remove('in') }));
  ScrollTrigger.create({ start: () => innerHeight * (PRE + .25), end: 9e7, toggleClass: { targets: root, className: 'away' } });
  sections.forEach(s => ScrollTrigger.create({ trigger: '#' + s.id, start: 'top 45%', endTrigger: s.id === 'sold' ? '#letter' : '#' + s.id, end: 'bottom 45%', onToggle: t => { if (t.isActive) $$('#links a').forEach(a => a.hash === '#' + s.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); } }));
}

// ---------------------------------------------------------------- sound: browsers only allow it after a tap, so the first tap anywhere starts it, and the button turns it off
const sound = new Sound('assets/sound/');
{ const b = $('#sound'), mark = () => { b.setAttribute('aria-pressed', sound.on); b.setAttribute('aria-label', sound.on ? 'Turn sound off' : 'Turn sound on'); b.classList.toggle('told', sound.on || store.get('mn-quiet') === '1'); };
  b.addEventListener('click', async () => { await sound.set(!sound.on); store.set('mn-quiet', sound.on ? '' : '1'); mark(); });
  const first = e => { if (e.target.closest?.('#sound') || sound.on) return off(); if (e.target.closest?.('#gate')) return; if (store.get('mn-quiet') === '1' || calm.matches) return off(); sound.set(true).then(mark); off(); }, off = () => removeEventListener('click', first, true); addEventListener('click', first, true); document.addEventListener('visibilitychange', () => sound.rest(document.hidden)); mark(); sound.mark = mark; }

/** The way in: one press, so that the browser lets the water be heard. Not for people who came by a link to one part, or who asked for no motion. */
function welcome() {
  const g = $('#gate'); $('#gateLine').textContent = gate.line; $('#enter').textContent = gate.yes; $('#quiet').textContent = gate.no; if (calm.matches || location.hash || scrollY > .3 * H) return; sound.warm(); g.hidden = false; root.classList.add('gated'); requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add('on'))); setTimeout(() => $('#enter').focus({ preventScroll: true, focusVisible: false }), 700);
  $('#enter').addEventListener('click', () => enter(true)); $('#quiet').addEventListener('click', () => enter(false));
}
function enter(loud) {
  const g = $('#gate'); if (!root.classList.contains('gated')) return; root.classList.remove('gated'); g.classList.remove('on'); g.classList.add('off'); setTimeout(() => { g.hidden = true; }, 1100); store.set('mn-quiet', loud ? '' : '1'); if (loud) { sound.set(true).then(() => sound.mark()); sound.first('drop'); } else sound.mark(); world.touch(W / 2, H * .62, .05); setTimeout(() => world.touch(W * .47, H * .66, .02), 240);
}
/** Day and night. The night's photograph arrives a few seconds after the page, so that pulling the cord answers at once. */
let nights; const evening = () => nights ??= Promise.all(NIGHT.map(async ([k, f]) => { const r = await fetch('assets/' + f); if (!r.ok) throw new Error(f + ' ' + r.status); return [k, await loadImage(await r.blob())]; })).then(q => { world.addNight(Object.fromEntries(q)); }).catch(e => { nights = null; throw e; });
async function turn(on = !dark, loud) {
  dark = on; root.classList.toggle('dark', on); label(); try { localStorage.setItem('mn-theme', on ? 'dark' : 'light'); } catch { /* private mode */ } if (loud) sound.hit('glow', .4, on ? .75 : 1.25); easel.night = on; easel.dirty = true; if (!world) return;
  if (on) { try { await evening(); } catch { return; } if (!dark) return; } frame.n = 0; gsap.killTweensOf(world, 'nite'); if (calm.matches) { world.nite = on ? 1 : 0; frame.y = -1; frame.n = 0; return; } gsap.to(world, { nite: on ? 1 : 0, duration: 2.6, ease: 'sine.inOut' });
}
const cord = $('#cord'), label = () => { const i = dark ? 1 : 0; cord.setAttribute('aria-checked', dark); cord.setAttribute('aria-label', theme.say[0]); cord.title = theme.say[i]; cord.querySelector('span').textContent = theme.label[i]; $('meta[name=theme-color]').content = dark ? '#050810' : '#090B10'; const m = $('#links .night'); if (m) m.textContent = theme.say[i]; };
{ const m = el('button', { type: 'button', className: 'night' }); m.addEventListener('click', () => { turn(undefined, true); toggleMenu(false); }); $('#links .in').prepend(m); label();
  // a lamp cord: a tap is a short tug, a finger can pull it further
  let g = null; const tug = v => cord.style.setProperty('--pull', v.toFixed(1) + 'px'), back = from => { const o = { v: from }; gsap.killTweensOf(cord); calm.matches ? tug(0) : gsap.to(o, { v: 0, duration: 1.1, ease: 'elastic.out(1.1,.32)', onUpdate: () => tug(o.v) }); };
  cord.addEventListener('pointerdown', e => { g = { y: e.clientY, d: 0, id: e.pointerId }; try { cord.setPointerCapture(e.pointerId); } catch { /* the finger has gone */ } }); cord.addEventListener('pointermove', e => { if (!g) return; g.d = clamp((e.clientY - g.y) * .7, 0, 46); tug(g.d); }); const up = () => { if (!g) return; const d = g.d; g = null; if (d > 3) { cord.skip = performance.now(); back(d); if (d > 14) turn(undefined, true); } }; cord.addEventListener('pointerup', up); cord.addEventListener('pointercancel', up);
  cord.addEventListener('click', () => { if (performance.now() - (cord.skip || -999) < 350) return; back(26); turn(undefined, true); }); cord.addEventListener('pointerenter', () => { if (world) evening().catch(() => { }); }); }
/** Copyright and credits. */
{ $('#rights').textContent = rights.line; const b = $('#credits'), x = el('button', { type: 'button', className: 'btn', textContent: rights.close }), head = el('h3', { id: 'rightsTitle', tabIndex: -1, autofocus: true, textContent: rights.open }), d = el('dialog', { id: 'small' }, head, el('p', {}, el('b', { textContent: `© ${new Date().getFullYear()} ${rights.line}` })), ...rights.say.map(t => { const [a, z] = t.split('[email]'), p = el('p', {}, a); if (z !== undefined) p.append(el('a', { href: 'mailto:' + contact.email, textContent: contact.email }), z); return p; }), x); b.textContent = rights.open; d.setAttribute('aria-labelledby', 'rightsTitle'); b.addEventListener('click', () => d.showModal()); x.addEventListener('click', () => d.close()); d.addEventListener('click', e => { if (e.target === d) d.close(); }); document.body.append(d); }
const see = (id, piece) => { if (!world) { shelf.show(id, piece); $('#shelf').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); return; } if (shelf.here && filmed()) return shelf.show(id, piece); shelf.show(id, piece); leap(filmed() ? marks.hang + .35 * H : marks.hang); };
const shelf = new Shelf({ stage: $('#shelf'), kinds, words: shelfWords, calm: calm.matches, whatsapp: contact.whatsapp, ctx: { phone: nice(contact.phone), mail: contact.email, name: () => yourName }, drop: (x, y, k) => world?.touch(x, y, k), hear: (k, g) => sound.hit(k, g), changed: () => { if (!world || !filmed()) return; clearTimeout(shelf.reseat); shelf.reseat = setTimeout(() => { marks.frames = [shelf.seat()]; if (Y > marks.hang + .55 * H || Y < marks.hang - 1.2 * H) seat(); }, 900); } });
const lights = new Lights({ canvas: $('#glitter'), line: $('#line'), rope: $('#rope'), bulbs: $('#bulbs'), slips: $$('#slips li'), hear: (k, g, r, p) => sound.hit(k, g, r, p) });
helper({ box: $('#helper'), data: answers, kinds, contact: { ...contact, nice: nice(contact.phone) }, see, hear: () => sound.hit('glow', .16, 1.5), calm: calm.matches });

// ---------------------------------------------------------------- companion selector
function companions() {
  const panel = $('#panel'), pick = $('#pick'), list = $('#birds'), pic = sp => `assets/portrait-${sp.id}.webp`; const mark = id => { [...list.children].forEach(b => b.setAttribute('aria-checked', b.dataset.id === id)); pick.firstElementChild.src = pic(SPECIES[id]); };
  const show = on => { panel.hidden = !on; pick.setAttribute('aria-expanded', on); if (on) list.querySelector('[aria-checked=true]')?.focus({ preventScroll: true }); };
  list.append(...Object.values(SPECIES).map(sp => { const b = el('button', { type: 'button' }, el('img', { src: pic(sp), alt: '', width: 62, height: 62 }), el('span', {}, el('b', { textContent: sp.name }), el('small', { textContent: sp.note }))); b.setAttribute('role', 'radio'); b.dataset.id = sp.id; b.addEventListener('click', () => choose(sp, b)); return b; })); mark(bird.sp.id);
  async function choose(sp, b) { b.setAttribute('aria-busy', 'true'); try { const a = await loadSpecies(sp); swap(sp, a); mark(sp.id); store.set('mn-bird', sp.id); if (!flight.enabled) $('#birdOn').click(); } catch { b.querySelector('small').textContent = 'This bird could not be loaded. Try again in a moment.'; } finally { b.removeAttribute('aria-busy'); } }
  function swap(sp, a) { if (sp.id === bird.sp.id) return; if (flight.still || flight.state === 'hidden') { bird.set(sp, a); flight.still && flight.settle(); return; } const c = $('#bird'); c.style.transition = 'filter .28s'; c.style.filter = 'opacity(0)'; setTimeout(() => { bird.set(sp, a); if (flight.state === 'perched' || flight.state === 'land') { flight.perch = null; flight.go('launch'); } c.style.filter = ''; setTimeout(() => { c.style.transition = ''; }, 320); }, 290); }
  pick.addEventListener('click', () => show(panel.hidden)); addEventListener('keydown', e => { if (e.key === 'Escape') { if (!panel.hidden) { show(false); pick.focus(); } if (root.classList.contains('menu')) toggleMenu(false); } }); document.addEventListener('pointerdown', e => { if (!panel.hidden && !e.target.closest('#companion')) show(false); });
  list.addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const b = [...list.children], i = b.indexOf(document.activeElement); b[(i + d + b.length) % b.length].focus(); });
  $('#birdOn').addEventListener('change', e => { const on = e.target.checked; root.classList.toggle('off', !on); store.set('mn-bird-off', on ? '' : 1); flight.setEnabled(on); });
}

history.scrollRestoration = 'auto'; reveals();
boot().catch(err => { console.error(err); PRE = 0; $('#home').style.height = ''; root.classList.add('flat', 'ready', 'open'); const fit = () => shelf.layout(innerWidth, innerHeight, innerWidth / innerHeight < 1.05); fit(); addEventListener('resize', fit); let t = performance.now(); gsap.ticker.add(() => { const n = performance.now(); shelf.tick(Math.min(.05, (n - t) / 1000), inView($('#shelf'))); t = n; }); ScrollTrigger.refresh(); });
