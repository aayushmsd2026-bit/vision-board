// The moving scenery at the top, the street at the bottom, and small bits of fun.
const S = (vb, body, extra = '') => { const t = document.createElement('template'); t.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" aria-hidden="true" ${extra}>${body}</svg>`; return t.content.firstChild; };
const el = (cls, tag = 'div', props = {}) => Object.assign(document.createElement(tag), { className: cls, ...props });
const cloud = 'M0 40q0-20 20-19Q26 0 48 4q14-14 32 0 22-6 26 14 24-2 22 22z';
const HEART = 'M0 6C-5-2-15 1-14 10c1 7 9 11 14 17 5-6 13-10 14-17C15 1 5-2 0 6z';
export const calmMode = () => document.documentElement.classList.contains('still') || matchMedia('(prefers-reduced-motion:reduce)').matches;

const bike = () => `<g class="wheel" style="transform-origin:26px 74px"><circle cx="26" cy="74" r="17" fill="none" stroke="#1e2560" stroke-width="4"/><path stroke="#1e2560" stroke-width="1.6" d="M26 57v34M9 74h34M14 62l24 24M38 62 14 86"/></g><g class="wheel" style="transform-origin:86px 74px"><circle cx="86" cy="74" r="17" fill="none" stroke="#1e2560" stroke-width="4"/><path stroke="#1e2560" stroke-width="1.6" d="M86 57v34M69 74h34M74 62l24 24M98 62 74 86"/></g>
  <path fill="none" stroke="#cf3420" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" d="M26 74 42 50h32L56 74H26M42 50l14 24M74 50l12 24M74 50l-3-10h10"/>
  <path fill="#fbb930" stroke="#1e2560" stroke-width="2" d="M4 38h26v18H4z"/><path fill="none" stroke="#1e2560" stroke-width="2" d="m4 38 13 10 13-10"/>
  <path fill="none" stroke="#1e2560" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M42 44 60 56l-4 16"/><path fill="#2a45a5" d="M34 46q-2-28 16-30 12 0 10 16l-6 14z"/><path fill="none" stroke="#2a45a5" stroke-width="6" stroke-linecap="round" d="M54 26 66 38h11"/>
  <circle cx="56" cy="10" r="9" fill="#e8b48e"/><path fill="#cf3420" d="M45 7Q47-4 58-2q8 2 9 8l6 2-1 3z"/>`;
const balloon = `<g stroke="#1e2560" stroke-width="2"><path fill="#fffdf8" d="M60 4c34 0 54 26 54 54 0 28-26 44-36 62H42C32 102 6 86 6 58 6 30 26 4 60 4z"/><path fill="#cf3420" stroke="none" d="M60 4c-14 0-24 26-24 54 0 28 8 46 12 62h24c4-16 12-34 12-62 0-28-10-54-24-54z"/><path fill="#fbb930" stroke="none" d="M60 4c-6 0-9 26-9 54s3 46 5 62h8c2-16 5-34 5-62S66 4 60 4z"/><path fill="none" d="M60 4c34 0 54 26 54 54 0 28-26 44-36 62H42C32 102 6 86 6 58 6 30 26 4 60 4zM44 120l4 20M76 120l-4 20"/><path fill="#b9784c" d="M44 140h32l-4 22H48z"/><path fill="none" d="M45 147h30M47 154h26"/></g><path fill="#fffdf8" transform="translate(60 44) scale(1.1)" d="${HEART}"/>`;
const postbox = `<path fill="#1e2560" d="M30 118h40v8H30z"/><path fill="#cf3420" stroke="#8d1506" stroke-width="2" d="M22 34Q22 8 50 8t28 26v86H22z"/><path fill="#a92413" d="M18 32h64v8H18z"/><path fill="#1e2560" d="M32 50h36v7H32z"/><path class="slip" fill="#fffdf8" stroke="#1e2560" stroke-width="1.6" d="M37 34h26v20H37zM37 34l13 10 13-10"/><path fill="#a92413" d="M32 57h36v5H32z"/><path fill="#fffdf8" d="M32 70h36v26H32z"/><path fill="#cf3420" transform="translate(50 73) scale(.72)" d="${HEART}"/>`;

export function makeScene({ onRandom, onLove, onNext }) {
  const root = el('scene', 'section'); root.setAttribute('aria-label', 'Mail route');
  const flags = Array.from({ length: 13 }, (_, i) => { const t = (i + .5) / 13, x = 1050 + 420 * t, y = 60 + 150 * t * (1 - t) * 1.5 + 30 * t; return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><path class="fl" style="animation-delay:-${(i % 5) * .35}s" fill="${['#2a45a5', '#fffdf8', '#cf3420', '#0c7355', '#fbb930'][i % 5]}" d="M-11 0h22v22l-5-4-6 5-5-4-6 4z"/></g>`; }).join('');
  const tree = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="#1e2560" d="M-3-14h6v16h-6z"/><path fill="${c}" d="M0-78-22-42h10l-18 28h60L12-42h10z"/></g>`;
  const home = (x, y, s, c, r) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${c}" d="M-26-40h52V0h-52z"/><path fill="${r}" d="M0-68-38-38h76z"/><path class="win" d="M-17-30h12v13h-12zM5-30h12v13H5z"/><path fill="#1e2560" d="M-6-13H6V0H-6z"/></g>`;
  root.append(S('0 0 1600 270', `<rect class="sky1" width="1600" height="270"/><path class="sky2" d="M0 90q400-40 800 0t800-10v190H0z"/><path class="sky3" d="M0 150q400-30 800 0t800-10v130H0z"/>
    <g class="stars" fill="#fffdf8">${Array.from({ length: 34 }, (_, i) => `<circle style="animation-delay:-${(i * .37) % 3}s" cx="${(i * 137) % 1600}" cy="${8 + (i * 53) % 120}" r="${1.5 + i % 3 * .7}"/>`).join('')}</g>
    <g class="lumin"><circle class="sun" r="34"/><circle class="moonbite" cx="14" cy="-10" r="29"/></g>
    <g class="cloud c1"><path transform="translate(0 26) scale(1.15)" d="${cloud}"/></g><g class="cloud c2"><path transform="translate(0 76) scale(.8)" d="${cloud}"/></g><g class="cloud c3"><path transform="translate(0 12) scale(.62)" d="${cloud}"/></g>
    <path fill="#fffaf1" d="M0 214 120 118l70 58L330 60l110 112 80-62 120 96 110-84 90 72 130-128 120 118 90-70 130 100 100-74 190 120v60H0z"/>
    <path class="shade" d="m330 60 110 112 30 40H350l22-46-34-40zM120 118l70 58 18 36h-70l8-40zM520 110l120 96H540l6-44zM970 66l120 118 20 30H990l22-52-30-34zM1180 114l130 100h-106l8-46zM750 122l90 72 10 18h-84l6-42z"/>
    <path fill="none" stroke="#1e2560" stroke-width="2.5" d="M1040 200V56M1040 60Q1260 190 1480 90V210"/>${flags}
    <path class="hill1" d="M0 214q220-60 460-16t480-12 660 6v80H0z"/>${home(250, 212, .8, '#e8734a', '#1e2560')}${home(332, 208, .66, '#fbb930', '#8d1506')}${home(980, 206, .74, '#f79ab5', '#1e2560')}${home(1300, 208, .82, '#fbb930', '#1e2560')}${tree(170, 216, .62, '#0a5a43')}${tree(400, 206, .5, '#0a5a43')}${tree(1065, 208, .58, '#0a5a43')}${tree(1390, 212, .68, '#0a5a43')}${tree(1430, 214, .5, '#0a5a43')}
    <path class="hill2" d="M0 232q300-34 700-8t900-10v56H0z"/><path fill="#1e2560" d="M0 246h1600v24H0z"/><path stroke="#fffdf8" stroke-width="2.5" stroke-dasharray="26 18" d="M0 259h1600"/>`, 'class="land" preserveAspectRatio="xMidYMax slice"'));
  const hello = el('hello', 'span'); hello.hidden = true;
  const post = el('postman', 'button', { type: 'button', ariaLabel: 'Ring the postman’s bell' }); post.append(S('0 0 106 94', bike()), hello);
  const LINES = ['Tring tring!', 'Mail for you two!', 'Any dreams today?', 'Dog behind me, sorry!', 'Fragile. Full of love.', 'Next stop, someday!'];
  let n = 0; post.onclick = () => { bell(); hello.textContent = LINES[n++ % LINES.length]; hello.hidden = false; clearTimeout(post.t); post.t = setTimeout(() => hello.hidden = true, 1900); if (!calmMode()) post.firstChild.animate([{ translate: '0 0' }, { translate: '0 -26px', rotate: '-9deg' }, { translate: '0 0' }], { duration: 520, easing: 'cubic-bezier(.3,0,.3,1)' }); };
  const air = el('balloon', 'button', { type: 'button', title: 'Pick a dream for us' }); air.append(S('0 0 120 166', balloon), el('tag', 'span', { textContent: 'Surprise us' })); air.onclick = onRandom;
  const box = el('postbox', 'button', { type: 'button', title: 'Send a love note' }); box.append(S('0 0 100 128', postbox), el('tag', 'span', { textContent: 'Send love' })); box.onclick = onLove;
  const sign = el('sign', 'button', { type: 'button' }), sTop = el('', 'span'), sTitle = el('', 'strong'), sWhen = el('', 'span'); sign.append(sTop, sTitle, sWhen); sign.onclick = onNext;
  root.append(air, sign, box, post);
  return { root, update({ next, title, when }) { sign.hidden = !next; sTop.textContent = 'Next stop'; sTitle.textContent = title || ''; sWhen.textContent = when || ''; }, clock() {
    const d = new Date(), t = d.getHours() + d.getMinutes() / 60, night = t < 5.5 || t >= 18.8;
    root.dataset.time = night ? 'night' : t < 8 ? 'dawn' : t < 16.5 ? 'day' : 'dusk';
    const p = night ? ((t < 6 ? t + 24 : t) - 18.8) / 10.7 : (t - 5.5) / 13.3; // where the sun or moon is on its way across
    root.style.setProperty('--sx', (180 + 1240 * p).toFixed(0) + 'px'); root.style.setProperty('--sy', (118 - 78 * Math.sin(Math.PI * p)).toFixed(0) + 'px');
  } };
}
let audio; function bell() { try { audio ||= new AudioContext(); const t = audio.currentTime; for (const [f, at] of [[1568, 0], [2093, .13]]) { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.09, t + at + .01); g.gain.exponentialRampToValueAtTime(.0001, t + at + .5); o.connect(g).connect(audio.destination); o.start(t + at); o.stop(t + at + .55); } } catch {} }

// Each delivered dream lights one window.
export function makeStreet(done, openCard) {
  const cols = ['#e8734a', '#0c7355', '#f79ab5', '#86cbea', '#fffaf1', '#d63a4f'], roofs = ['#8d1506', '#2a45a5', '#0c7355', '#653a96'], wins = []; let out = '', x = 10, i = 0;
  while (x < 1600) {
    const w = [128, 96, 150, 112, 138][i % 5], fl = [3, 2, 3, 4, 2][(i * 3) % 5], top = 210 - fl * 44, c = cols[(i * 5 + 1) % 6], per = Math.floor((w - 16) / 34);
    out += `<path fill="${c}" d="M${x} ${top}h${w}V210H${x}z"/>` + (i % 3 === 1 ? `<path fill="${roofs[i % 4]}" d="M${x - 8} ${top}h${w + 16}l-18-24H${x + 10}z"/>` : i % 3 ? `<path fill="${roofs[i % 4]}" d="M${x - 5} ${top - 9}h${w + 10}v10H${x - 5}z"/><path fill="#1e2560" d="M${x + w - 36} ${top - 30}h16v21h-16z"/>` : `<path fill="${roofs[i % 4]}" d="M${x + w / 2} ${top - 38} ${x - 9} ${top + 2}h${w + 18}z"/>`);
    const pad = (w - per * 34 + 14) / 2; for (let f = 0; f < fl; f++) for (let k = 0; k < per; k++) { if (f === fl - 1 && k === Math.floor(per / 2)) out += `<path fill="#1e2560" d="M${x + pad + k * 34 - 1} ${top + 14 + f * 44}h22v30h-22z"/>`; else wins.push([x + pad + k * 34, top + 12 + f * 44]); }
    x += w + 6; i++;
  }
  wins.sort((a, b) => Math.abs(a[0] - 800) - Math.abs(b[0] - 800));
  const s = S('0 0 1600 230', `<g class="lamps" fill="#fffdf8">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 211) % 1600}" cy="${6 + (i * 37) % 60}" r="1.8"/>`).join('')}</g>${out}${wins.map(([a, b], i) => `<g class="w${i < done.length ? ' lit' : ''}" data-i="${i}"><path d="M${a} ${b}h20v23h-20z"/><path fill="none" stroke="#1e2560" stroke-width="2" d="M${a} ${b}h20v23h-20zM${a + 10} ${b}v23"/></g>`).join('')}<path fill="#12163b" d="M0 208h1600v24H0z"/><g class="roofcat" transform="translate(806 0)"></g>`, 'preserveAspectRatio="xMidYMax slice"');
  s.addEventListener('click', e => { const g = e.target.closest('.lit'); if (g) openCard(done[+g.dataset.i]); });
  const f = el('street', 'footer'), p = el('', 'p', { textContent: done.length ? `${done.length} ${done.length === 1 ? 'window is' : 'windows are'} lit. Every dream you deliver lights one more.` : 'Every dream you deliver lights a window on your street.' }); f.append(p, s); return f;
}

const host = () => document.querySelector('dialog[open]') || document.body;
export function burst(x, y, n = 16) {
  if (calmMode()) return;
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + Math.random() * .5, r = 60 + Math.random() * 90, c = ['#cf3420', '#2a45a5', '#fbb930', '#fffdf8'][i % 4], k = S('-16 -2 32 32', i % 3 ? `<path fill="${c}" stroke="#1e2560" stroke-width="1.5" d="${HEART}"/>` : `<path fill="${c}" stroke="#1e2560" stroke-width="1.5" d="M-11 4h22v18h-22zM-11 4 0 14 11 4"/>`, 'class="bit"');
    k.style.left = x + 'px'; k.style.top = y + 'px'; host().append(k);
    k.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r}px),calc(-50% + ${Math.sin(a) * r - 40}px)) rotate(${a * 60}deg)`, opacity: 1, offset: .55 }, { transform: `translate(calc(-50% + ${Math.cos(a) * r * 1.25}px),calc(-50% + ${Math.sin(a) * r + 90}px)) rotate(${a * 130}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => k.remove();
  }
}
export function flyPlane(text, ink = 'red') {
  const p = el('airmail ' + ink), b = el('', 'span', { textContent: text });
  p.append(b, S('0 0 90 60', '<path fill="#fffdf8" stroke="#1e2560" stroke-width="2" stroke-linejoin="round" d="M4 26 86 4 50 56 38 36z"/><path fill="#d9d3e6" stroke="#1e2560" stroke-width="2" stroke-linejoin="round" d="M86 4 38 36l-4 18 10-10"/>'));
  host().append(p);
  if (calmMode()) { p.classList.add('rest'); setTimeout(() => p.remove(), 5000); return; }
  const w = innerWidth, me = p.offsetWidth, hgt = innerHeight;
  p.animate([{ transform: `translate(${-me}px,${hgt * .62}px) rotate(-6deg)` }, { transform: `translate(${(w - me) * .3}px,${hgt * .34}px) rotate(-9deg)`, offset: .28 }, { transform: `translate(${(w - me) * .52}px,${hgt * .38}px) rotate(3deg)`, offset: .68 }, { transform: `translate(${w + 40}px,${hgt * .06}px) rotate(-16deg)` }], { duration: 6200, easing: 'cubic-bezier(.45,.05,.5,.95)' }).onfinish = () => { p.remove(); };
}
