// The stamp pictures. Each one is drawn for the board and printed in one of six ink sets.
// B = background, A = main, C = second, D = dark, P = paper, T = text on the background
export const INKS = {
  red:    { name: 'Red',    B: '#d63a24', A: '#fbb930', C: '#f9a9bf', D: '#2a1a4f', P: '#fff7ec', T: '#fff' },
  blue:   { name: 'Blue',   B: '#2a45a5', A: '#f2583b', C: '#fbbd3c', D: '#131b4a', P: '#fff7ec', T: '#fff' },
  green:  { name: 'Green',  B: '#0c7355', A: '#fbb930', C: '#f79ab5', D: '#07303a', P: '#fff7ec', T: '#fff' },
  gold:   { name: 'Yellow', B: '#fab92f', A: '#d63a4f', C: '#2479b0', D: '#232a63', P: '#fff9ee', T: '#232a63' },
  violet: { name: 'Purple', B: '#653a96', A: '#f79ab5', C: '#fbbd3c', D: '#26124c', P: '#fff7ec', T: '#fff' },
  sky:    { name: 'Sky',    B: '#86cbea', A: '#de4128', C: '#fbbd3c', D: '#1b2a68', P: '#fffaf1', T: '#1b2a68' }
};
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const rays = (cx, cy, n, r, fill, o = 1) => `<g fill="${fill}" opacity="${o}">` + range(n, i => {
  const a = i / n * 2 * Math.PI, b = a + Math.PI / n, p = t => `${(cx + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t)).toFixed(1)}`;
  return `<path d="M${cx} ${cy}L${p(a)}L${p(b)}z"/>`; }) + '</g>';
const rules = (w, y0, y1, step, c, o = .3, sw = 1.3) => `<g stroke="${c}" stroke-width="${sw}" opacity="${o}">` + range(Math.floor((y1 - y0) / step), i => `<path d="M0 ${y0 + i * step}H${w}"/>`) + '</g>';
const star = (x, y, r, c) => `<path class="tw" fill="${c}" d="M${x} ${y - r}q${r * .15} ${r * .85} ${r} ${r}q${-r * .85} ${r * .15} ${-r} ${r}q${-r * .15} ${-r * .85} ${-r} ${-r}q${r * .85} ${-r * .15} ${r} ${-r}z"/>`;
const leaf = (x, y, rot, l, c, v) => `<g transform="translate(${x} ${y})rotate(${rot})"><path fill="${c}" d="M0 0C${l * .25} ${-l * .42} ${l * .75} ${-l * .38} ${l} 0C${l * .75} ${l * .38} ${l * .25} ${l * .42} 0 0z"/><path stroke="${v}" stroke-width="1.4" d="M${l * .1} 0H${l * .85}"/></g>`;
const bloom = (x, y, r, a, b) => range(12, i => `<circle cx="${(x + r * .72 * Math.cos(i * .5236)).toFixed(1)}" cy="${(y + r * .72 * Math.sin(i * .5236)).toFixed(1)}" r="${(r * .3).toFixed(1)}" fill="${a}"/>`)
  + `<circle cx="${x}" cy="${y}" r="${r * .72}" fill="${a}"/>` + range(8, i => `<circle cx="${(x + r * .4 * Math.cos(i * .785)).toFixed(1)}" cy="${(y + r * .4 * Math.sin(i * .785)).toFixed(1)}" r="${(r * .23).toFixed(1)}" fill="none" stroke="${b}" stroke-width="1.6"/>`) + `<circle cx="${x}" cy="${y}" r="${r * .2}" fill="${b}"/>`;

export const ART = {
  himal: { name: 'Mountains', w: 300, h: 210, d: s => {
    const cols = [s.C, s.P, s.A, s.D];
    return rules(300, 10, 150, 7, s.P, .28) + `<circle cx="226" cy="76" r="33" fill="${s.A}"/>
    <path fill="${s.P}" d="M0 156 52 92l34 34L152 38l46 62 32-24 70 74v60H0z"/>
    <path fill="${s.C}" d="m152 38 46 62 22 56h-54l10-30-20-20zM52 92l34 34 12 30H58l6-28zM230 76l70 74v6h-46l-6-36z"/>
    <g stroke="${s.D}" stroke-width="1.4" opacity=".75"><path d="m160 62 26 32M162 78l36 42M172 104l34 40M180 128l22 26M60 110l24 26M64 126l24 26M240 98l32 32M248 116l34 36"/></g>
    <path fill="${s.A}" d="M0 160q74-30 152-8t148-10v68H0z"/><g stroke="${s.B}" stroke-width="2" opacity=".55">${range(15, i => `<path d="M${8 + i * 20} ${168 + (i % 3) * 5}v9"/>`)}</g>
    <path fill="${s.D}" d="M0 190q88-26 170-8t130-10v38H0z"/>
    <path fill="none" stroke="${s.D}" stroke-width="1.8" d="M-4 10Q150 68 304 4"/>` + range(11, i => { const t = (i + .7) / 11.6, x = -4 + 308 * t, y = 10 * (1 - t) ** 2 + 136 * t * (1 - t) + 4 * t * t; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})rotate(${(20 - 40 * t).toFixed(0)})"><path class="flag" style="animation-delay:-${(i % 4) * .3}s" fill="${cols[i % 4]}" d="M-9 0H9V17l-4-3-4 4-5-3-5 3z"/></g>`; }); } },
  boat: { name: 'Boat at night', w: 230, h: 270, d: s => `${rules(230, 8, 140, 6, s.P, .2)}<circle cx="115" cy="88" r="48" fill="${s.C}"/><g fill="${s.B}" opacity=".3"><circle cx="100" cy="76" r="9"/><circle cx="130" cy="100" r="6"/><circle cx="126" cy="66" r="4"/></g>
    ${star(34, 40, 9, s.P)}${star(196, 34, 11, s.P)}${star(200, 108, 6, s.P)}${star(26, 106, 6, s.P)}
    <path fill="${s.D}" d="M0 148q40-22 80-8t70-6 80 6v130H0z"/>
    <g fill="${s.C}">${[[62, 176], [44, 188], [66, 200], [30, 238], [50, 250]].map(([w, y]) => `<rect x="${115 - w}" y="${y}" width="${2 * w}" height="4.6" rx="2.3"/>`).join('')}</g>
    <g stroke="${s.P}" stroke-width="2" stroke-linecap="round" opacity=".55"><path d="M12 172h22M192 180h26M14 216h30M178 232h36M24 258h20M176 258h30"/></g>
    <g class="bob"><path fill="${s.A}" d="M48 204h134q-12 32-42 32H90q-30 0-42-32z"/><path stroke="${s.P}" stroke-width="3" d="M53 213h124"/>
    <path fill="${s.P}" d="M76 204q0-28 16-28t16 28z"/><circle cx="92" cy="166" r="11" fill="${s.P}"/><path fill="${s.D}" d="M81 164q1-13 12-12 10 0 10 10-10 0-14-5-2 5-8 7z"/>
    <path fill="${s.C}" d="M116 204q-2-30 16-30t18 30z"/><circle cx="130" cy="164" r="11" fill="${s.P}"/><path fill="${s.A}" d="M120 160q4-10 13-7 12 3 9 24-5-2-6-14-8 2-16-3z"/>
    <path stroke="${s.P}" stroke-width="4" stroke-linecap="round" d="m82 190-52 38"/><path fill="${s.P}" d="m36 220-20 10q-2 10 10 6l16-9z"/></g>` },
  plane: { name: 'Plane', w: 300, h: 200, d: s => `<g fill="none" stroke-width="13"><path stroke="${s.D}" d="M-20 212C70 206 118 172 196 92"/><path stroke="${s.A}" d="M-24 186C60 180 104 150 186 82"/><path stroke="${s.C}" d="M-20 160C50 154 92 128 176 72"/><path stroke="${s.P}" d="M-20 134C40 128 80 106 166 62"/></g>
    <g fill="${s.P}"><path d="M196 172q2-18 20-16 8-18 28-10 16-10 26 6 22-2 20 20z"/><path d="M20 58q0-12 13-11 6-14 21-7 12-6 18 5 14 0 13 13z"/></g><g stroke="${s.B}" stroke-width="2" opacity=".5"><path d="M212 165h40M34 52h28"/></g>
    <g class="fly"><g transform="translate(212 58)rotate(-32)"><path fill="${s.C}" d="M8-6-30-62h16L36-6zM8 6-30 62h16L36 6z"/><path fill="${s.D}" d="M-48-4-70-26h12l26 22zM-48 4l-22 22h12L-32 4z"/><path fill="${s.P}" d="M-62-6Q-20-13 40-12 66-10 74 0 66 10 40 12-20 13-62 6z"/><path fill="${s.D}" d="M52-9q12 2 16 7H54z"/><g fill="${s.B}">${range(7, i => `<circle cx="${-34 + i * 11}" cy="0" r="2.6"/>`)}</g></g></g>` },
  house: { name: 'Home', w: 230, h: 280, d: s => `${rays(115, 120, 24, 230, s.P, .16)}<circle class="beat" cx="186" cy="48" r="22" fill="${s.C}"/>
    <path fill="${s.A}" d="M52 108h126v144H52z"/><g stroke="${s.D}" stroke-width="1.1" opacity=".35">${range(17, i => `<path d="M52 ${116 + i * 8}H178"/>${range(7, j => `<path d="M${60 + j * 18 + (i % 2) * 9} ${108 + i * 8}v8"/>`)}`)}</g>
    <path fill="${s.D}" d="M115 40 26 112l8 6h162l8-6z"/><path stroke="${s.C}" stroke-width="2.4" d="M36 112h158M115 52 58 100M115 52l57 48"/><path stroke="${s.C}" stroke-width="4" stroke-linecap="round" d="M115 40V22"/><path fill="${s.C}" d="M106 40q0-11 9-11t9 11z"/><circle cx="115" cy="23" r="4" fill="${s.C}"/>
    <path fill="${s.D}" d="M36 174 52 160h126l16 14-6 5H42z"/><g stroke="${s.C}" stroke-width="2">${range(12, i => `<path d="M${50 + i * 12} 162l-4 12"/>`)}</g>
    <path fill="${s.D}" d="M78 122h74v36H78z"/><path fill="${s.C}" d="M84 127h28v26H84zM118 127h28v26h-28z"/><g stroke="${s.D}" stroke-width="1.6">${range(5, i => `<path d="M84 ${132 + i * 5}h62M${88 + i * 5.5} 127v26M${122 + i * 5.5} 127v26"/>`)}</g>
    <path fill="${s.P}" d="M96 196h38v56H96z"/><path fill="${s.D}" d="M100 200h14v52h-14zM117 200h14v52h-14z"/><circle cx="112" cy="227" r="1.8" fill="${s.C}"/><circle cx="119" cy="227" r="1.8" fill="${s.C}"/>
    <path fill="${s.P}" d="M60 194h26v28H60zM144 194h26v28h-26z"/><g stroke="${s.D}" stroke-width="2"><path d="M73 194v28M60 208h26M157 194v28M144 208h26"/></g>
    <path fill="none" stroke="${s.C}" stroke-width="5" stroke-dasharray="1 6" stroke-linecap="round" d="M90 192q25 14 50 0"/>
    <path fill="${s.D}" d="M0 250h230v30H0z"/><path fill="${s.P}" d="M22 236h22l-4 20H26zM186 236h22l-4 20h-14z"/>${bloom(33, 224, 13, s.C, s.D)}${bloom(197, 224, 13, s.C, s.D)}` },
  birds: { name: 'Two birds', w: 300, h: 210, d: s => {
    const b = (a, w) => `<path fill="${a}" d="M58 58C62 32 88 22 106 34c8 5 11 12 11 18l15 5-15 6c-1 32-24 50-50 50-18 0-32 6-53 26 0-32 10-68 44-81z"/><path fill="${w}" d="M44 82c18-14 42-12 50 4-8 18-30 24-60 34 0-14 2-28 10-38z"/><g fill="none" stroke="${s.D}" stroke-width="1.8" stroke-linecap="round"><path d="M50 88c14-6 26-6 34 0M46 98c14-6 24-6 32-1M42 108c10-5 18-5 24-2"/></g><circle cx="100" cy="50" r="5.4" fill="${s.P}"/><circle cx="101" cy="50" r="2.9" fill="${s.D}"/><path stroke="${s.D}" stroke-width="3" stroke-linecap="round" d="M72 112v18M84 110v18"/>`;
    return rays(150, 60, 30, 260, s.P, .12) + `<path class="beat" fill="${s.C}" d="M150 24c-9-13-28-8-25 8 2 11 14 18 25 28 11-10 23-17 25-28 3-16-16-21-25-8z"/>
    <path fill="none" stroke="${s.D}" stroke-width="8" stroke-linecap="round" d="M-6 178q80-28 156-20t156 12"/>
    ${leaf(30, 170, 60, 34, s.C, s.D)}${leaf(134, 158, 74, 32, s.P, s.D)}${leaf(166, 160, 100, 34, s.C, s.D)}${leaf(270, 166, 120, 34, s.P, s.D)}${leaf(16, 170, -120, 30, s.P, s.D)}${leaf(286, 168, -62, 30, s.C, s.D)}
    <g class="hop"><g transform="translate(2 34)">${b(s.A, s.C)}</g></g><g class="hop late"><g transform="translate(298 34)scale(-1 1)">${b(s.P, s.A)}</g></g>`; } },
  tea: { name: 'Two teas', w: 230, h: 270, d: s => {
    const cup = (x, t) => `<path fill="${s.P}" d="M${x} 134h74l-9 92h-56z" /><path fill="${t}" d="M${x + 5} 152h64l-7 68H${x + 12}z"/><ellipse cx="${x + 37}" cy="152" rx="32" ry="7" fill="${s.C}"/><g stroke="${s.P}" stroke-width="3" opacity=".7"><path d="M${x + 18} 166l4 52M${x + 31} 168l2 50M${x + 44} 168l-2 50M${x + 57} 166l-4 52"/></g><ellipse cx="${x + 37}" cy="134" rx="37" ry="7" fill="none" stroke="${s.D}" stroke-width="2.4"/>`;
    return `<circle cx="115" cy="92" r="74" fill="${s.D}" opacity=".28"/><g class="steam" fill="none" stroke-width="7" stroke-linecap="round"><path stroke="${s.P}" d="M68 118c-26-28 26-38 46-54s16-40-6-46"/><path stroke="${s.C}" d="M162 118c26-28-26-38-46-54s-16-40 6-46"/></g>
    <path fill="${s.D}" d="M0 206h230v64H0z"/><g fill="${s.A}">${range(12, i => range(3, j => (i + j) % 2 ? '' : `<path d="M${i * 20 - 5} ${210 + j * 20}h20v20h-20z"/>`))}</g>
    ${cup(32, s.A)}${cup(124, s.A)}`; } },
  bank: { name: 'Savings pot', w: 240, h: 250, d: s => `<g fill="${s.P}" opacity=".22">${range(9, i => range(9, j => `<circle cx="${i * 30 + (j % 2) * 15}" cy="${j * 26 + 8}" r="3.400"/>`))}</g>
    <ellipse cx="120" cy="230" rx="84" ry="12" fill="${s.D}"/><path fill="${s.A}" d="M120 86c60 0 88 40 86 82-2 38-34 62-86 62s-84-24-86-62c-2-42 26-82 86-82z"/><path fill="${s.D}" d="M174 104c40 30 40 92 0 116 18-34 20-80 0-116z" opacity=".35"/>
    <path fill="${s.D}" d="M94 100h52v7H94z"/><path fill="none" stroke="${s.P}" stroke-width="3" d="M42 136q78 26 156 0M35 162q85 28 170 0"/><g fill="${s.P}">${range(9, i => `<path d="m${50 + i * 17.5} ${(147 + 12 * Math.sin((i + .3) / 8.6 * Math.PI)).toFixed(0)} 6 7-6 7-6-7z"/>`)}</g>
    <g fill="${s.C}">${range(8, i => `<circle cx="${54 + i * 19}" cy="${(186 + 12 * Math.sin(i / 7 * Math.PI)).toFixed(0)}" r="5"/>`)}</g>
    <g stroke="${s.D}" stroke-width="2.4"><g class="coin"><circle cx="120" cy="66" r="23" fill="${s.C}"/><circle cx="120" cy="66" r="16" fill="none"/></g><circle cx="60" cy="42" r="15" fill="${s.C}"/><circle cx="60" cy="42" r="9" fill="none"/><circle cx="184" cy="34" r="17" fill="${s.C}"/><circle cx="184" cy="34" r="11" fill="none"/></g><g class="coin">${star(120, 66, 11, s.D)}</g>${star(60, 42, 6, s.D)}${star(184, 34, 8, s.D)}` },
  book: { name: 'Book', w: 300, h: 210, d: s => `<circle cx="150" cy="84" r="72" fill="${s.C}"/>
    <g class="sway" style="transform-origin:150px 170px"><path fill="none" stroke="${s.D}" stroke-width="5" d="M150 170V56"/>${leaf(150, 126, -30, 48, s.B, s.P)}${leaf(150, 118, -150, 48, s.B, s.P)}${leaf(150, 92, -38, 36, s.B, s.P)}${leaf(150, 88, -142, 36, s.B, s.P)}${bloom(150, 46, 24, s.A, s.D)}</g>
    <path fill="${s.D}" d="M14 146q72-14 136 16 64-30 136-16v52q-72-12-136 6-64-18-136-6z"/><path fill="${s.P}" d="M24 136q66-14 126 22v38q-60-24-126-12zM276 136q-66-14-126 22v38q60-24 126-12z"/><path stroke="${s.D}" stroke-width="2" d="M150 158v38"/>
    <g fill="none" stroke="${s.D}" stroke-width="1.8" opacity=".6"><path d="M38 146q50-6 98 18M38 156q50-6 98 18M38 166q50-6 70 6M262 146q-50-6-98 18M262 156q-50-6-98 18M262 166q-50-6-98 18"/></g>` },
  tandem: { name: 'Bicycle for two', w: 330, h: 200, d: s => {
    const wh = x => `<circle cx="${x}" cy="136" r="39" fill="none" stroke="${s.P}" stroke-width="6"/><circle cx="${x}" cy="136" r="33" fill="none" stroke="${s.D}" stroke-width="1.6"/><g class="spin" style="transform-origin:${x}px 136px" stroke="${s.P}" stroke-width="1.4">${range(8, i => `<path d="M${x} 136L${(x + 36 * Math.cos(i * .785 + .2)).toFixed(1)} ${(136 + 36 * Math.sin(i * .785 + .2)).toFixed(1)}"/>`)}</g><circle cx="${x}" cy="136" r="5" fill="${s.D}"/>`;
    return `<circle cx="164" cy="100" r="80" fill="${s.C}"/><path fill="${s.B}" d="M0 150h330v50H0z"/>${rules(330, 154, 176, 6, s.P, .25)}<path fill="${s.D}" d="M0 175h330v25H0z"/><path class="road" stroke="${s.P}" stroke-width="3" stroke-dasharray="22 14" d="M-30 187h420"/>${wh(64)}${wh(266)}
    <g fill="none" stroke="${s.A}" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round"><path d="M64 136 98 84h134l-60 52-24-52-22 52H64M98 84l28 52h46M232 84l34 52M226 66l6 18"/></g>
    <g stroke="${s.D}" stroke-width="6" stroke-linecap="round" fill="none"><path d="M98 84l-4-16M82 66h24M148 84l-4-16M132 66h24M166 84q-4-22 12-24M226 66q-2-10 14-10h8"/></g><circle cx="126" cy="136" r="9" fill="${s.D}"/><circle cx="172" cy="136" r="9" fill="${s.D}"/>
    <path fill="${s.P}" d="M246 66h36l-6 26h-24z"/><g stroke="${s.D}" stroke-width="1.6"><path d="M248 74h32M250 83h28M256 66l3 26M264 66v26M272 66l-3 26"/></g>${bloom(254, 54, 11, s.A, s.D)}${bloom(274, 54, 11, s.P, s.D)}${bloom(264, 44, 11, s.C, s.D)}`; } },
  marigold: { name: 'Marigolds', w: 220, h: 270, d: s => `<g fill="${s.D}" opacity=".16">${range(6, i => `<path d="M${i * 40} 0h20v270h-20z"/>`)}</g><g class="sway" style="transform-origin:110px 190px"><g fill="none" stroke="${s.D}" stroke-width="5"><path d="M110 190Q104 130 110 74M106 190Q80 150 58 126M114 190Q146 150 164 118"/></g>
    ${leaf(107, 150, -40, 40, s.P, s.D)}${leaf(106, 130, -145, 36, s.P, s.D)}${leaf(84, 158, 170, 34, s.P, s.D)}${leaf(140, 154, 6, 36, s.P, s.D)}${bloom(110, 60, 38, s.A, s.D)}${bloom(54, 116, 28, s.C, s.D)}${bloom(168, 108, 30, s.C, s.D)}</g>
    <path fill="${s.D}" d="M0 236h220v34H0z"/><path fill="${s.P}" d="M66 186h88l-12 66H78z"/><path fill="${s.A}" d="M60 178h100v18H60z"/><path fill="none" stroke="${s.D}" stroke-width="3" d="m74 222 9-9 9 9 9-9 9 9 9-9 9 9 9-9 8 9"/>` },
  fish: { name: 'Swimming', w: 250, h: 250, d: s => {
    const f = (a, b) => `<path fill="${a}" d="M52 118C54 62 112 34 168 56c18 8 28 20 32 32-22-2-34 4-44 14-22 22-56 34-104 16z"/><path fill="${a}" d="M66 106C40 112 24 134 26 162c14-8 22-10 34-8-2-14 6-26 20-34z"/><path fill="${b}" d="M112 50q10-24 38-22-6 14-8 24z"/><g fill="none" stroke="${b}" stroke-width="3" stroke-linecap="round"><path d="M84 78q10 12 4 30M102 66q12 16 6 40M122 58q12 18 6 40"/></g><circle cx="170" cy="74" r="7" fill="${s.P}"/><circle cx="171" cy="74" r="3.6" fill="${s.D}"/>`;
    return `<g fill="none" stroke="${s.P}" stroke-width="1.7" opacity=".38">${range(8, j => range(7, i => [20, 13, 6].map(r => `<path d="M${i * 44 + (j % 2) * 22 - r - 10} ${j * 34 + 24}a${r} ${r} 0 0 1 ${2 * r} 0"/>`).join('')))}</g><g class="rock" style="transform-origin:125px 125px"><g transform="translate(0 -14)">${f(s.A, s.C)}</g><g transform="rotate(180 125 132)">${f(s.P, s.A)}</g></g>`; } },
  shop: { name: 'Little shop', w: 300, h: 220, d: s => `<path fill="${s.P}" d="M34 44h232v156H34z"/>${rules(0, 0, 0, 1, s.P)}<path fill="${s.D}" d="M24 26h252v24H24z"/><g fill="${s.C}">${range(9, i => `<circle cx="${46 + i * 26}" cy="38" r="4"/>`)}</g>
    <path fill="${s.D}" d="M50 104h112v66H50zM184 100h62v100h-62z"/><path fill="${s.C}" d="M56 110h100v54H56zM192 108h46v52h-46z"/>
    <g fill="${s.A}"><path d="M66 164v-34h9v34zM87 164v-40h8v40zM112 150h26v14h-26z"/></g><g fill="${s.D}"><path d="M76 164v-30h10v30zM96 164v-32h7v32zM116 137h18v12h-18z"/></g><path fill="none" stroke="${s.D}" stroke-width="3" d="M134 140q8 0 8 4t-8 4"/><path stroke="${s.P}" stroke-width="3" opacity=".8" d="m202 128 18-18M204 142l28-28"/><circle cx="198" cy="172" r="3.4" fill="${s.C}"/>
    <g>${range(8, i => `<path fill="${i % 2 ? s.P : s.A}" d="M${22 + i * 32} 50h32v32a16 13 0 0 1-32 0z" stroke="${s.D}" stroke-width="1.8"/>`)}</g>
    <path fill="${s.D}" d="M0 198h300v22H0z"/><g stroke="${s.D}" stroke-width="4" stroke-linecap="round"><path d="M62 184h28M66 184l-4 16M86 184l4 16M120 184h28M124 184l-4 16M144 184l4 16"/></g><g class="sway" style="transform-origin:272px 186px">${bloom(272, 172, 15, s.A, s.D)}</g><path fill="${s.C}" d="M260 184h24l-4 18h-16z"/>` },
  cat: { name: 'Sleepy cat', w: 300, h: 200, d: s => `<circle cx="222" cy="58" r="36" fill="${s.C}"/><circle cx="238" cy="48" r="31" fill="${s.B}"/>${star(60, 34, 10, s.C)}${star(116, 56, 6, s.P)}${star(30, 84, 6, s.P)}${star(270, 100, 7, s.P)}
    <path fill="${s.A}" d="M22 164q-6-30 26-28h204q32-2 26 28-2 26-32 26H54q-30 0-32-26z"/><g stroke="${s.C}" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round" fill="none"><path d="M36 172q114 12 228 0"/></g>
    <path class="breathe" style="transform-origin:150px 172px" fill="${s.P}" d="M66 150c0-44 42-68 92-66 48 2 80 26 78 60-2 16-20 22-44 22H92c-16 0-26-4-26-16z"/>
    <path fill="${s.P}" d="m62 116 4-32 22 16h20l22-16 4 32c2 30-16 42-36 42s-38-12-36-42z"/><path fill="${s.A}" d="m70 100 2-8 9 7zM126 100l-2-8-9 7z"/>
    <g fill="none" stroke="${s.D}" stroke-width="3" stroke-linecap="round"><path d="M76 124q6 6 13 0M107 124q6 6 13 0M98 132v4q-5 6-10 2M98 136q5 6 10 2M62 134l-16-3M63 141l-15 3M133 134l16-3M132 141l15 3"/></g><path fill="${s.D}" d="M94 129h8l-4 5z"/>
    <g stroke="${s.D}" stroke-width="6" stroke-linecap="round" fill="none"><path d="M158 90v18M178 92l-2 18M198 98l-5 17M98 100v9M88 102v6M108 102v6"/></g><path fill="none" stroke="${s.P}" stroke-width="15" stroke-linecap="round" d="M226 150q14 22-26 22h-52"/><path stroke="${s.D}" stroke-width="15" stroke-linecap="round" d="M160 172h-12"/>` },
  rings: { name: 'Two rings', w: 230, h: 250, d: s => `${rays(115, 126, 28, 240, s.P, .22)}${rays(115, 126, 28, 96, s.C, .55)}
    <g fill="none"><circle cx="86" cy="152" r="48" stroke="${s.D}" stroke-width="17"/><circle cx="86" cy="152" r="48" stroke="${s.C}" stroke-width="12"/><circle cx="146" cy="152" r="48" stroke="${s.D}" stroke-width="17"/><circle cx="146" cy="152" r="48" stroke="${s.P}" stroke-width="12"/><path stroke="${s.D}" stroke-width="17" d="M107 108.800a48 48 0 0 1 24.500 27"/><path stroke="${s.C}" stroke-width="12" d="M105 108a48 48 0 0 1 28 32"/></g>
    <g class="beat" stroke="${s.D}" stroke-width="2.6" stroke-linejoin="round"><path fill="${s.A}" d="M60 74 72 60h28l12 14-26 32z"/><path fill="none" d="M60 74h52M78 74l8 32 8-32-8-14z"/></g>
    ${star(172, 60, 14, s.P)}${star(36, 40, 9, s.P)}${star(196, 98, 7, s.P)}${star(130, 28, 8, s.P)}<path fill="none" stroke="${s.D}" stroke-width="3" d="M116 219q-30 20-76 8M116 219q30 20 76 8"/>${range(5, i => leaf(42 + i * 14, 229 - (i > 2 ? i * 1.2 : 0), -60, 15, s.D, s.C) + leaf(188 - i * 14, 229 - (i > 2 ? i * 1.2 : 0), -120, 15, s.D, s.C))}` },
  tent: { name: 'Camping', w: 300, h: 200, d: s => `<path fill="${s.D}" d="M0 0h300v200H0z"/>${[[30, 26, 8], [84, 50, 5], [130, 22, 7], [190, 40, 5], [270, 60, 8], [54, 78, 5], [228, 20, 5]].map(a => star(...a, s.P)).join('')}<path fill="none" stroke="${s.C}" stroke-width="2" d="m214 34 32 20" stroke-dasharray="12 4 6 4 2 4"/><path fill="${s.B}" d="M0 140 60 84l40 36 56-66 60 70 34-28 50 40v64H0z"/><path fill="${s.P}" d="m156 54-20 24 12-3 8 9 9-8 12 2z"/>
    ${[[24, 104], [52, 118], [258, 100], [284, 116]].map(([x, y]) => `<path fill="${s.D}" stroke="${s.B}" stroke-width="1.500" d="m${x} ${y}-14 26h7l-10 20h11v16h12v-16h11l-10-20h7z"/>`).join('')}
    <path fill="${s.D}" d="M0 168q150-18 300 0v32H0z"/><path fill="${s.A}" d="M140 92 70 176h140z"/><path fill="${s.C}" d="m140 92 14 84h56z"/><path fill="${s.D}" d="m140 116-18 60h30z"/><path stroke="${s.P}" stroke-width="2.500" d="m140 92-4-10M140 92l5-10M70 176l-14 6M210 176l14 6"/><g stroke="${s.P}" stroke-width="1.800" opacity=".6"><path d="m128 114-46 60M132 120l-34 54"/></g>
    <path class="fire" fill="${s.A}" d="M238 184c-14-10-4-22 2-32 2 8 6 8 8 4 8 10 8 24-2 28z"/><path class="fire late" fill="${s.C}" d="M241 184c-6-6-2-12 1-17 4 6 7 12 2 17z"/><path stroke="${s.P}" stroke-width="4" stroke-linecap="round" d="m226 188 30-5M226 183l30 5"/>` }
};
export const AREA_ART = { Travel: 'himal', Home: 'house', Us: 'birds', Work: 'shop', Money: 'bank', Health: 'fish', Learning: 'book' };
const made = {};
// Every loop starts and ends at rest inside 4.8s, so a stamp can start and stop without a jump.
export const LIVE_MS = 4800;
const LIVE = `*{transform-box:fill-box}.tw,.beat,.flag,.fire{transform-origin:center}.flag{transform-origin:50% 0}.fire{transform-origin:50% 100%}
.sway,.spin,.rock,.breathe{transform-box:view-box}
.tw{animation:tw 1.6s ease-in-out infinite}@keyframes tw{50%{transform:scale(.45)}}
.beat{animation:beat 1.2s ease-in-out infinite}@keyframes beat{30%{transform:scale(1.14)}60%{transform:scale(1)}}
.flag{animation:flag 1.2s ease-in-out infinite}@keyframes flag{50%{transform:skewX(16deg)}}
.bob{animation:bob 2.4s ease-in-out infinite}@keyframes bob{25%{transform:translate(4px,3px) rotate(1.8deg)}75%{transform:translate(-4px,-2px) rotate(-1.8deg)}}
.fly{animation:fly 2.4s ease-in-out infinite}@keyframes fly{50%{transform:translate(12px,-9px)}}
.hop{animation:hop 1.2s ease-in-out infinite}.late{animation-delay:.6s}@keyframes hop{35%{transform:translateY(-9px)}70%{transform:none}}
.steam{animation:steam 2.4s ease-in-out infinite}@keyframes steam{50%{transform:translateY(-7px) skewX(6deg)}}
.coin{animation:coin 1.6s cubic-bezier(.5,0,.6,1) infinite}@keyframes coin{25%{transform:translateY(-20px)}55%{transform:translateY(14px)}}
.sway{animation:sway 2.4s ease-in-out infinite}@keyframes sway{25%{transform:rotate(3.5deg)}75%{transform:rotate(-3.5deg)}}
.spin{animation:spin 1.6s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.road{animation:road .8s linear infinite}@keyframes road{to{transform:translateX(-36px)}}
.rock{animation:sway 4.8s ease-in-out infinite}
.breathe{animation:br 2.4s ease-in-out infinite}@keyframes br{50%{transform:scaleY(1.045)}}
.fire{animation:fire .8s ease-in-out infinite}@keyframes fire{40%{transform:scale(.86,1.2)}75%{transform:scale(1.1,.88)}}`;
export function artSrc(id, ink, live) {
  const a = ART[id] || ART.birds, s = INKS[ink] || INKS.red;
  return made[id + ink + (live ? '+' : '')] ||= 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a.w} ${a.h}" width="${a.w * 2}" height="${a.h * 2}">${live ? `<style>${LIVE}</style>` : ''}<rect width="100%" height="100%" fill="${s.B}"/>${a.d(s)}</svg>`);
}
