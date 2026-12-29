// The working samples in the catalogue. Every one is a small real thing: it plays while it stands in front, stops when it leaves, and where it says tap, it answers.
// None of them belongs to a client, so nothing here carries a real customer's name.
const h = (tag, cls = '', ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
const btn = (cls, text, on) => { const b = h('button', cls, text); b.type = 'button'; b.addEventListener('click', on); return b; };
const pic = f => { const i = h('img'); i.src = 'assets/' + f; i.alt = ''; i.decoding = 'async'; i.draggable = false; return i; };

/** A little clock: at(ms, fn) runs once, every(ms, fn) repeats, clear() forgets everything. */
function clock() { const t = new Set(); return { at(ms, fn) { const id = setTimeout(() => { t.delete(id); fn(); }, ms); t.add(id); }, every(ms, fn) { const go = () => this.at(ms, () => { fn(); go(); }); go(); }, clear() { t.forEach(clearTimeout); t.clear(); } }; }

// ---------------------------------------------------------------- a conversation that answers by itself
const CHATS = {
  'chat-hotel': { who: 'Your hotel', at: '2:07 am', qa: [
    ['Is a room free on Saturday?', 'Yes. Two rooms are free this Saturday. Shall I hold one for you till noon?', 'Room on Saturday?'],
    ['How do we reach you?', 'Straight on from the highway, left at the temple. I am sending the map now.', 'How to reach?'],
    ['Is breakfast included?', 'It is. Seven to ten, poha and jalebi on Sundays.', 'Breakfast?'],
  ] },
  'chat-cake': { who: 'Your cake shop', at: '9:41 pm', qa: [
    ['I need a cake for tomorrow', 'Happy to. Which flavour, how many kilos, and what name goes on top?', 'Cake for tomorrow'],
    ['Chocolate, 1 kg. “Happy birthday Papa”', 'Noted. Ready by 5 pm tomorrow. Will you collect it, or shall we bring it?', 'Chocolate, 1 kg'],
    ['Is there an eggless one?', 'Every flavour can be made eggless. Just say so in the order.', 'Eggless?'],
  ] },
  'chat-class': { who: 'Your classes', at: '6:15 am', qa: [
    ['When does the new batch start?', 'On Monday, 7 in the morning. There is an evening batch too, at 5.', 'New batch?'],
    ['Can my son sit in one class first?', 'Of course. The first class is a demo. Which day suits him?', 'Demo class?'],
    ['I want to speak to Sir', 'I have told him. He will call you after the morning batch.', 'Speak to Sir'],
  ] },
};
function chat(id) {
  const c = CHATS[id], T = clock(), log = h('div', 'log'), quick = h('div', 'quick'); let auto = 0;
  const ask = i => { T.clear(); const [q, a] = c.qa[i]; [...quick.children].forEach((b, j) => b.classList.toggle('used', j === i)); const me = h('p', 'me', q); log.append(me); while (log.children.length > 7) log.firstChild.remove(); T.at(650, () => { const w = h('p', 'it wait', h('i'), h('i'), h('i')); log.append(w); T.at(1150, () => { w.className = 'it'; w.textContent = a; T.at(4600, () => { auto = (i + 1) % c.qa.length; ask(auto); }); }); }); };
  quick.append(...c.qa.map(([, , s], i) => btn('', s, () => ask(i))));
  return { el: h('div', 'chat', h('div', 'top', h('b', '', c.who[5].toUpperCase()), h('span', '', c.who, h('small', '', 'replies by itself, ' + c.at))), log, quick), play() { log.replaceChildren(); T.at(500, () => ask(0)); }, stop() { T.clear(); } };
}

// ---------------------------------------------------------------- software
function rooms() {
  const T = clock(), S = ['free', 'full', 'clean'], WORD = { free: 'Free', full: 'Booked', clean: 'Cleaning' }, st = [1, 0, 1, 1, 2, 0, 1, 0, 1, 1, 0, 1], count = S.map(() => h('b')), note = h('p', 'note');
  const tiles = st.map((_, i) => btn('', '', () => { st[i] = (st[i] + 1) % 3; draw(); say(`${no(i)} is now ${WORD[S[st[i]]].toLowerCase()}`); })), no = i => (i < 4 ? 101 : i < 8 ? 197 : 293) + i + '';
  const draw = () => { tiles.forEach((t, i) => { t.className = S[st[i]]; t.replaceChildren(h('b', '', no(i)), h('span', '', WORD[S[st[i]]])); }); count.forEach((c, j) => { c.textContent = st.filter(x => x === j).length; }); }, say = t => { note.textContent = t; note.classList.remove('on'); void note.offsetWidth; note.classList.add('on'); };
  draw(); return { el: h('div', 'app rooms', h('header', '', h('strong', '', 'Rooms today'), h('span', '', count[0], ' free'), h('span', '', count[1], ' booked'), h('span', '', count[2], ' cleaning')), h('div', 'grid', ...tiles), note), play() { let k = 0; const plot = [[1, 1, 'Booked at the counter: 102, two nights'], [4, 0, '201 is clean and free again'], [8, 2, '301 checked out. Cleaning started'], [1, 0, '102 cancelled. It is free again'], [8, 0, '301 is clean and free again'], [4, 1, 'Booked on the website: 201, one night'], [8, 1, 'Booked on WhatsApp: 301, three nights'], [4, 2, '201 checked out. Cleaning started']]; T.every(2600, () => { const [i, to, t] = plot[k++ % plot.length]; st[i] = to; draw(); say(t); }); }, stop() { T.clear(); } };
}
function stock() {
  const T = clock(), G = [['Paneer', 9, 12, 'kg', 3], ['Milk', 31, 40, 'L', 10], ['Tomatoes', 14, 20, 'kg', 5], ['Rice', 46, 60, 'kg', 12], ['Butter', 6, 10, 'kg', 2]]; let left;
  const rows = G.map(([n, , , u]) => { const v = h('b'), bar = h('i'), s = h('em'); const r = h('li', '', h('strong', '', n), h('span', 'bar', bar), v, s); return { r, v, bar, s, u }; }), bill = h('span', 'bill', 'Bill 114');
  const draw = () => rows.forEach((o, i) => { const [, , full, u, low] = G[i], q = left[i]; o.v.textContent = `${q} ${u}`; o.bar.style.scale = `${q / full} 1`; o.r.classList.toggle('low', q <= low); o.s.textContent = q <= low ? 'Order today' : ''; }), reset = () => { left = G.map(g => g[1]); draw(); }; reset();
  return { el: h('div', 'app stock', h('header', '', h('strong', '', 'Kitchen store'), bill), h('ul', '', ...rows.map(o => o.r))), play() { reset(); let k = 0; T.every(1150, () => { bill.textContent = 'Bill ' + (114 + ++k); left[0] = Math.max(1, left[0] - (k % 2)); left[1] -= 1 + (k % 2); left[2] = Math.max(1, left[2] - (k % 3 ? 1 : 0)); left[3] -= 2; left[4] = Math.max(1, left[4] - (k % 3 === 1 ? 1 : 0)); draw(); if (k > 15) { k = 0; reset(); } }); }, stop() { T.clear(); } };
}
function leads() {
  const T = clock(), cols = ['New', 'Talking', 'Said yes'].map(t => { const u = h('ul'); return { t, u, el: h('div', '', h('h4', '', t), u) }; }), C = [['Wedding, 14 Feb', 'from Instagram'], ['Room for four', 'from the website'], ['Birthday, 40 people', 'a phone call'], ['Office lunch', 'from WhatsApp'], ['Anniversary dinner', 'from the website']]; let k;
  const card = ([a, b]) => h('li', '', h('b', '', a), h('small', '', b)), reset = () => { k = 0; cols[0].u.replaceChildren(card(C[0]), card(C[1])); cols[1].u.replaceChildren(card(C[2])); cols[2].u.replaceChildren(card(C[3])); }; reset();
  const move = (a, b) => { const li = cols[a].u.lastElementChild; if (!li) return; const p = li.getBoundingClientRect(); cols[b].u.prepend(li); const q = li.getBoundingClientRect(), z = li.offsetWidth / (q.width || 1); li.animate([{ translate: `${(p.left - q.left) * z}px ${(p.top - q.top) * z}px`, rotate: '0deg' }, { rotate: '-4deg', offset: .5 }, { translate: '0 0', rotate: '0deg' }], { duration: 850, easing: 'cubic-bezier(.5,0,.2,1)' }); };
  return { el: h('div', 'app leads', h('header', '', h('strong', '', 'Enquiries'), h('span', '', 'This week')), h('div', 'cols', ...cols.map(c => c.el))), play() { reset(); const plot = [() => move(1, 2), () => move(0, 1), () => { const li = card(C[4]); cols[0].u.prepend(li); li.animate([{ opacity: 0, translate: '0 -40%' }, { opacity: 1, translate: '0 0' }], { duration: 600, easing: 'ease-out' }); }, () => move(0, 1), () => move(1, 2), () => {}, reset]; T.every(1700, () => plot[k++ % plot.length]()); }, stop() { T.clear(); } };
}

// ---------------------------------------------------------------- posters
const POSTERS = {
  'ad-villa': ['samples/villa.webp', ['Monday', 'can wait.'], 'Two nights by the pool.', 'Your hotel'],
  'ad-coffee': ['samples/coffee.webp', ['Gwalior.', '44 degrees.'], 'We have the cure.', 'Your café'],
  'ad-burger': ['samples/burger.webp', ['Bigger than', 'your plans.'], 'Till 11 tonight.', 'Your kitchen'],
};
function poster(id) { const [f, big, small, foot] = POSTERS[id]; const el = h('div', 'ad ' + id, pic(f), h('h4', '', ...big.map(t => h('span', '', t))), h('p', '', small), h('b', '', foot)); return { el, play() { el.classList.add('go'); }, stop() { el.classList.remove('go'); } }; }

// ---------------------------------------------------------------- menus
function menuPrice() {
  const T = clock(), now = h('span', 'pr'), note = h('p', 'note', 'Changed once. Every table sees it.'), row = (n, d, p, veg = true) => h('li', '', h('i', veg ? 'veg' : 'non'), h('span', '', n, h('small', '', d)), p instanceof Node ? p : h('span', 'pr', p));
  const el = h('div', 'dish', h('header', '', h('strong', '', 'Your restaurant'), h('small', '', 'Table 7')), h('ul', '', row('Paneer tikka', 'Smoky, eight pieces', now), row('Dal makhani', 'On the fire since morning', '₹210'), row('Chicken korma', 'Half plate or full', '₹290', false), row('Butter naan', 'Straight from the tandoor', '₹45')), note);
  const reset = () => { now.replaceChildren('₹220'); note.classList.remove('on'); el.classList.remove('up'); }; reset();
  return { el, play() { reset(); const go = () => { T.at(1500, () => { now.replaceChildren(h('s', '', '₹220'), h('b', '', '₹230')); el.classList.add('up'); }); T.at(2300, () => note.classList.add('on')); T.at(6200, () => { reset(); go(); }); }; go(); }, stop() { T.clear(); reset(); } };
}
function menuTwo() {
  const T = clock(), D = [['Your café', 'आपका कैफ़े'], ['Filter coffee', 'फ़िल्टर कॉफ़ी', '₹80'], ['Masala chai', 'मसाला चाय', '₹30'], ['Bun maska', 'बन मस्का', '₹60'], ['Cold coffee', 'कोल्ड कॉफ़ी', '₹140'], ['Poha', 'पोहा', '₹50']]; let l = 0; const title = h('strong'), names = D.slice(1).map(() => h('span'));
  const b = [btn('', 'English', () => { T.clear(); set(0); }), btn('', 'हिंदी', () => { T.clear(); set(1); })]; b[1].lang = 'hi'; const el = h('div', 'dish two', h('header', '', title, h('div', 'lang', ...b)), h('ul', '', ...names.map((n, i) => h('li', '', n, h('span', 'pr', D[i + 1][2])))));
  const set = v => { l = v; el.classList.remove('flipped'); void el.offsetWidth; el.classList.add('flipped'); title.textContent = D[0][l]; names.forEach((n, i) => { n.textContent = D[i + 1][l]; }); el.querySelector('ul').lang = title.lang = l ? 'hi' : 'en'; b.forEach((x, i) => x.setAttribute('aria-pressed', i === l)); }; set(0);
  return { el, play() { T.every(2800, () => set(1 - l)); }, stop() { T.clear(); } };
}

// ---------------------------------------------------------------- social
function nine() { const el = h('div', 'nine', ...Array.from({ length: 9 }, (_, i) => { const s = h('i'); s.style.cssText = `background-position:${i % 3 * 50}% ${(i / 3 | 0) * 50}%;--i:${[4, 1, 3, 5, 0, 7, 2, 8, 6][i]}`; return s; })); return { el, play() { el.classList.add('go'); }, stop() { el.classList.remove('go'); } }; }
function month() {
  const PLAN = { 1: ['p', 'New year'], 4: ['r', 'Kitchen reel'], 7: ['p', 'Room 12'], 9: ['s', 'Poll'], 12: ['r', 'Winter soup'], 14: ['p', 'Kites'], 18: ['s', 'Ask us'], 20: ['p', 'The team'], 23: ['r', 'Sunday lunch'], 26: ['p', 'Republic Day'], 29: ['s', 'Guess it'] }; let n = 0;
  const cells = Array.from({ length: 35 }, (_, i) => { const d = i - 3, li = h('li'); if (d > 0 && d < 32) { li.append(h('small', '', d + '')); if (PLAN[d]) { const e = h('em', PLAN[d][0], PLAN[d][1]); e.style.setProperty('--i', n++); li.append(e); } } return li; });
  const el = h('div', 'app month', h('header', '', h('strong', '', 'January'), h('span', 'p', 'Post'), h('span', 'r', 'Reel'), h('span', 's', 'Story')), h('ol', '', ...cells)); return { el, play() { el.classList.add('go'); }, stop() { el.classList.remove('go'); } };
}
function story() {
  const T = clock(), says = h('p', 'says'), pick = i => { T.clear(); a.forEach((b, j) => b.classList.toggle('on', i === j)); says.textContent = ['Good. We’ll keep the water warm.', 'Good. We’ll pack the chai.'][i]; el.classList.add('done'); T.at(3600, () => { a.forEach(b => b.classList.remove('on')); el.classList.remove('done'); }); }, a = [btn('', 'Pool', () => pick(0)), btn('', 'Hills', () => pick(1))];
  const bar = h('i', 'bar'), el = h('div', 'story', pic('samples/pool.webp'), bar, h('div', 'who', h('b'), 'Your hotel'), h('div', 'poll', h('h4', '', 'This weekend?'), h('div', '', ...a)), says); return { el, play() { el.classList.add('go'); }, stop() { T.clear(); el.classList.remove('go', 'done'); a.forEach(b => b.classList.remove('on')); } };
}

// ---------------------------------------------------------------- search
function searchNear() {
  const T = clock(), q = h('span', 'q'), row = me => h('li', me ? 'me' : '', me ? h('b', '', 'Your hotel') : h('u'), me ? h('small', '', 'Rooms, garden, breakfast. Ten minutes from the fort.') : h('u', 'long')), list = h('ul'), rows = [row(), row(), row(), row(true)], TXT = 'hotel near me';
  const reset = () => { q.textContent = ''; list.replaceChildren(...rows); }, climb = () => { const at = [...list.children].indexOf(rows[3]); if (!at) return; const y = rows.map(r => r.getBoundingClientRect().top), z = rows[0].offsetWidth / (rows[0].getBoundingClientRect().width || 1); list.insertBefore(rows[3], list.children[at - 1]); rows.forEach((r, i) => { const d = (y[i] - r.getBoundingClientRect().top) * z; if (d) r.animate([{ translate: `0 ${d}px` }, { translate: '0 0' }], { duration: 760, easing: 'cubic-bezier(.4,0,.15,1)' }); }); }; reset();
  const go = () => { [...TXT].forEach((_, i) => T.at(400 + i * 85, () => { q.textContent = TXT.slice(0, i + 1); })); [2100, 3050, 4000].forEach(t => T.at(t, climb)); T.at(8200, () => { reset(); go(); }); };
  return { el: h('div', 'find', h('div', 'field', q), list), play() { reset(); go(); }, stop() { T.clear(); } };
}
function searchName() { const el = h('div', 'find place', pic('samples/villa.webp'), h('h4', '', 'Your hotel'), h('p', '', h('b', '', 'Open now'), '. Check in till 11 pm'), h('div', 'do', h('span', '', 'Call'), h('span', '', 'The way there'), h('span', '', 'Website')), h('p', 'l', 'Rooms, a garden and a kitchen that stays open late.')); return { el, play() { el.classList.add('go'); }, stop() { el.classList.remove('go'); } }; }

// ---------------------------------------------------------------- branding
function sign(o) {
  const inp = h('input'), face = h('div', 'face'), dark = h('span', 'sr', ''); Object.assign(inp, { type: 'text', maxLength: 18, placeholder: 'Type your name', autocomplete: 'off', spellcheck: false }); inp.setAttribute('aria-label', 'Type your name on the signboard'); let t;
  const light = () => { const v = (inp.value.trim() || o.name?.() || 'Your name').slice(0, 18); face.style.setProperty('--n', Math.max(7, v.length)); face.replaceChildren(...[...v].map((c, i) => { const s = h('b', '', c === ' ' ? '\u00a0' : c); s.style.setProperty('--i', i); return s; })); el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); }; inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(light, 260); });
  const el = h('div', 'signboard', h('div', 'board', face), h('div', 'shop'), inp, dark); return { el, play() { light(); }, stop() { el.classList.remove('go'); } };
}
function card(o) {
  const T = clock(), el = btn('vcard', '', () => { T.clear(); el.classList.toggle('back'); }); el.setAttribute('aria-label', 'Turn our card over'); el.append(h('span', 'front', pic('mn-logo.svg')), h('span', 'rear', h('b', '', 'MN Corporation'), h('span', '', 'Gwalior, Madhya Pradesh'), h('i'), h('span', '', o.phone), h('span', '', o.mail)));
  return { el, play() { el.classList.remove('back'); T.at(1800, () => el.classList.add('back')); T.every(5200, () => el.classList.toggle('back')); }, stop() { T.clear(); } };
}

const MAKE = { rooms, stock, leads, 'menu-price': menuPrice, 'menu-two': menuTwo, nine, month, story, 'search-near': searchNear, 'search-name': searchName, sign, card };
/** One sample: { el, play(), stop() } */
export const sample = (id, o = {}) => CHATS[id] ? chat(id) : POSTERS[id] ? poster(id) : MAKE[id](o);
