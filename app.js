import { firebaseConfig } from './config.js?v=20261229120038';
import { sampleStore, firebaseGate, TITLE } from './store.js?v=20261229120038';
import { ART, INKS, AREA_ART, artSrc, LIVE_MS } from './art.js?v=20261229120038';
import { IDEAS, QUESTIONS, NOTES, starters } from './ideas.js?v=20261229120038';
import { makeScene, makeStreet, burst, flyPlane, calmMode } from './scene.js?v=20261229120038';
import { dayKey, shift, sunday, streak, streakText, everyText } from './habits.js?v=20261229120038';

const AREAS = ['Travel', 'Home', 'Us', 'Work', 'Money', 'Health', 'Learning'];
const SIZES = { S: 'Small', M: 'Medium', L: 'Large' }, WIDTH = { S: 188, M: 246, L: 350 };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const BOARD = 'Board', YEARS = 'By date', ALBUM = 'Delivered';
const app = document.getElementById('app'), dialog = document.getElementById('dialog'), toast = document.getElementById('toast');
let store, gate, S, me, view = BOARD, find = { whose: 'all', area: '', q: '', sort: 'soon' }, toolsOpen = false, onChange = null, seen = 0, fresh = null, dragging = false, waiting = false, arrived = false;
const calm = calmMode;
let shell = null, scene, live = { planes: {}, presence: {} }, today0 = '', logs = {}, daily = {}, stopDay = null, ideaAt = Math.floor(Math.random() * IDEAS.length), lastSig = '';
const local = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
if (local('still') === '1') document.documentElement.classList.add('still');
const wait = ms => new Promise(r => setTimeout(r, calm() ? 0 : ms));

// Small DOM helper. Text always goes in as text, never as HTML.
function h(tag, props = {}, ...kids) {
  const [name, ...cls] = tag.split('.'), e = document.createElement(name || 'div');
  if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k.startsWith('--')) e.style.setProperty(k, v);
    else if (k === 'value') e.value = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter(k => k != null && k !== false));
  return e;
}
function svg(html, attrs) { const t = document.createElement('template'); t.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" ${attrs}>${html}</svg>`; return t.content.firstChild; }
const icon = n => svg({ plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', board: '<rect x="4" y="4" width="7" height="9" rx="1"/><rect x="13" y="7" width="7" height="7" rx="1"/><rect x="6" y="16" width="8" height="5" rx="1"/>', date: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>', album: '<path d="M5 4h11l3 3v13H5zM8 13l3 3 5-6"/>', find: '<circle cx="10.5" cy="10.500" r="6"/><path d="m15 15 5.500 5.500"/>', camera: '<path d="M4 8h4l1.500-3h5L16 8h4v11H4z"/><circle cx="12" cy="13" r="3.500"/>', tidy: '<rect x="4" y="4" width="7" height="9" rx="1"/><rect x="13" y="4" width="7" height="5" rx="1"/><rect x="4" y="16" width="7" height="4" rx="1"/><rect x="13" y="12" width="7" height="8" rx="1"/>' }[n], 'class="i" viewBox="0 0 24 24"');

// Two halves of one heart. Left is the red ink, right is the blue ink.
const INK = { red: '#c42a16', blue: '#2440a3' };
const HALF = { red: 'M50 88C26 70 10 54 10 34 10 19 21 10 33 10c8 0 14 4 17 11z', blue: 'M50 88c24-18 40-34 40-54 0-15-11-24-23-24-8 0-14 4-17 11z' };
const INNER = { red: 'M46 77C28 63 16 50 16 34c0-11 8-18 17-18 7 0 11 4 13 9z', blue: 'M54 77c18-14 30-27 30-43 0-11-8-18-17-18-7 0-11 4-13 9z' };
function halfHeart(ink, name, on, mine) {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.setAttribute('class', `${on ? 'on' : 'ghost'}${mine ? ' mine' : ''}`);
  g.innerHTML = on ? `<path fill="#fffdf8" fill-opacity=".82" d="${HALF[ink]}"/><path fill="none" stroke="${INK[ink]}" stroke-width="4.500" stroke-linejoin="round" d="${HALF[ink]}"/><path fill="${INK[ink]}" d="${INNER[ink]}"/><text x="${ink === 'red' ? 32 : 68}" y="47" fill="#fffdf8"></text>`
    : `<path fill="#fffdf8" fill-opacity=".9" stroke="${INK[ink]}" stroke-width="2.200" stroke-dasharray="5 4" d="${HALF[ink]}"/>`;
  if (on) g.querySelector('text').textContent = [...(name || '?')][0].toUpperCase();
  return g;
}
const waves = (x, w, y0, n, gap) => Array.from({ length: n }, (_, i) => `<path d="M${x} ${y0 + i * gap}` + 'q8-7 16 0t16 0'.repeat(Math.round(w / 32)) + '"/>').join('');
let pmN = 0;
function postmark(top, day, month, year, w = 236) { // date stamp with wavy cancel lines
  const id = 'pm' + (++pmN);
  return svg(`<g fill="none" stroke="currentColor"><circle cx="59" cy="59" r="55" stroke-width="3"/><circle cx="59" cy="59" r="36" stroke-width="1.800"/><g stroke-width="3">${waves(116, w - 118, 24, 6, 14)}</g></g>
    <path id="${id}a" fill="none" d="M18 59a41 41 0 0 1 82 0"/><path id="${id}b" fill="none" d="M9.500 59a49.500 49.500 0 0 0 99 0"/>
    <text font-size="13" text-anchor="middle"><textPath href="#${id}a" startOffset="50%">${top}</textPath></text><text font-size="12.500" text-anchor="middle"><textPath href="#${id}b" startOffset="50%">OUR POST</textPath></text>
    <text class="d" x="59" y="66" font-size="29" text-anchor="middle">${day}</text><text x="59" y="44" font-size="12" text-anchor="middle">${month}</text><text x="59" y="82" font-size="12.500" text-anchor="middle">${year}</text>`, `class="pm" viewBox="0 0 ${w} 118"`);
}
const dated = (d, w) => postmark('हाम्रो हुलाक', d.getDate(), d.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase(), d.getFullYear(), w);
const day = s => new Date(s + 'T12:00');

function say(msg, action, fn) {
  clearTimeout(say.t);
  toast.replaceChildren(msg, ...(action ? [h('button', { type: 'button', onclick: () => { toast.hidden = true; fn(); } }, action)] : []));
  (dialog.open ? dialog : document.body).append(toast); toast.hidden = false; say.t = setTimeout(() => toast.hidden = true, action ? 7000 : 4000);
}
// With no internet Firestore keeps the change and sends it later, so do not wait for ever.
const attempt = p => Promise.race([Promise.resolve(p), new Promise(r => setTimeout(() => { r(); if (!navigator.onLine) say('Saved on this device. It will sync when you are online.'); }, navigator.onLine ? 12000 : 500))]).catch(e => { console.error(e); say('That did not save. Check your internet and try again.'); throw e; });
const quiet = p => attempt(p).catch(() => {});

/* ---------- the sealed envelope ---------- */
let envelope;
function showGate(message, signedIn, onOpen) {
  const inApp = /FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\//i.test(navigator.userAgent);
  const err = h('p.err', { role: 'alert' }, message || '');
  const btn = h('button.btn', { type: 'button', onclick: async () => {
    if (onOpen) { btn.disabled = true; return onOpen(); }
    if (signedIn) return gate.signOut();
    btn.disabled = true; err.textContent = '';
    try { await gate.signIn(); } catch (e) {
      console.error(e); btn.disabled = false;
      err.textContent = /popup-closed|cancelled/.test(e.code) ? '' : e.code === 'auth/popup-blocked' ? 'Your browser blocked the sign-in window. Allow pop-ups for this site, then try again.'
        : e.code === 'auth/unauthorized-domain' ? 'This web address is not allowed in Firebase yet. See SETUP.md, step 2.' : 'Sign-in did not work. Check your internet and try again.';
    }
  } }, onOpen ? 'Open the sample' : signedIn ? 'Use another account' : 'Sign in with Google');
  envelope = h('.gate', {},
    h('.envelope', {},
      svg('<path fill="#d9718f" d="M0 6h560v366H0z"/>', 'class="back" viewBox="0 0 560 372"'),
      h('.letter', {}, h('h1', {}, TITLE)),
      svg('<path fill="#f9b9ca" d="M0 6 236 196q44 34 88 0L560 6v366H0z"/><path fill="#f3a0b7" d="M0 372 236 184q44-32 88 0l236 188z"/><path fill="none" stroke="#fbd0db" stroke-width="2" d="M0 372 236 184q44-32 88 0l236 188"/>', 'viewBox="0 0 560 372" style="z-index:2"'),
      svg('<defs><pattern id="air" width="64" height="24" patternUnits="userSpaceOnUse" patternTransform="skewX(-28)"><path fill="#fffdf8" d="M0 0h64v24H0z"/><path fill="#cf3420" d="M0 0h20v24H0z"/><path fill="#2a45a5" d="M32 0h20v24H32z"/></pattern></defs><path fill="url(#air)" d="M0 6h560L324 214q-44 36-88 0z"/><path fill="#f7adc1" d="M38 18h484L318 200q-38 30-76 0z"/>', 'class="flap" viewBox="0 0 560 372"'),
      svg('<path fill="#b3220f" d="M50 3c13-3 17 6 28 9s17 12 15 24 6 17 2 28-14 13-21 22-18 10-28 7-19 1-27-7-7-15-13-24-4-18 0-28 1-17 11-23S38 6 50 3z"/><circle cx="50" cy="49" r="33" fill="#c92f19"/><circle cx="50" cy="49" r="33" fill="none" stroke="#8d1506" stroke-width="2.500"/><path fill="#8d1506" d="M50 72C32 59 25 50 25 41c0-8 6-13 12-13 6 0 10 3 13 8 3-5 7-8 13-8s12 5 12 13c0 9-7 18-25 31z"/><path fill="#dc4a33" d="M50 69C34 57 28 49 28 41c0-6 4-10 9-10 6 0 10 4 13 10 3-6 7-10 13-10 5 0 9 4 9 10 0 8-6 16-22 28z"/><path fill="none" stroke="#f3897a" stroke-width="3" stroke-linecap="round" d="M16 34q5-13 16-17"/>', 'class="seal" viewBox="0 0 100 98"')),
    h('.ask', {}, h('p', {}, onOpen ? 'This is a sample. Nothing you do here is saved.' : 'Private letter. Only two people can open it.'),
      inApp ? h('p.err', {}, 'Google sign-in does not work inside this app. Open the menu and choose “Open in browser”.') : btn, err));
  shell = null; app.replaceChildren(envelope);
}
async function breakSeal() {
  if (!envelope) return; const e = envelope; envelope = null;
  if (!e.isConnected) return; e.classList.add('opening'); await wait(1250);
}

/* ---------- facts about a dream ---------- */
// A starter stamp becomes a normal one as soon as somebody changes it, so "Remove starters" can never take real work.
const own = id => S.cards.find(c => c.id === id)?.starter ? { starter: null } : {};
const change = (id, p) => store.patch(id, { ...p, ...own(id) });
const adopt = id => { if (own(id).starter === null) quiet(store.patch(id, { starter: null })); };
const other = () => me === 'red' ? 'blue' : 'red';
const nameOf = ink => S.people[ink]?.name || 'My love';
const isBoth = c => !!(c.pins?.red && c.pins?.blue);
const whoseIs = c => isBoth(c) ? 'both' : c.pins?.red ? 'red' : 'blue';
const poss = n => n + (/s$/i.test(n) ? '’' : '’s');
const whoseLabel = w => w === 'both' ? 'Ours' : w === me ? 'Mine' : poss(nameOf(w));
const stepsOf = c => Object.entries(c.steps || {}).filter(([, s]) => s).sort((a, b) => a[1].at - b[1].at);
const rs = n => 'Rs ' + Math.round(n || 0).toLocaleString('en-IN');
const nice = d => day(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const ym = w => w === 'Someday' ? null : { y: +w.slice(0, 4), m: +w.slice(5, 7) - 1 };
const longDate = w => { const d = ym(w); return d ? `${MONTHS[d.m]} ${d.y}` : 'Someday'; };
function monthsLeft(w) { const d = ym(w), n = new Date(); return d ? (d.y - n.getFullYear()) * 12 + d.m - n.getMonth() : Infinity; }
function eta(w) {
  const n = monthsLeft(w); if (n === Infinity) return ''; if (n < 0) return 'running late'; if (!n) return 'this month'; if (n === 1) return 'next month';
  if (n < 12) return `in ${n} months`; const y = Math.floor(n / 12), m = n % 12;
  return `in ${y} ${y === 1 ? 'year' : 'years'}` + (m ? ` and ${m} ${m === 1 ? 'month' : 'months'}` : '');
}
const isNew = c => seen > 0 && ((c.made > seen && c.by !== me) || (c.notes || []).some(n => n.at > seen && n.by !== me));
const allAreas = () => { const s = [...AREAS]; for (const a of [...S.areas, ...S.cards.map(c => c.area)]) if (a && !s.some(x => x.toLowerCase() === a.toLowerCase())) s.push(a); return s; };
const safeLink = s => { s = s.trim(); if (!s) return ''; if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = 'https://' + s; try { const u = new URL(s); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') ? u.href : null; } catch { return null; } };

/* ---------- board ---------- */
function heart(pins) {
  const s = svg('', 'viewBox="0 0 100 98"');
  for (const ink of ['red', 'blue']) s.append(halfHeart(ink, nameOf(ink), !!pins?.[ink], ink === me));
  s.prepend(...s.querySelectorAll('.ghost'));
  return s;
}
function drawMark(c) {
  const mine = !!c.pins?.[me];
  return h('button.mark' + (fresh === c.id ? '.fresh' : ''), {
    type: 'button', 'aria-pressed': String(mine), title: mine ? 'Take my half off' : 'I want this too',
    'aria-label': `${mine ? 'Take my half of the heart off' : 'Add my half of the heart, I want this too'}: ${c.title}. Now: ${whoseLabel(whoseIs(c))}.`,
    onclick: () => {
      if (mine && !c.pins[other()]) return say('This dream is only yours. Open it to change or remove it.');
      fresh = mine ? null : c.id; quiet(change(c.id, { ['pins.' + me]: !mine }));
      if (!mine) { const b = document.getElementById('c-' + c.id)?.querySelector('.mark')?.getBoundingClientRect(); if (b) setTimeout(() => burst(b.left + b.width / 2, b.top + b.height / 2), 260); }
      say(mine ? `Now it is ${poss(nameOf(other()))} dream.` : 'Now it is a dream for both of you.');
    }
  }, heart(c.pins));
}
const inkVars = i => { const k = INKS[i] || INKS.red; return { '--B': k.B, '--T': k.T }; };

// The printed face of a stamp. Used on the board, on the postcard and in the maker.
const growing = c => c.reveal !== false && !c.done && stepsOf(c).length > 0;
const progress = c => { const s = stepsOf(c); return s.length ? s.filter(([, x]) => x.d).length / s.length : 1; };
function face(c, src, moving) {
  const art = ART[c.art] || ART.birds, photo = c.photo || src, d = ym(c.when);
  const img = h('img', { alt: '', width: photo ? 600 : art.w * 2, height: photo ? Math.round(600 / (c.ratio || 1)) : art.h * 2 });
  if (src) img.src = src;
  else if (c.photo) store.photo(c.photo).then(p => { if (p) img.src = p.data; }).catch(() => {});
  else { img.src = artSrc(c.art, c.ink, moving && !calm()); img.dataset.art = c.art; img.dataset.ink = c.ink; }
  const steps = stepsOf(c), n = monthsLeft(c.when);
  const extra = c.done ? '' : n <= 3 ? eta(c.when) : steps.length ? `${steps.filter(([, s]) => s.d).length} of ${steps.length} steps` : '';
  return [h('span.print', inkVars(c.ink), h('span.denom', {}, h('i', { lang: 'ne' }, 'हाम्रो हुलाक'), d ? h('b', {}, h('small', {}, MONTHS[d.m].slice(0, 3)), ' ' + d.y) : h('b.some', {}, 'someday')), h('span.pic' + (photo ? '' : '.grain') + (growing(c) ? photo ? '.sharpen' : '.fillup' : ''), growing(c) ? { '--p': progress(c) } : {}, growing(c) && !photo && h('img.under', { alt: '', src: artSrc(c.art, c.ink), width: art.w * 2, height: art.h * 2 }), img)),
    h('span.cap', {}, h('strong', {}, c.title), h('em', {}, `${whoseLabel(whoseIs(c))}, ${c.area}`, extra && h('span' + (n < 0 ? '.late' : ''), {}, extra[0].toUpperCase() + extra.slice(1)), c.habit && !c.done && c.id && h('span.streak', { 'data-id': c.id }, streakLine(c))))];
}
const albumFace = c => c.donePhoto ? { ...c, photo: c.donePhoto, ratio: c.doneRatio } : c;
// Turn the stamp over to read its back.
function flipOpen(slot, id) {
  if (calm()) return viewCard(id);
  const s = slot.querySelector('.stamp'), t = getComputedStyle(s).transform, base = t === 'none' ? '' : t;
  s.animate([{ transform: `${base} perspective(900px) rotateY(0deg)` }, { transform: `${base} perspective(900px) rotateY(88deg)` }], { duration: 190, easing: 'cubic-bezier(.5,0,.9,.5)' }).onfinish = () => { viewCard(id); dialog.animate([{ transform: 'perspective(1600px) rotateY(-84deg)', opacity: 1 }, { transform: 'perspective(1600px) rotateY(0deg)', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.16,1,.3,1)' }); };
}
function drawCard(c, free, i) {
  const open = h('button.open', { type: 'button', 'data-id': c.id, title: free ? 'Open. Drag, or use the arrow keys, to move.' : null,
    onclick: () => { if (!open.dragged) flipOpen(slot, c.id); open.dragged = false; } }, face(c.done ? albumFace(c) : c));
  const slot = h(`.slot.${c.size}`, { '--w': WIDTH[c.done ? 'S' : c.size] + 'px', '--i': i }, h('.stamp' + (fresh === c.id ? '.fresh-hit' : ''), { '--tilt': `${c.tilt || 0}deg` }, open, isNew(c) && h('span.new', {}, 'New'), c.done ? h('.cancel', inkVars(c.ink), dated(day(c.done), 214)) : drawMark(c)));
  slot.id = 'c-' + c.id;
  if (free) movable(slot, open, c);
  slot.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') perform(slot.querySelector('img[data-art]')); });
  return slot;
}
const unit = () => Math.min(1.25, wall().clientWidth / 1200);
const wall = () => document.querySelector('.wall');
const freeMode = () => view === BOARD && !filtering() && innerWidth >= 1000;

function place(slot, c) {
  const u = unit(), w = WIDTH[c.size] * u;
  slot.style.width = w + 'px'; slot.style.setProperty('--u', u);
  slot.style.left = (c.x || 0) * (wall().clientWidth - w) + 'px';
  slot.style.top = (c.y || 0) * u + 'px'; slot.style.zIndex = Math.min(c.z || 1, 9000);
}
function fitWall() {
  const w = wall(); if (!w?.classList.contains('free')) return;
  w.style.height = Math.max(360, ...[...w.children].filter(s => s.classList.contains('slot')).map(s => s.offsetTop + s.offsetHeight + 46)) + 'px';
}
const topZ = () => Math.max(0, ...S.cards.map(c => c.z || 1)) + 1;

function movable(slot, open, c) {
  let start, moved;
  const finish = () => {
    const u = unit(), room = wall().clientWidth - slot.offsetWidth;
    return { x: Math.min(1, Math.max(0, slot.offsetLeft / room)), y: Math.max(0, slot.offsetTop / u), z: topZ() };
  };
  open.addEventListener('pointerdown', e => {
    if (e.button) return;
    start = { x: e.clientX, y: e.pageY, l: slot.offsetLeft, t: slot.offsetTop }; moved = false; open.dragged = false;
    open.setPointerCapture(e.pointerId);
  });
  open.addEventListener('pointermove', e => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.pageY - start.y;
    if (!moved && Math.hypot(dx, dy) < 6) return;
    moved = dragging = true; slot.classList.add('lift');
    slot.style.left = Math.min(wall().clientWidth - slot.offsetWidth, Math.max(0, start.l + dx)) + 'px';
    slot.style.top = Math.max(0, start.t + dy) + 'px'; fitWall();
  });
  const end = () => {
    if (!start) return; start = null; if (!moved) return;
    open.dragged = true; setTimeout(() => open.dragged = false, 50);
    dragging = false; slot.classList.remove('lift');
    const p = finish(); slot.style.zIndex = p.z; quiet(store.patch(c.id, p));
    if (waiting) { waiting = false; setTimeout(draw, 0); }
  };
  open.addEventListener('pointerup', end); open.addEventListener('pointercancel', end);
  open.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return; e.preventDefault();
    slot.style.left = Math.min(wall().clientWidth - slot.offsetWidth, Math.max(0, slot.offsetLeft + d[0] * 20)) + 'px';
    slot.style.top = Math.max(0, slot.offsetTop + d[1] * 20) + 'px'; fitWall();
    clearTimeout(open.t); const p = finish(); open.t = setTimeout(() => quiet(store.patch(c.id, p)), 500);
  });
}


const filtering = () => find.whose !== 'all' || find.area || find.q;
const bySoon = (a, b) => (a.when === 'Someday') - (b.when === 'Someday') || a.when.localeCompare(b.when) || (b.made || 0) - (a.made || 0);
function shown() {
  const q = find.q.trim().toLowerCase();
  const l = S.cards.filter(c => (view === ALBUM) === !!c.done && (find.whose === 'all' || whoseIs(c) === find.whose) && (!find.area || c.area === find.area)
    && (!q || [c.title, c.words, c.area, c.doneWords, ...(c.notes || []).map(n => n.text), ...stepsOf(c).map(([, s]) => s.t)].join(' ').toLowerCase().includes(q)));
  if (view === ALBUM) return l.sort((a, b) => b.done.localeCompare(a.done));
  if (view === YEARS) return l.sort(bySoon);
  return freeMode() || find.sort === 'board' ? l.sort((a, b) => (a.y - b.y) || (a.x - b.x)) : l.sort(find.sort === 'new' ? (a, b) => (b.made || 0) - (a.made || 0) : bySoon);
}
// A dashed stamp with an idea, so there is always a next thing to dream about.
const nextIdea = () => { const have = new Set(S.cards.map(c => c.title)); for (let i = 0; i < IDEAS.length; i++) { const x = IDEAS[ideaAt++ % IDEAS.length]; if (!have.has(x.title)) return x; } return IDEAS[ideaAt++ % IDEAS.length]; };
function ghost(preset = {}, label = 'An idea for you two') {
  const idea = nextIdea(), b = h('button.idea', { type: 'button', onclick: () => editCard(null, { ...idea, ...preset }) }, h('span', {}, label), h('strong', {}, idea.title), h('em', {}, icon('plus'), 'Make it'));
  return h('.slot.M.ghost', { '--w': '216px' }, b);
}
// How many idea stamps finish the last row of a year.
function roomFor(l) { if (innerWidth <= 760) return l.length % 2 ? 1 : 2; const W = (innerWidth - 28 - Math.max(44, innerWidth * .068)) * .75 - 24; let x = 0; for (const c of l) { const w = WIDTH[c.size] + 34; if (x + w - 34 > W) x = 0; x += w; } return Math.floor((W - x + 34) / 250); }
const LABELS = [['wide', 'हवाई डाक', 'BY AIR MAIL'], ['round', 'Handle', 'with love'], ['tag', 'Fragile', 'big dreams inside'], ['wide red', 'Do not bend', 'our plans'], ['round blue', '100%', 'homemade']];
function sticker(i) { const [k, a, b] = LABELS[i % LABELS.length], s = h('.sticker.' + k.replace(' ', '.'), { 'aria-hidden': 'true' }, h('b', {}, a), h('span', {}, b)); s.addEventListener('click', () => { if (!calm()) s.animate([{ rotate: '0deg' }, { rotate: '9deg' }, { rotate: '-7deg' }, { rotate: '4deg' }, { rotate: '0deg' }], { duration: 600 }); }); return s; }
// Look for a free place on the board; give up instead of making the board longer.
function gapFor(w, hgt, taken, W, H) { for (let t = 20; t + hgt <= H; t += 16) for (let l = 0; l <= W - w; l += 16) if (!taken.some(r => l < r.l + r.w + 22 && l + w + 22 > r.l && t < r.t + r.h + 26 && t + hgt + 26 > r.t)) return { l, t }; return null; }
function fillGaps() {
  const w = wall(), W = w.clientWidth, u = unit(), box = s => ({ l: s.offsetLeft, t: s.offsetTop, w: s.offsetWidth, h: s.offsetHeight });
  const taken = [...w.querySelectorAll('.slot')].map(box); let H = Math.max(440, ...taken.map(r => r.t + r.h + 40));
  const put = (el, x, y) => { const at = gapFor(x, y, taken, W, H); if (!at) return false; w.append(el); el.style.left = at.l + 'px'; el.style.top = at.t + 'px'; if (el.classList.contains('ghost')) { el.style.width = x + 'px'; el.style.height = y + 'px'; } taken.push({ ...at, w: x, h: y }); return true; };
  for (let i = 0; i < 4; i++) if (!put(ghost(), 200 * u, 236 * u)) break;
  const size = { wide: [196, 66], round: [122, 122], tag: [190, 74] };
  for (let i = 0; i < 5; i++) { const [a, b] = size[LABELS[i % 5][0].split(' ')[0]]; put(sticker(i), a, b); }
  w.style.height = Math.max(H, ...taken.map(r => r.t + r.h + 20)) + 'px';
}
function wallFor(list, free, add) {
  const cards = l => l.map((c, i) => drawCard(c, free, i));
  if (!list.length && filtering()) return h('.wall', {}, h('.empty', {}, h('h2', {}, 'Nothing here'), h('p', {}, 'No stamp matches this filter.'), h('button.btn', { type: 'button', onclick: clearFind }, 'Show everything')));
  if (view === ALBUM) return h('div', {}, yearBar(), h('.wall.album', {}, h('.rack', {}, list.length ? [cards(list), pockets(list.length)] : h('.empty.album-empty', {}, h('h2', {}, 'Nothing delivered yet'), h('p', {}, 'When a dream comes true, open it and press “We did it”. Add a photo from the day and it moves into this album.')))));
  if (!list.length) return h('.wall', {}, h('.empty', {}, h('h2', {}, 'What do you two want?'), h('p', {}, 'A place, a home, a habit, a number. Turn it into your first stamp. You can change it any time.'), h('button.btn', { type: 'button', onclick: add }, 'Make the first stamp')));
  if (view === YEARS) {
    const years = [...new Set(list.map(c => c.when.slice(0, 4)))];
    return h('.wall', {}, years.map(y => { const l = list.filter(c => c.when.slice(0, 4) === y); return h('section.year', {}, h('h2', {}, y === 'Some' ? 'Someday' : y), h('.wall.flow', {}, cards(l), Array.from({ length: roomFor(l) }, () => ghost(y === 'Some' ? {} : { when: `${y}-12` }, y === 'Some' ? 'Someday, maybe' : `One more for ${y}`)))); }));
  }
  return h('.wall.' + (free ? 'free' : 'flow') + '.main', {}, cards(list), !free && !filtering() && [ghost(), list.length % 2 ? null : ghost()]);
}
// Empty album pockets wait for the next dreams.
function pockets(n) { return S.cards.filter(c => !c.done).sort(bySoon).slice(0, Math.max(0, (innerWidth > 1200 ? 10 : 6) - n)).map(c => h('.slot.pocket', { '--w': '188px' }, h('button', { type: 'button', onclick: () => viewCard(c.id) }, h('span', {}, 'Waiting for'), h('strong', {}, c.title), h('em', {}, eta(c.when) || 'someday')))); }
function clearFind() { find = { ...find, whose: 'all', area: '', q: '' }; draw(); }

function draw() {
  if (dragging) { waiting = true; return; }
  document.title = S.title;
  const act = document.activeElement, keep = act?.closest?.('.slot')?.id, onMark = act?.classList.contains('mark'), focusId = act?.id?.startsWith('t-') ? act.id : null, caret = focusId === 't-q' ? act.selectionStart : null;
  const live = S.cards.filter(c => !c.done), areas = allAreas().filter(a => S.cards.some(c => c.area === a && (view === ALBUM) === !!c.done));
  if (find.area && !areas.includes(find.area)) find.area = '';
  const free = freeMode(), list = shown(), add = () => editCard();
  const next = live.filter(c => c.when !== 'Someday' && monthsLeft(c.when) >= 0).sort(bySoon)[0], late = live.filter(c => monthsLeft(c.when) < 0).length;
  const go = v => () => { view = v; draw(); scrollTo(0, 0); };
  const seg = (id, on, label, fn, ico) => h('button', { type: 'button', id: 't-' + id, 'aria-pressed': String(on), onclick: fn }, ico && icon(ico), label);
  const choose = (id, label, opts, val, fn) => { const s = h('select', { id: 't-' + id, 'aria-label': label, onchange: e => { fn(e.target.value); draw(); } }, opts.map(([v, l]) => h('option', { value: v }, l))); s.value = val; return s; };
  const q = h('input', { type: 'text', inputmode: 'search', enterkeyhint: 'search', id: 't-q', 'aria-label': 'Search', placeholder: 'Search', autocomplete: 'off', value: find.q, oninput: e => { find.q = e.target.value; clearTimeout(q.t); q.t = setTimeout(draw, 220); } });
  const active = (find.area ? 1 : 0) + (find.q ? 1 : 0);
  if (!shell) {
    shell = { top: h('header', {}), day: h('.today', {}), rounds: h('div', {}), tools: h('div', {}), wall: h('div', {}), foot: h('div', {}) };
    scene = makeScene({ onRandom: surprise, onLove: loveNote, onNext: () => scene.next && viewCard(scene.next) });
    app.replaceChildren(shell.top, scene.root, shell.day, shell.rounds, shell.tools, shell.wall, shell.foot); scene.clock(); drawToday();
  }
  scene.next = next?.id; scene.update({ next: !!next, title: next?.title, when: next && eta(next.when) });
  shell.top.replaceChildren(
      h('.top', {},
        h('div', {}, h('h1', {}, S.title),
          h('button.from', { type: 'button', id: 't-set', onclick: settings, 'aria-label': 'Names and settings' }, 'From ', h('span.ink-red', {}, nameOf('red')), ' and ', h('span.ink-blue', {}, nameOf('blue'))), h('p.here', { hidden: true }, h('i', {}), h('span', {}))),
        h('.frank', {},
          h('.reg', {}, h('b', { 'aria-hidden': 'true' }, 'R'), h('span', {}, h('strong', {}, `${live.length} ${live.length === 1 ? 'dream' : 'dreams'} posted`),
            `${S.cards.length - live.length} delivered`,
            late ? h('span.lateline', {}, `${late} running late`) : null)),
          h('.date', { 'aria-hidden': 'true' }, dated(new Date())))));
  shell.tools.replaceChildren(...[
      h('.bar', {},
        h('nav.views', { 'aria-label': 'Pages' }, seg('board', view === BOARD, BOARD, go(BOARD), 'board'), seg('years', view === YEARS, YEARS, go(YEARS), 'date'), seg('album', view === ALBUM, ALBUM, go(ALBUM), 'album'),
          h('button.btn.add', { type: 'button', id: 't-add', onclick: add }, icon('plus'), h('span', {}, 'Post', h('i', {}, ' a dream'))))),
      h('.tools' + (toolsOpen ? '.open-tools' : ''), {},
        h('.whose', { role: 'group', 'aria-label': 'Whose dreams' }, [['all', 'All'], ['both', 'Ours'], [me, 'Mine'], [other(), poss(nameOf(other()))]].map(([k, l]) => seg('w-' + k, find.whose === k, l, () => { find.whose = k; draw(); }))),
        h('button.link.more', { type: 'button', id: 't-more', 'aria-expanded': String(toolsOpen), onclick: () => { toolsOpen = !toolsOpen; draw(); } }, icon('find'), active ? `Find (${active})` : 'Find'),
        h('.finders', {}, q, choose('area', 'Part of life', [['', 'Every part of life'], ...areas.map(a => [a, a])], find.area, v => find.area = v),
          view === BOARD && !free && choose('sort', 'Order', [['soon', 'Soonest first'], ['new', 'Newest first'], ['board', 'As on the board']], find.sort, v => find.sort = v),
          filtering() && h('button.link', { type: 'button', id: 't-clear', onclick: clearFind }, 'Clear'),
          free && list.length > 1 && h('button.link.tidy', { type: 'button', id: 't-tidy', onclick: tidy }, 'Tidy up'))),
      startersBar(live),
      store.sample && h('p.notice', {}, 'You are looking at a sample. Nothing is saved until you finish the setup steps.')].filter(Boolean));
  shell.wall.replaceChildren(wallFor(list, free, add));
  const done = S.cards.filter(c => c.done).sort((a, b) => a.done.localeCompare(b.done)), sig = done.map(c => c.id).join();
  if (shell.sig !== sig) { shell.sig = sig; shell.foot.replaceChildren(makeStreet(done, c => viewCard(c.id))); }
  if (free && list.length) { list.forEach(c => place(document.getElementById('c-' + c.id), c)); fitWall(); fillGaps(); }
  if (!arrived && list.length) { const w = wall(); w.classList.add('arrive'); setTimeout(() => w.classList.remove('arrive'), 700 + list.length * 60); }
  arrived = true;
  if (!dialog.open) {
    if (keep) document.getElementById(keep)?.querySelector(onMark ? '.mark' : '.open')?.focus({ preventScroll: true });
    if (focusId) { const e = document.getElementById(focusId); e?.focus({ preventScroll: true }); if (caret != null) e?.setSelectionRange(caret, caret); }
  }
  fresh = null; onChange?.(); drawHere(); drawRounds();
}
/* ---------- little pleasures ---------- */
function startersBar(live) {
  const n = live.filter(c => c.starter).length; if (!n) return null;
  return h('p.starters', {}, h('span', {}, `${n} ${n === 1 ? 'stamp is a starter' : 'stamps are starters'}. Change one and it becomes yours.`), h('button.link', { type: 'button', id: 't-start', onclick: () => {
    const ids = S.cards.filter(c => c.starter).map(c => c.id), set = v => Object.fromEntries(ids.map(i => [i, { gone: v }]));
    quiet(store.patchMany(set(Date.now()))); say('Starters removed.', 'Undo', () => quiet(store.patchMany(set(null))));
  } }, 'Remove all starters'));
}
function surprise() {
  const l = S.cards.filter(c => !c.done); if (!l.length) return editCard(null, nextIdea());
  const c = l[Math.floor(Math.random() * l.length)], b = document.querySelector('.balloon');
  if (!calm()) b.animate([{ translate: '0 0' }, { translate: '0 -34px', rotate: '5deg' }, { translate: '0 0' }], { duration: 800, easing: 'cubic-bezier(.3,0,.2,1)' });
  setTimeout(() => viewCard(c.id), calm() ? 0 : 560);
}
const here = () => Date.now() - (live.presence[other()] || 0) < 130000;
function drawHere() { const p = document.querySelector('.here'); if (!p) return; p.hidden = !here(); p.lastChild.textContent = `${nameOf(other())} is here now`; }
const ago = at => { const m = Math.max(0, Math.round((Date.now() - at) / 6e4)); return m < 2 ? 'just now' : m < 60 ? `${m} minutes ago` : m < 120 ? 'an hour ago' : m < 1440 ? `${Math.floor(m / 60)} hours ago` : m < 2880 ? 'yesterday' : `${Math.floor(m / 1440)} days ago`; };
function onLive(l) {
  live = l; if (!S) return; drawHere(); const p = l.planes[other()], k = 'plane-' + store.uid;
  if (p && p.at > (+local(k) || 0) && shell) { if (!store.sample) local(k, p.at); else if (p.at < Date.now() - 6e4 || p.at === onLive.last) return drawToday(); onLive.last = p.at; flyPlane(p.text, other()); say(`${nameOf(other())}: ${p.text}`); }
  drawToday();
}
function loveNote() {
  const own = h('input', { type: 'text', id: 'f-love', maxlength: 60, autocomplete: 'off', placeholder: 'Or write your own' });
  const send = text => { dialog.close(); quiet(store.plane(me, text)); flyPlane(text, me); };
  show('Send love', 'small', h('form.sheet', { onsubmit: e => { e.preventDefault(); const v = own.value.trim(); v ? send(v) : own.focus(); } }, h('.head', {}, h('h2', {}, `A paper plane for ${nameOf(other())}`), closeX()),
    h('p', { style: 'margin:-6px 0 16px' }, here() ? 'It flies across their screen now.' : 'It flies across their screen when they open the board.'),
    h('.quick', {}, NOTES.map(n => h('button.btn.quiet', { type: 'button', onclick: () => send(n) }, n))),
    h('.reply', { style: 'margin-top:16px' }, own, h('button.btn', { type: 'submit' }, 'Fly it'))));
}
/* ---------- habits: a small promise tied to a dream ---------- */
const doers = c => ['red', 'blue'].filter(i => c.pins?.[i]);
const streakLine = c => { const who = c.pins?.[me] ? me : doers(c)[0]; return who ? streakText(streak(logs[c.id]?.[who], c.habit.n, dayKey()), c.habit.n) : ''; };
function mark(c, k = dayKey(), el) {
  const on = !logs[c.id]?.[me]?.[k], mate = other(), first = (logs[c.id]?.[mate] || {})[k];
  quiet(store.log(c.id, me, k, on)); adopt(c.id);
  if (!on || k !== dayKey()) return;
  const s = streak({ ...logs[c.id]?.[me], [k]: true }, c.habit.n, k), b = el?.getBoundingClientRect(), big = [7, 30, 50, 100, 365].includes(s.n) && s.unit === 'day' && s.n;
  if (b && (big || (first && c.pins[mate]))) burst(b.left + b.width / 2, b.top + b.height / 2, big ? 30 : 16);
  say(big ? `${big} days in a row!` : first && c.pins[mate] ? 'You both did it today.' : s.n > 1 ? `Stamped. ${s.n} ${s.unit} streak.` : 'Stamped for today.');
}
function drawRounds() {
  if (!shell) return;
  const act = document.activeElement?.closest?.('.rounds button')?.id, l = S.cards.filter(c => c.habit && !c.done && c.pins?.[me]), now = dayKey();
  if (!l.length) return shell.rounds.replaceChildren();
  const left = l.filter(c => !logs[c.id]?.[me]?.[now]).length;
  shell.rounds.replaceChildren(h('section.rounds', {}, h('h2', {}, left ? 'Today’s rounds' : 'Rounds done for today'), h('ul', {}, l.map(c => {
    const mine = logs[c.id]?.[me] || {}, s = streak(mine, c.habit.n, now), did = !!mine[now], mate = c.pins[other()] && other();
    const b = h('button.press.ink-' + me, { type: 'button', id: 'p-' + c.id, 'aria-pressed': String(did), 'aria-label': `${c.habit.t}, ${did ? 'done today' : 'not done yet today'}`, onclick: () => mark(c, now, b) }, h('b', {}, did ? String(new Date().getDate()) : ''), h('span', {}, did ? MONTHS[new Date().getMonth()].slice(0, 3) : 'Stamp'));
    return h('li', {}, b, h('div', {}, h('strong', {}, c.habit.t), h('p', {}, [streakText(s, c.habit.n) || 'Start today', c.habit.n < 7 && s.n && `${Math.min(s.week, c.habit.n)} of ${c.habit.n} this week`, mate && (logs[c.id]?.[mate]?.[now] ? `${nameOf(mate)} did it` : `${nameOf(mate)} not yet`)].filter(Boolean).join(', ')),
      h('.dots', { 'aria-hidden': 'true' }, Array.from({ length: 7 }, (_, i) => { const k = shift(now, i - 6), on = doers(c).filter(w => logs[c.id]?.[w]?.[k]); return h('i' + on.map(w => '.' + w).join('')); })),
      h('button.link', { type: 'button', id: 'q-' + c.id, onclick: () => viewCard(c.id) }, `For: ${c.title}`)));
  }))));
  if (act) document.getElementById(act)?.focus({ preventScroll: true });
}
function onLogs(l) { logs = l; if (!shell || !S) return; for (const e of document.querySelectorAll('.streak')) { const c = S.cards.find(x => x.id === e.dataset.id); if (c?.habit) e.textContent = streakLine(c); } drawRounds(); onChange?.(); }
// Five weeks on the back of the stamp. The last seven days can be corrected.
function habitDays(c) {
  const now = dayKey(), start = shift(sunday(now), -28), names = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], mine = c.pins?.[me] && !c.done;
  return h('.month', {}, names.map(n => h('span.wd', { 'aria-hidden': 'true' }, n)), Array.from({ length: 35 }, (_, i) => {
    const k = shift(start, i), on = doers(c).filter(w => logs[c.id]?.[w]?.[k]), n = String(+k.slice(8)), cls = on.map(w => '.' + w).join('') + (k === now ? '.now' : '');
    return mine && k <= now && k > shift(now, -7) ? h('button' + cls, { type: 'button', id: 'd-' + k, 'aria-pressed': String(on.includes(me)), 'aria-label': `${nice(k)}, ${on.length ? 'done by ' + on.map(nameOf).join(' and ') : 'not done'}`, onclick: e => mark(c, k, e.currentTarget) }, n) : h('span' + cls + (k > now ? '.later' : ''), {}, n);
  }));
}

/* ---------- look back at a year ---------- */
const logDays = y => { let n = 0; for (const l of Object.values(logs)) for (const w of ['red', 'blue']) for (const [k, on] of Object.entries(l[w] || {})) if (on && k.startsWith(y)) n++; return n; };
function yearBar() {
  const ys = new Set(S.cards.filter(c => c.done).map(c => c.done.slice(0, 4))); ys.add(String(new Date().getFullYear()));
  return h('.yearbar', {}, h('span', {}, 'Look back at'), [...ys].sort().reverse().slice(0, 6).map(y => h('button.btn.quiet', { type: 'button', onclick: () => yearBook(y) }, y)));
}
async function yearBook(y) {
  let days = {}; try { days = await Promise.race([store.allDays(), wait(4000).then(() => ({}))]); } catch {}
  const done = S.cards.filter(c => c.done?.startsWith(y)).sort((a, b) => a.done.localeCompare(b.done)), posted = S.cards.filter(c => c.made > 1 && new Date(c.made).getFullYear() === +y).length;
  const asked = Object.entries(days).filter(([k, d]) => k.startsWith(y) && d.red && d.blue).length, kept = logDays(y), wait4 = S.cards.filter(c => !c.done).sort(bySoon).slice(0, 4);
  const n = (v, one, many) => v ? h('li', {}, h('b', {}, String(v)), ' ', v === 1 ? one : many) : null;
  const sums = [n(done.length, 'dream came true', 'dreams came true'), n(kept, 'habit day stamped', 'habit days stamped'), n(posted, 'new dream posted', 'new dreams posted'), n(asked, 'question answered together', 'questions answered together')].filter(Boolean);
  const pages = [() => h('.cover', {}, h('.big', {}, y), h('p.hand', {}, `The year of ${nameOf('red')} and ${nameOf('blue')}`)),
    ...done.map(c => () => h('.memory', {}, h('.holder.slot.M', {}, h('.stamp', { '--tilt': '-2deg' }, h('div', {}, face(albumFace(c))), h('.cancel', inkVars(c.ink), dated(day(c.done), 214)))), h('div', {}, h('h2', {}, c.title), h('p', {}, nice(c.done)), c.doneWords && h('p.hand', {}, c.doneWords), c.why && h('p', {}, `You wanted it because: ${c.why}`)))),
    () => h('.sums', {}, sums.length ? h('ul', {}, sums) : h('p.hand', {}, 'This year is still being written. Stamp something today.')),
    ...(wait4.length ? [() => h('.sums', {}, h('h2', {}, 'Still on the way'), h('ul.way', {}, wait4.map(c => h('li', {}, c.title, h('span', {}, c.when === 'Someday' ? 'someday' : longDate(c.when))))))] : [])];
  let at = 0; const page = h('.page', { tabindex: -1, 'aria-live': 'polite' }), dots = h('.steps-bar', { 'aria-hidden': 'true' }, pages.map(() => h('i')));
  const back = h('button.btn.quiet', { type: 'button', onclick: () => go(-1) }, 'Back'), next = h('button.btn', { type: 'button', onclick: () => go(1) }, 'Next');
  function go(d) {
    if (at + d >= pages.length) return dialog.close(); at = Math.max(0, at + d); page.replaceChildren(pages[at]()); [...dots.children].forEach((x, i) => x.className = i <= at ? 'on' : ''); back.disabled = !at; next.textContent = at === pages.length - 1 ? 'Close' : 'Next';
    if (d && !calm()) page.animate([{ transform: `translateX(${d * 60}px) rotate(${d * 1.5}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
  }
  show(`Look back at ${y}`, 'book', h('.bookin', { onkeydown: e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); } }, h('.head', {}, dots, closeX()), page, h('.row', {}, back, next)));
  go(0); next.focus();
}
// One question a day. Answers stay sealed until both have written.
const question = key => { const n = Math.floor(new Date(key + 'T12:00').getTime() / 864e5); return QUESTIONS[n % QUESTIONS.length]; };
function drawToday() {
  if (!shell) return; const box = shell.day, typing = box.querySelector('#f-ans'); if (typing && (typing.value || typing === document.activeElement) && !daily[me]) return;
  const q = daily.q || question(today0), mine = daily[me], theirs = daily[other()], them = nameOf(other()), p = live.planes[other()];
  const input = h('input', { type: 'text', id: 'f-ans', maxlength: 160, autocomplete: 'off', 'aria-label': `Your answer: ${q}`, placeholder: 'Your answer' });
  box.replaceChildren(
    h('section.telegram', {}, h('h2', {}, q),
      mine ? h('.answers', {}, h(`p.hand.ink-${me}`, {}, mine), theirs ? h(`p.hand.ink-${other()}`, {}, theirs) : h('p', {}, `Sealed until ${them} answers.`))
        : h('form.reply', { onsubmit: e => { e.preventDefault(); const v = input.value.trim(); if (!v) return input.focus(); input.value = ''; daily = { ...daily, [me]: v }; quiet(store.answer(today0, me, v, q)); drawToday(); if (theirs) burst(innerWidth / 2, 320, 20); } }, input, h('button.btn', { type: 'submit' }, 'Answer')),
      !mine && theirs ? h('p', {}, `${them} has answered. Write yours to read it.`) : null,
      h('button.link', { type: 'button', onclick: pastDays }, 'Past answers')),
    h('section.lastplane', {}, h('p.hand', {}, p ? `“${p.text}”` : `No plane from ${them} yet.`), h('p', {}, p ? `${them}, ${ago(p.at)}` : 'Send the first one.'), h('button.link', { type: 'button', onclick: loveNote }, p ? 'Fly one back' : 'Fly a note')));
}
async function pastDays() {
  let all; try { all = await store.allDays(); } catch { return say('Past answers did not load. Check your internet.'); }
  const l = Object.entries(all).filter(([k, d]) => k !== today0 && d.red && d.blue).sort((a, b) => b[0].localeCompare(a[0]));
  show('Past answers', 'small', h('.sheet', {}, h('.head', {}, h('h2', {}, 'Past answers'), closeX()), l.length ? h('ul.past', {}, l.map(([, d]) => h('li', {}, h('h3', {}, d.q), ['red', 'blue'].map(i => h(`p.hand.ink-${i}`, {}, d[i]))))) : h('p', {}, 'When you both answer a daily question, it is kept here.')));
}
// Stamps take turns coming alive, so the page moves without shouting.
function perform(img) {
  if (!img || img.live || calm() || dragging) return; img.live = true; const n = new Image(); n.src = artSrc(img.dataset.art, img.dataset.ink, true);
  n.decode().then(() => { img.src = n.src; setTimeout(() => { img.src = artSrc(img.dataset.art, img.dataset.ink); img.live = false; }, LIVE_MS); }).catch(() => { img.live = false; });
}
setInterval(() => {
  if (document.hidden || dialog.open || !shell || calm()) return;
  const l = [...document.querySelectorAll('.wall .open img[data-art]')].filter(i => { const b = i.getBoundingClientRect(); return !i.live && b.top > 0 && b.bottom < innerHeight; }); perform(l[Math.floor(Math.random() * l.length)]);
}, 2400);
function newDay() { const k = today(); if (k === today0) return; today0 = k; daily = {}; stopDay?.(); stopDay = store.listenDay(k, d => { daily = d; drawToday(); }); drawToday(); }
let version;
async function checkVersion() { try { const v = (await (await fetch('version.txt', { cache: 'no-store' })).text()).trim(); if (version && v !== version) { version = v; say('The board has something new.', 'Refresh', () => location.reload()); } version = v; } catch {} }
function tick() { if (!S || !store) return; const d = today0; newDay(); scene?.clock(); if (d !== today0) draw(); drawHere(); if (!document.hidden) store.beat(me, Date.now()).catch(() => {}); }
setInterval(tick, 50000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); checkVersion(); } });

function tidy() {
  const u = unit(), W = wall().clientWidth, before = {}, after = {}, taken = [];
  for (const c of shown()) {
    const el = document.getElementById('c-' + c.id), w = el.offsetWidth, hgt = el.offsetHeight;
    before[c.id] = { x: c.x, y: c.y };
    const p = freeSpot(w, hgt, taken, W); taken.push({ ...p, w, h: hgt });
    after[c.id] = { x: W - w ? p.l / (W - w) : 0, y: p.t / u };
  }
  quiet(store.patchMany(after)); say('Stamps lined up.', 'Undo', () => quiet(store.patchMany(before)));
}
function freeSpot(w, hgt, taken, W, gap = 34) {
  for (let t = 26; ; t += 12) for (let l = 0; l <= W - w; l += 12)
    if (!taken.some(r => l < r.l + r.w + gap && l + w + gap > r.l && t < r.t + r.h + gap + 8 && t + hgt + gap + 8 > r.t)) return { l, t };
}


/* ---------- dialogs ---------- */
function show(label, kind, ...kids) { onChange = null; dialog.dirty = false; dialog.setAttribute('aria-label', label); dialog.className = kind || ''; dialog.replaceChildren(...kids); if (!dialog.open) dialog.showModal(); dialog.scrollTop = 0; }
const closeX = () => h('button.x', { type: 'button', 'aria-label': 'Close', onclick: () => dialog.close() }, icon('x'));
dialog.addEventListener('pointerdown', e => { if (e.target === dialog && !dialog.dirty) dialog.close(); });
dialog.addEventListener('input', e => { if (e.target.closest('.guard')) dialog.dirty = true; });
dialog.addEventListener('cancel', e => { if (dialog.dirty) { e.preventDefault(); say('You have changes here. Press Cancel to throw them away.'); dialog.dirty = false; } });
dialog.addEventListener('close', () => { if (!dialog.open) { onChange = null; dialog.replaceChildren(); } });

function viewCard(id) {
  let c = S.cards.find(x => x.id === id); if (!c) return;
  const steps = h('ul.steps', {}), stepsHead = h('h3', {}), money = h('.money', {}), notes = h('ul.notes', {}), habit = h('.habit', {}), lines = h('ul.lines', {}), holder = h('.holder.slot.M', {});
  const field = (idf, label, props = {}) => h('input', { type: 'text', id: idf, 'aria-label': label, placeholder: label, autocomplete: 'off', ...props });
  const stepIn = field('f-step', 'Add a step', { maxlength: 120, enterkeyhint: 'done' }), noteIn = field('f-note', 'Write a line', { maxlength: 240, enterkeyhint: 'send' }), saveIn = field('f-save', 'Add an amount', { inputmode: 'numeric', maxlength: 12 });
  const mini = (input, label, fn) => h('form.reply', { onsubmit: e => { e.preventDefault(); const v = input.value.trim(); if (!v) return input.focus(); if (fn(v) !== false) input.value = ''; } }, input, h('button.btn.quiet', { type: 'submit' }, label));
  let last = '';
  function refresh() {
    c = S.cards.find(x => x.id === id); if (!c) return dialog.close();
    const st = stepsOf(c), did = st.filter(([, s]) => s.d).length;
    stepsHead.textContent = st.length ? `Steps, ${did} of ${st.length} done` : 'Steps';
    const focusStep = steps.contains(document.activeElement) ? document.activeElement.id : null;
    steps.replaceChildren(...st.map(([k, s]) => h('li', {}, h('label', {}, h('input', { type: 'checkbox', id: 's-' + k, checked: s.d, onchange: e => { const on = e.target.checked, rest = st.filter(([i]) => i !== k); quiet(change(id, { ['steps.' + k]: { ...s, d: on } })); if (on && !c.done && rest.every(([, x]) => x.d)) { const b = holder.getBoundingClientRect(); burst(b.left + b.width / 2, Math.max(80, b.top + b.height / 2), 24); say('Every step is done. Did it come true?', 'We did it', () => deliver(id)); } } }), h('span', {}, s.t)),
      h('button.x', { type: 'button', id: 'x-' + k, 'aria-label': `Remove step: ${s.t}`, onclick: () => quiet(change(id, { ['steps.' + k]: null })) }, icon('x')))));
    if (focusStep) document.getElementById(focusStep)?.focus();
    const pct = c.cost ? Math.min(100, Math.max(0, (c.saved || 0) / c.cost * 100)) : 0;
    money.replaceChildren(...(c.cost ? [h('h3', {}, 'Money'), h('p', {}, h('b', {}, rs(c.saved)), ` saved of ${rs(c.cost)}`, (c.saved || 0) >= c.cost ? '. You have enough!' : `. ${rs(c.cost - (c.saved || 0))} to go.`),
      h('.meter', { role: 'progressbar', 'aria-label': 'Saved', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(pct) }, h('span', { style: `width:${pct}%` }))] : []));
    alive.hidden = !growing(c) || did === st.length; alive.textContent = c.photo ? 'The picture gets clearer with each step.' : 'The picture fills with colour as you tick steps.';
    const hf = habit.contains(document.activeElement) ? document.activeElement.id : null, mineLog = c.pins?.[me] ? me : doers(c)[0];
    habit.replaceChildren(...(c.habit ? [h('h3', {}, 'Habit'), h('p', {}, h('b', {}, c.habit.t), `. ${everyText(c.habit.n)}. `, streakText(streak(logs[id]?.[mineLog], c.habit.n, dayKey()), c.habit.n)), habitDays(c)] : c.done ? [] : [h('button.link', { type: 'button', onclick: () => editCard(c, { focus: 'f-habit' }) }, 'Add a small habit that gets you there')]));
    if (hf) document.getElementById(hf)?.focus();
    saveForm.hidden = !c.cost || !!c.done;
    notes.replaceChildren(...(c.notes || []).slice().sort((a, b) => a.at - b.at).map(n => h('li', {}, h(`b.ink-${n.by}`, {}, nameOf(n.by) + ': '), h(`span.ink-${n.by}`, {}, n.text))));
    const e = eta(c.when);
    lines.replaceChildren(...[c.done ? `Delivered ${nice(c.done)}` : c.when === 'Someday' ? 'Someday' : `By ${longDate(c.when)}, ${e}`, `${whoseLabel(whoseIs(c))}, ${c.area}`, c.made > 1 ? `Posted by ${nameOf(c.by)}, ${nice(new Date(c.made).toISOString().slice(0, 10))}` : null].filter(Boolean).map(t => h('li', {}, t)));
    const sig = JSON.stringify([c.title, c.art, c.ink, c.photo, c.when, c.done, c.pins, c.area, S.people, growing(c)]);
    if (sig !== last) { last = sig; holder.replaceChildren(h('.stamp', { '--tilt': '1.5deg' }, h('div', {}, face(c, null, true)), c.done ? h('.cancel', inkVars(c.ink), dated(day(c.done), 214)) : h('.mark', { style: 'pointer-events:none' }, heart(c.pins)))); }
    else if (growing(c)) holder.querySelector('.pic')?.style.setProperty('--p', progress(c));
  }
  const alive = h('p.hint', {});
  const saveForm = mini(saveIn, 'Add', v => { const n = Number(v.replace(/[,\s]|rs\.?/gi, '')); if (!Number.isFinite(n) || !n) { say('Type a number, like 5000. Use -5000 to take money out.'); return false; } quiet(store.addSaved(id, n)); adopt(id); });
  let dayPhoto = null;
  if (c.donePhoto) { const img = h('img', { alt: `Photo from the day: ${c.title}`, width: 1000, height: Math.round(1000 / (c.doneRatio || 1)) }); store.photo(c.donePhoto).then(p => p && (img.src = p.data)).catch(() => say('The photo did not load. Check your internet.')); dayPhoto = c.done && h('figure', {}, img, c.doneWords && h('figcaption.hand', {}, c.doneWords)); }
  const link = c.link && safeLink(c.link), d = ym(c.when);
  const nextDay = d && new Date(Date.UTC(d.y, d.m, 2)).toISOString().slice(0, 10).replace(/-/g, '');
  const cal = !c.done && d && `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: c.title, dates: `${nextDay.slice(0, 6)}01/${nextDay}` })}`;
  show(c.title, 'wide', h('.card', {},
    h('.side', {}, h('.head', { style: 'margin:0 0 4px;justify-content:flex-end' }, closeX()), holder, lines,
      (link || cal) && h('.links', {}, link && h('a', { href: link, target: '_blank', rel: 'noopener noreferrer' }, 'Open the link'), cal && h('a', { href: cal, target: '_blank', rel: 'noopener noreferrer' }, 'Add to Google Calendar'))),
    h('.msg', {}, h('h2', {}, c.title), dayPhoto, c.why && h('.why', {}, h('h3', {}, 'Why'), h('p.hand', {}, c.why)), c.words && h('p.hand', {}, c.words),
      h('section', {}, stepsHead, alive, steps, !c.done && mini(stepIn, 'Add', v => { quiet(change(id, { ['steps.' + crypto.randomUUID().slice(0, 8)]: { t: v, d: false, at: Date.now() } })); })),
      h('section', {}, habit),
      h('section', {}, money, saveForm),
      h('section', {}, h('h3', {}, 'Notes to each other'), notes, mini(noteIn, 'Send', v => { quiet(store.note(id, { by: me, text: v, at: Date.now() })); adopt(id); }))),
    h('.foot', {}, c.done ? h('button.btn', { type: 'button', onclick: () => deliver(id) }, 'Change photo') : h('button.btn', { type: 'button', onclick: () => deliver(id) }, 'We did it'),
      h('button.btn.quiet', { type: 'button', onclick: () => editCard(c) }, 'Edit'),
      c.done && h('button.link', { type: 'button', onclick: () => { dialog.close(); quiet(store.patch(id, { done: null })); say('Back on the board.', 'Undo', () => quiet(store.patch(id, { done: c.done }))); } }, 'Not done yet'),
      h('button.link.push', { type: 'button', onclick: () => {
        dialog.close(); quiet(store.patch(id, { gone: Date.now() }));
        say('Stamp removed. It stays in the bin in Settings.', 'Undo', () => quiet(store.patch(id, { gone: null })));
      } }, 'Remove'))));
  if (c.done && !stepsOf(c).length) stepsHead.parentElement.hidden = true;
  refresh(); onChange = refresh;
  dialog.querySelector('.x').focus();
}

/* ---------- a dream comes true: the photo is required ---------- */
function deliver(id) {
  const c = S.cards.find(x => x.id === id); if (!c) return;
  let photo = null, busy = false, has = !!c.donePhoto;
  const err = h('p.err', { role: 'alert' }), file = h('input', { type: 'file', accept: 'image/*', id: 'f-day', 'aria-label': 'Photo from the day, required', onchange: () => take(file.files[0]) });
  const inner = h('.drop-in', {}, icon('camera'), h('b', {}, 'Add a photo from the day'), h('span', {}, 'Needed to finish. It goes on the stamp in your album.'));
  const zone = h('.drop', {}, inner, file);
  const showPhoto = src => { inner.replaceChildren(h('img', { src, alt: 'Chosen photo' }), h('span', {}, 'Press to change it')); };
  async function take(f) { if (!f) return; err.textContent = ''; busy = true; try { photo = await shrink(f); has = true; showPhoto(photo.data); dialog.dirty = true; } catch (e) { err.textContent = e.message; } busy = false; }
  if (c.donePhoto) store.photo(c.donePhoto).then(p => p && !photo && showPhoto(p.data)).catch(() => {});
  const date = h('input', { type: 'date', id: 'f-date', max: today(), value: c.done || today() }), words = h('textarea', { id: 'f-day-words', maxlength: 600, placeholder: 'What do you want to remember?' }); words.value = c.doneWords || '';
  const save = h('button.btn', { type: 'submit' }, c.done ? 'Save' : 'Postmark it');
  const form = h('form.sheet.guard', { novalidate: true, ondragover: e => e.preventDefault(), ondrop: e => { e.preventDefault(); take(e.dataTransfer.files[0]); }, onpaste: e => take([...e.clipboardData.files][0]), onsubmit: async e => {
    e.preventDefault();
    if (busy) { err.textContent = 'The photo is still loading. Try again in a second.'; return; }
    if (!has) { err.textContent = 'Add a photo from the day first.'; file.focus(); return; }
    if (!date.value || date.value > today()) { err.textContent = 'Pick the day it happened. It cannot be in the future.'; date.focus(); return; }
    const next = { done: date.value, doneWords: words.value.trim() }, old = c.donePhoto, was = c.done, label = save.textContent;
    save.disabled = true; save.textContent = 'Saving…';
    try {
      if (photo) { next.donePhoto = await attempt(store.addPhoto(photo)) || null; next.doneRatio = photo.w / photo.h; if (!next.donePhoto) throw new Error('photo not saved'); }
      if (!was) { // bring the postmark down before it goes to the album
        const k = h('.cancel', inkVars(c.ink), dated(day(date.value), 214)), done = { ...c, ...next };
        show('Delivered', 'small', h('.finale', {}, h('.holder.slot.M', {}, h('.stamp', { '--tilt': '-2deg' }, h('div', {}, face(albumFace(done), photo?.data)), k)), h('h2', {}, 'Delivered!')));
        if (!calm()) { k.animate([{ transform: 'rotate(6deg) scale(2.3)', opacity: 0 }, { transform: 'rotate(-9deg) scale(.95)', opacity: 1, offset: .6 }, { transform: 'rotate(-9deg)' }], { duration: 420, delay: 350, fill: 'backwards', easing: 'cubic-bezier(.3,0,.2,1)' }); }
        setTimeout(() => burst(innerWidth / 2, innerHeight / 2, 30), 620);
        const saved = attempt(change(id, next)); await wait(1900); await saved; dialog.close();
        say('It is in your album now.', 'See the album', () => { find = { ...find, whose: 'all', area: '', q: '' }; view = ALBUM; draw(); scrollTo(0, 0); });
      } else { await attempt(change(id, next)); dialog.close(); say('Saved.'); }
      if (photo && old) store.removePhoto(old).catch(() => {});
    } catch (x) { console.error(x); if (form.isConnected) { err.textContent = 'That did not save. Check your internet and try again.'; save.disabled = false; save.textContent = label; } else { dialog.close(); say('That did not save. Check your internet and try again.'); } }
  } },
    h('.head', {}, h('h2', {}, c.done ? 'Change the day' : 'You did it!'), closeX()),
    h('p', { style: 'margin:-8px 0 16px' }, c.title),
    h('.field', {}, zone),
    h('.field', {}, h('label', { for: 'f-date' }, 'When did it happen?'), date),
    h('.field', {}, h('label', { for: 'f-day-words' }, 'How was it? (optional)'), words),
    err, h('.row', {}, save, h('button.btn.quiet', { type: 'button', onclick: () => dialog.close() }, 'Cancel')));
  show('Deliver this dream', 'small', form);
}

async function shrink(file) {
  const url = URL.createObjectURL(file), im = new Image();
  try { im.src = url; await im.decode(); } catch { throw new Error('This photo type cannot be opened here. Try a JPG or PNG.'); } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
  // A Firestore record holds under 1 MB, so step down until the photo fits.
  for (const [max, q] of [[1400, .82], [1200, .76], [1000, .7], [800, .62], [600, .55]]) {
    const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(im.naturalWidth * k)); cv.height = Math.max(1, Math.round(im.naturalHeight * k));
    const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, 0, cv.width, cv.height);
    const data = cv.toDataURL('image/jpeg', q);
    if (data.length < 700000) return { data, w: cv.width, h: cv.height };
  }
  throw new Error('This photo is too big. Try a smaller one.');
}
const radios = (name, opts, val, cls = '', inner = (v, l) => l) => h('.picks' + cls, {}, Object.entries(opts).map(([v, label]) => h('label', { title: cls ? label : null }, h('input', { type: 'radio', name, value: v, checked: v === val, 'aria-label': label }), h('span', cls === '.inks' ? { '--c': INKS[v].B } : {}, inner(v, label)))));


function editCard(c, pre = {}) {
  let photo = null, photoSrc = null, removed = false, busy = false, artPicked = !!c || !!pre.art;
  const err = h('p.err', { role: 'alert' }), OTHER = '__other';
  const startArea = c?.area || pre.area || find.area || 'Us', d0 = c ? ym(c.when) : pre.when ? ym(pre.when) : null, now = new Date();
  const file = h('input', { type: 'file', accept: 'image/*', 'aria-label': 'Use a photo', onchange: () => take(file.files[0]) });
  const off = h('button.link', { type: 'button', hidden: !c?.photo, onclick: () => { photo = photoSrc = null; removed = true; file.value = ''; proof(); } }, 'Use a drawing instead');
  async function take(f) { if (!f) return; err.textContent = ''; busy = true; try { photo = await shrink(f); photoSrc = photo.data; removed = false; dialog.dirty = true; proof(); } catch (e) { err.textContent = e.message; } busy = false; }
  const text = (id, val, props) => h('input', { type: 'text', id, value: val || '', autocomplete: 'off', ...props });
  const select = (id, opts, val) => { const s = h('select', { id }, opts.map(([v, l]) => h('option', { value: v }, l))); s.value = val; return s; };
  const title = text('f-title', c?.title || pre.title, { maxlength: 90, placeholder: 'See the northern lights' });
  const words = h('textarea', { id: 'f-words', maxlength: 1200 }); words.value = c?.words || '';
  const why = text('f-why', c?.why, { maxlength: 200, placeholder: 'Because we always talk about it' });
  const habit = text('f-habit', c?.habit?.t, { maxlength: 60, placeholder: 'Walk for 20 minutes' }), often = select('f-often', [7, 6, 5, 4, 3, 2, 1].map(n => [String(n), everyText(n)]), String(c?.habit?.n || 7));
  const reveal = h('input', { type: 'checkbox', id: 'f-reveal', checked: c?.reveal !== false });
  const area = select('f-area', [...allAreas().map(a => [a, a]), [OTHER, 'Other (type your own)']], startArea);
  const areaNew = text('f-area-new', '', { maxlength: 28, 'aria-label': 'Name this part of life', placeholder: 'Name it, like Family' }); areaNew.hidden = true;
  const y0 = Math.min(now.getFullYear(), d0?.y || 9999);
  const year = select('f-year', [['', 'Someday'], ...Array.from({ length: now.getFullYear() + 20 - y0 }, (_, i) => [String(y0 + i), String(y0 + i)])], d0 ? String(d0.y) : '');
  const month = select('f-month', MONTHS.map((m, i) => [String(i + 1).padStart(2, '0'), m]), String((d0 ? d0.m : (now.getMonth() + 1) % 12) + 1).padStart(2, '0'));
  const monthField = h('.field', {}, h('label', { for: 'f-month' }, 'Month'), month);
  const whenHint = h('p.hint', {});
  const cost = text('f-cost', c?.cost ? c.cost.toLocaleString('en-IN') : '', { inputmode: 'numeric', maxlength: 14, placeholder: '50,000' }), link = text('f-link', c?.link, { inputmode: 'url', maxlength: 600, placeholder: 'A map, a video, a shop' });
  const ink0 = c?.ink || pre.ink || Object.keys(INKS)[S.cards.length % 6];
  const whose0 = c ? whoseIs(c) : find.whose !== 'all' ? find.whose : 'both';
  const arts = radios('art', Object.fromEntries(Object.entries(ART).map(([k, a]) => [k, a.name])), c?.art || pre.art || AREA_ART[startArea] || 'marigold', '.art', v => h('img', { src: artSrc(v, ink0), alt: '' }));
  const stage = h('.slot.M', {}), save = h('button.btn', { type: 'submit' }, c ? 'Save changes' : 'Post it');
  const values = () => { const v = new FormData(form), w = v.get('whose'); let a = area.value === OTHER ? areaNew.value.trim().replace(/\s+/g, ' ') : area.value; a = allAreas().find(x => x.toLowerCase() === a.toLowerCase()) || a;
    return { title: title.value.trim(), words: words.value.trim(), why: why.value.trim(), habit: habit.value.trim() ? { t: habit.value.trim(), n: +often.value } : null, reveal: reveal.checked, area: a, when: year.value ? `${year.value}-${month.value}` : 'Someday', ink: v.get('ink'), art: v.get('art'), size: v.get('size'), pins: { red: w !== 'blue', blue: w !== 'red' } }; };
  function proof() { // the live stamp beside the form
    const v = values(), src = photoSrc;
    stage.replaceChildren(h('.stamp', { '--tilt': '-2deg' }, h('div', {}, face({ ...v, steps: {}, area: v.area || 'Other', title: v.title || 'Your dream here', photo: null, ratio: photo ? photo.w / photo.h : c?.ratio }, src)), h('.mark', { style: 'pointer-events:none' }, heart(v.pins))));
    off.hidden = !src; arts.hidden = !!src; areaNew.hidden = area.value !== OTHER; monthField.hidden = !year.value;
    whenHint.textContent = year.value ? `That is ${eta(v.when)}.` : 'No date yet. You can set one later.';
  }
  const form = h('form.make.guard', { novalidate: true, oninput: e => {
    if (e.target.name === 'art') artPicked = true;
    if (e.target === area) { if (!artPicked && AREA_ART[area.value]) form.querySelector(`[name=art][value=${AREA_ART[area.value]}]`).checked = true; if (area.value === OTHER) { areaNew.hidden = false; areaNew.focus(); } }
    if (e.target.name === 'ink') for (const i of arts.querySelectorAll('input')) i.nextSibling.firstChild.src = artSrc(i.value, e.target.value);
    if (e.target !== file) proof();
  }, ondragover: e => e.preventDefault(), ondrop: e => { e.preventDefault(); take(e.dataTransfer.files[0]); }, onpaste: e => take([...e.clipboardData.files][0]), onsubmit: async e => {
    e.preventDefault();
    const stop = (m, el) => { err.textContent = m; el?.focus(); };
    if (busy) return stop('The photo is still loading. Try again in a second.');
    const next = values(), money = Number(cost.value.replace(/[,\s]|rs\.?/gi, '')), url = safeLink(link.value);
    if (!next.title) return stop('Give this dream a short name first.', title);
    if (!next.area) return stop('Type a name for this part of life.', areaNew);
    if (!Number.isFinite(money) || money < 0) { extra.open = true; return stop('The cost should be a number, like 50000.', cost); }
    if (url === null) { extra.open = true; return stop('That link does not look right. Copy the full address.', link); }
    next.cost = money || null; next.link = url;
    const id = c?.id || crypto.randomUUID(), label = save.textContent;
    save.disabled = true; save.textContent = 'Posting…';
    try {
      if (area.value === OTHER && !AREAS.includes(next.area)) quiet(store.addArea(next.area)); // shows in the list from now on
      const old = c?.photo;
      if (photo) { next.photo = await attempt(store.addPhoto(photo)); if (!next.photo) throw new Error('photo not saved'); next.ratio = photo.w / photo.h; }
      else if (removed) { next.photo = null; next.ratio = null; }
      if (c) await attempt(change(id, next));
      else {
        const u = wall() ? unit() : 1, W = wall()?.clientWidth || 1200, w = WIDTH[next.size] * u, a = ART[next.art];
        const taken = [...document.querySelectorAll('.wall.free .slot')].map(s => ({ l: s.offsetLeft, t: s.offsetTop, w: s.offsetWidth, h: s.offsetHeight }));
        const at = freeMode() ? freeSpot(w, w / (next.ratio || a.w / a.h) + 120 * u, taken, W) : { l: Math.random() * (W - w), t: Math.max(26, ...S.cards.filter(k => !k.done).map(k => (k.y + 380) * u)) };
        fresh = id; if (view === ALBUM) view = BOARD;
        await attempt(store.put({ id, photo: null, ratio: null, saved: 0, steps: {}, notes: [], ...next, x: W > w ? Math.min(1, Math.max(0, at.l / (W - w))) : 0, y: at.t / u, z: topZ(), tilt: Math.round((Math.random() * 5 - 2.5) * 10) / 10, done: null, by: me, made: Date.now() }));
      }
      if (old && (photo || removed)) store.removePhoto(old).catch(() => {});
      dialog.close();
      if (c) say('Saved.'); else { const el = document.getElementById('c-' + id); if (el) el.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); else say('Posted. Your filter is hiding it.', 'Show it', clearFind); }
    } catch (x) { console.error(x); err.textContent = 'That did not save. Check your internet and try again.'; save.disabled = false; save.textContent = label; }
  } },
    h('.proof', {}, stage),
    h('.sheet', {},
      h('.head', {}, h('h2', {}, c ? 'Change this stamp' : 'Make a stamp'), closeX()),
      h('.field', {}, h('label', { for: 'f-title' }, 'What is the dream?'), title, !c && h('button.link', { type: 'button', onclick: () => { const i = nextIdea(); title.value = i.title; area.value = i.area; areaNew.hidden = true; form.querySelector(`[name=art][value=${i.art}]`).checked = true; form.querySelector(`[name=ink][value=${i.ink}]`).checked = true; artPicked = true; dialog.dirty = true; proof(); } }, 'Give me an idea')),
      h('fieldset.field', {}, h('legend', {}, 'Whose dream is it?'), radios('whose', { both: 'Both of us', [me]: 'Mine', [other()]: poss(nameOf(other())) }, whose0)),
      h('.field', {}, h('label', { for: 'f-why' }, 'Why do you want it? (optional)'), why),
      h('.field', {}, h('label', { for: 'f-area' }, 'Part of life'), area, areaNew),
      h('.two.when', {}, h('.field', {}, h('label', { for: 'f-year' }, 'Deliver by, year'), year), monthField, whenHint),
      h('.two', {}, h('.field', {}, h('label', { for: 'f-habit' }, 'A habit that gets you there (optional)'), habit), h('.field', {}, h('label', { for: 'f-often' }, 'How often'), often)),
      h('fieldset.field', {}, h('legend', {}, 'Picture'), arts, h('.photo-pick', {}, h('.btn.quiet', {}, icon('camera'), 'Use a photo', file), off)),
      h('fieldset.field', {}, h('legend', {}, 'Ink'), radios('ink', Object.fromEntries(Object.entries(INKS).map(([k, i]) => [k, i.name])), ink0, '.inks', () => '')),
      h('.field', {}, h('label', { for: 'f-words' }, 'A few words on the back (optional)'), words),
      h('details.extra', { open: !!(c?.cost || c?.link) }, h('summary', {}, 'Cost, link, size and picture effect'),
        h('.two', {}, h('.field', {}, h('label', { for: 'f-cost' }, 'What will it cost? (Rs)'), cost), h('.field', {}, h('label', { for: 'f-link' }, 'Link'), link)),
        h('fieldset.field', {}, h('legend', {}, 'Size on the computer board'), radios('size', SIZES, c?.size || 'M')), h('.field', {}, h('label.check', {}, reveal, 'The picture comes alive as steps are ticked'))),
      err, h('.row.stick', {}, save, h('button.btn.quiet', { type: 'button', onclick: () => dialog.close() }, 'Cancel'))));
  const extra = form.querySelector('.extra');
  proof(); show(c ? 'Change this stamp' : 'Make a stamp', 'wide', form); if (pre.focus) { const e = document.getElementById(pre.focus); e.scrollIntoView({ block: 'center' }); e.focus(); } else if (innerWidth > 700) title.focus(); else dialog.querySelector('.x').focus();
  if (c?.photo) { off.hidden = false; arts.hidden = true; store.photo(c.photo).then(p => { if (p && !photo && !removed) { photoSrc = p.data; proof(); } }).catch(() => {}); }
}

/* ---------- settings ---------- */
function settings() {
  const inName = i => h('input', { type: 'text', id: 's-' + i, maxlength: 24, value: nameOf(i), autocomplete: 'off' }), mine = inName(me), theirs = inName(other());
  const title = h('input', { type: 'text', id: 's-title', maxlength: 40, value: S.title, autocomplete: 'off' });
  const used = a => S.cards.some(c => c.area === a), own = h('ul.own', {});
  const list = () => own.replaceChildren(...S.areas.map(a => h('li', {}, h('span', {}, a), used(a) ? h('span.hint', {}, 'in use') : h('button.link', { type: 'button', 'aria-label': `Remove ${a}`, onclick: () => quiet(store.removeArea(a)) }, 'Remove'))));
  const still = h('input', { type: 'checkbox', id: 's-still', checked: !document.documentElement.classList.contains('still'), onchange: e => { document.documentElement.classList.toggle('still', !e.target.checked); local('still', e.target.checked ? '0' : '1'); } });
  const bin = h('ul.own', {}), binBox = h('.field', {}, h('b', {}, 'Bin'), bin);
  const drawBin = () => { binBox.hidden = !S.bin.length; bin.replaceChildren(...S.bin.slice().sort((a, b) => b.gone - a.gone).map(c => h('li', {}, h('span', {}, c.title), h('span.pair', {}, h('button.link', { type: 'button', 'aria-label': `Put back ${c.title}`, onclick: () => quiet(store.patch(c.id, { gone: null })) }, 'Put back'), h('button.link', { type: 'button', 'aria-label': `Delete ${c.title} for ever`, onclick: e => { if (e.target.textContent !== 'Sure?') { e.target.textContent = 'Sure?'; return; } quiet(store.remove(c.id)); store.removeLogs(c.id).catch(() => {}); for (const p of [c.photo, c.donePhoto]) if (p) store.removePhoto(p).catch(() => {}); } }, 'Delete'))))); }; drawBin();
  const file = h('input', { type: 'file', accept: '.json,application/json', 'aria-label': 'Restore a backup', onchange: () => restore(file.files[0]) });
  list();
  show('Settings', 'small', h('form.sheet', { onsubmit: e => {
    e.preventDefault(); dialog.close(); const t = title.value.trim();
    for (const [i, el] of [[me, mine], [other(), theirs]]) if (el.value.trim() && el.value.trim() !== nameOf(i)) quiet(store.saveName(i, el.value.trim()));
    if (t && t !== S.title) quiet(store.saveTitle(t));
  } }, h('.head', {}, h('h2', {}, 'Settings'), closeX()),
    h('.two', {}, h('.field', {}, h('label', { for: 's-' + me }, 'Your name'), mine), h('.field', {}, h('label', { for: 's-' + other() }, 'Your partner’s name'), theirs)),
    h('.field', {}, h('label', { for: 's-title' }, 'Name of the board'), title),
    S.areas.length ? h('.field', {}, h('b', {}, 'Your own parts of life'), own) : null,
    h('.field', {}, h('label.check', {}, still, 'Moving pictures')), binBox,
    h('.field', {}, h('b', {}, 'Backup'), h('p.hint', {}, 'One file with every dream and photo. Keep it somewhere safe.'),
      h('.row', { style: 'margin-top:8px' }, h('button.btn.quiet', { type: 'button', onclick: backup }, 'Download'), h('.photo-pick', { style: 'margin:0' }, h('.btn.quiet', {}, 'Restore', file)))),
    h('.row', {}, h('button.btn', { type: 'submit' }, 'Save'), !store.sample && h('button.link.push', { type: 'button', onclick: () => gate.signOut() }, 'Sign out'))));
  onChange = () => { list(); drawBin(); };
}
async function backup() {
  say('Packing your backup…');
  try {
    const photos = {}; for (const c of [...S.cards, ...S.bin]) for (const p of [c.photo, c.donePhoto]) if (p) photos[p] = await store.photo(p);
    const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ app: 'our-post', version: 1, title: S.title, areas: S.areas, cards: [...S.cards, ...S.bin], photos, logs })], { type: 'application/json' })), download: `our-board-${today()}.json` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); say('Backup downloaded.');
  } catch (e) { console.error(e); say('A photo did not load, so the backup stopped. Check your internet and try again.'); }
}
async function restore(f) {
  if (!f) return;
  try {
    const b = JSON.parse(await f.text()), ok = i => /^[\w-]{1,64}$/.test(i);
    if (b.app !== 'our-post' || !Array.isArray(b.cards)) throw new Error('wrong file');
    const have = new Set([...S.cards, ...S.bin].map(c => c.id)), add = b.cards.filter(c => ok(c.id) && !have.has(c.id) && c.title); // never writes over what is there
    say('Restoring…');
    for (const c of add) { for (const p of [c.photo, c.donePhoto]) if (p && ok(p) && /^data:image\//.test(b.photos?.[p]?.data)) await attempt(store.addPhoto(b.photos[p], p)); await attempt(store.put(c)); const l = b.logs?.[c.id]; if (l && !logs[c.id]) await attempt(store.putLogs(c.id, l)); }
    for (const a of b.areas || []) await attempt(store.addArea(String(a).slice(0, 28)));
    dialog.close(); say(add.length ? `${add.length} ${add.length === 1 ? 'dream' : 'dreams'} brought back.` : 'Everything in that file is already here.');
  } catch (e) { console.error(e); say('That file did not work. Choose a backup made by this board.'); }
}

/* ---------- start ---------- */
function start(user) {
  let ok = true, opening, claiming, greeted, seeding;
  const seenKey = 'seen-' + store.uid; try { seen = +localStorage.getItem(seenKey) || 0; } catch {}
  const fail = e => {
    if (!ok) return; ok = false; console.error(e); if (dialog.open) dialog.close();
    showGate(e.code === 'permission-denied' ? `${user.email} is not one of the two accounts for this board.` : e.code === 'full' ? 'Both places on this board are taken by other accounts. Use the account you started with.' : 'The board did not open. Check your internet and reload the page.', true);
  };
  store.listen(async s => {
    if (!ok) return;
    const seat = ['red', 'blue'].find(i => s.people[i]?.uid === store.uid);
    if (!seat) { claiming ||= store.claim((user.displayName || 'Me').split(' ')[0].slice(0, 24)).catch(fail); return; } // first visit
    s.bin = s.cards.filter(c => c.gone); s.cards = s.cards.filter(c => !c.gone);
    S = s; me = seat;
    if (!store.sample && !s.seeded && !seeding) { seeding = true; store.seed(starters()).catch(e => { console.warn('starters', e); seeding = false; }); }
    await (opening ||= breakSeal()); if (!ok) return; draw(); newDay();
    if (!greeted) {
      greeted = true; store.listenLive(onLive); store.listenLogs(onLogs); tick(); checkVersion(); const n = S.cards.filter(isNew).length;
      if (n) say(`${nameOf(other())} left something new on ${n} ${n === 1 ? 'stamp' : 'stamps'}.`);
      try { if (!store.sample) localStorage.setItem(seenKey, Date.now()); } catch {}
    }
  }, fail);
}
let w0 = innerWidth, rt;
addEventListener('resize', () => { if (innerWidth === w0 || !S) return; w0 = innerWidth; clearTimeout(rt); rt = setTimeout(draw, 120); });
addEventListener('load', () => setTimeout(fitWall, 400), true);
addEventListener('offline', () => S && say('You are offline. You can still look around and make changes.'));
addEventListener('online', () => S && say('Back online. Your changes are syncing.'));

if (!firebaseConfig.apiKey) { store = sampleStore(); showGate('', false, () => start({})); }
else {
  firebaseGate(firebaseConfig).then(g => { gate = g; g.onUser(u => { if (u) { store = g.store(u); start(u); } else showGate(); }); })
    .catch(e => { console.error(e); app.replaceChildren(h('p.loading', { role: 'alert' }, 'The board did not load. Check your internet and reload the page.')); });
}
