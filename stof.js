/* =========================================================
   Raffs Bouwplaats — oefenstof en niveaus M3 t/m E4
   Alles in dit bestand is inhoud: het spel zelf staat in game.js.
   ========================================================= */
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[rand(0, arr.length - 1)];
const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const N = (n) => `<span class="num">${n}</span>`;

/* ---------------- Niveaus ----------------
   Elk onderdeel heeft stappen. Bij elke stap staat welk Cito-moment er ongeveer bij hoort. */
export const LABELS = ['M3', 'E3', 'M4', 'E4'];
export const NIV = {
  tellen: ['M3', 'M3', 'M3', 'E3', 'M4', 'E4'], erbij: ['M3', 'M3', 'M3', 'E3', 'M4', 'E4'], eraf: ['M3', 'M3', 'M3', 'E3', 'M4', 'E4'],
  splitsen: ['M3', 'M3', 'M3', 'E3', 'M4', 'E4'], tien_en: ['M3', 'M3', 'M3', 'E3', 'M4', 'E4'],
  sprong: ['M3', 'E3', 'M4', 'M4', 'E4', 'E4'], tiental: ['M3', 'E3', 'M4', 'E4'], tientallen: ['E3', 'E3', 'M4', 'E4'],
  verhaal: ['M3', 'E3', 'E3', 'M4', 'E4'],
  klok: ['M3', 'E3', 'M4', 'E4'], geld: ['M3', 'E3', 'M4', 'E4'], meten: ['M3', 'E3', 'M4', 'E4'],
  spellen: ['M3', 'M3', 'M3', 'E3', 'M4', 'E4'], lezen: ['M3', 'M3', 'M3', 'E3', 'M4', 'E4'],
  bordjes: ['M3', 'M3', 'M3', 'E3', 'M4', 'E4'], woorden: ['M3', 'M3', 'M3', 'E3', 'M4', 'E4'],
};
export const maxNiv = (type) => NIV[type].length;
export const labelVan = (type, lv) => NIV[type][Math.max(1, Math.min(maxNiv(type), lv)) - 1];
export const labelIdx = (type, lv) => LABELS.indexOf(labelVan(type, lv));
/* Welk niveau hoort bij welk moment (groep 3: 2026-2027, groep 4: 2027-2028) */
export function doelIdx(d = new Date()) {
  const n = d.getFullYear() * 100 + d.getMonth() + 1;
  return n < 202703 ? 0 : n < 202708 ? 1 : n < 202803 ? 2 : 3;
}
export const WAT = {   // wat er bij elk Cito-moment geoefend wordt, voor het ouderscherm
  tellen: { M3: 'getallen tot 20, vooruit en terug', E3: 'getallen tot 50', M4: 'getallen tot 100', E4: 'getallen tot 1000' },
  erbij: { M3: 'erbij tot 10', E3: 'erbij tot 20, over de tien', M4: 'erbij tot 100, zoals 28 + 6', E4: 'erbij tot 100, zoals 47 + 36' },
  eraf: { M3: 'eraf tot 10', E3: 'eraf tot 20, over de tien', M4: 'eraf tot 100, zoals 52 − 6', E4: 'eraf tot 100, zoals 83 − 47' },
  splitsen: { M3: 'aanvullen tot 10', E3: 'aanvullen tot 20', M4: 'aanvullen tot het tiental', E4: 'aanvullen, zoals 38 + ? = 54' },
  tien_en: { M3: '10 en nog wat', E3: 'tientallen en lossen tot 50', M4: 'tientallen en lossen tot 100', E4: 'honderdtallen, tientallen, lossen' },
  sprong: { M3: 'sprongen van 2 tot 20', E3: 'sprongen van 2, 5 en 10', M4: 'tafels van 2, 5 en 10', E4: 'tafels van 3 en 4, en delen' },
  tiental: { M3: 'aanvullen tot 10', E3: 'tot 20 en 30', M4: 'tot elk tiental', E4: 'zoals 38 + ? = 70' },
  tientallen: { E3: 'hele tientallen', M4: 'hele tientallen tot 100', E4: 'zoals 45 + 30' },
  verhaal: { M3: 'verhaaltjes tot 10', E3: 'verhaaltjes tot 20', M4: 'verhaaltjes tot 100', E4: 'keer, delen en twee stappen' },
  klok: { M3: 'hele uren', E3: 'halve uren', M4: 'kwartieren', E4: 'minuten en digitaal' },
  geld: { M3: 'munten tot 10 euro', E3: 'munten en briefjes tot 20 euro', M4: 'tot 100 euro', E4: 'wisselgeld' },
  meten: { M3: 'langst en kortst', E3: 'liniaal in centimeters', M4: 'lengteverschil en tegels tellen', E4: 'meter en centimeter, kalender' },
  spellen: { M3: 'korte woorden, sch en schr', E3: 'zoals melk, straat, tong, boompje', M4: 'zoals trein, hond, zandbak, gebouw', E4: 'zoals bomen, bruggen, goud, auto' },
  lezen: { M3: 'korte woorden', E3: 'samenstellingen', M4: 'woorden van twee of drie stukken', E4: 'lange, moeilijke woorden' },
  bordjes: { M3: 'briefjes lezen en doen', E3: 'korte tekst met vraag', M4: 'langere tekst met vraag', E4: 'tekst met lastige vraag' },
  woorden: { M3: 'zin met plaatje', E3: 'wat betekent het woord', M4: 'moeilijkere woorden', E4: 'woorden uit boeken en nieuws' },
};

/* ---------------- Zinsdelen (elk een eigen stemfragment) ---------------- */
export const QPIECES = ['Welk getal is het grootst?', 'Welk getal is het kleinst?', 'Spring eerst naar:', 'Spring dan naar:', 'Dat is:', 'en hoeveel?',
  'Hoeveel tientallen zitten er in:', 'Reken de som uit.', 'Hoeveel is het rode cijfer waard?',
  'Kijk naar de plaats van het cijfer. Achteraan staan de lossen. Daarvoor staan de tientallen.',
  'Kijk naar de plaats van het cijfer. Achteraan staan de lossen. Daarvoor staan de tientallen. Vooraan staan de honderdtallen.',
  'Kijk wat er steeds bij komt, of wat er af gaat. De rij gaat steeds met dezelfde sprong verder.',
  'Kijk eerst naar de honderdtallen, dan naar de tientallen en dan pas naar de lossen.',
  'Kijk eerst naar de tientallen. Zijn die gelijk? Kijk dan naar de lossen.',
  'keer', 'gedeeld door', 'Maak groepjes van:', 'Tel hoeveel groepjes je krijgt.',
  'De grote wijzer staat op de twaalf. Dan is het een heel uur. De kleine wijzer wijst aan welk uur het is.',
  'De grote wijzer staat op de zes. Dan is het half. De kleine wijzer staat halverwege. Je noemt het uur dat nog moet komen.',
  'De grote wijzer staat op de drie. Dan is het kwart over.', 'De grote wijzer staat op de negen. Dan is het kwart voor het volgende uur.',
  'Van het ene cijfer naar het volgende cijfer is vijf minuten. Dicht bij de zes zeg je: voor half, of over half.',
  'Op de digitale klok staan eerst de uren en dan de minuten. Half vier is drie uur en dertig minuten.',
  'Hoe laat is het op de digitale klok?', 'Begin met het grootste geld. Tel het andere geld er daarna bij.',
  'Dit kost:', 'euro.', 'Je betaalt met:', 'Hoeveel euro krijg je terug?', 'Begin bij de prijs. Tel door tot het geld dat je gaf.',
  'Hoeveel centimeter is de plank lang?', 'Hoeveel centimeter is de ene plank langer dan de andere?', 'Hoeveel tegels liggen er?', 'Hoeveel centimeter is dat?',
  'Welke datum is het over een week?', 'Welke datum was het een week geleden?',
  'Kijk waar de plank begint en waar hij stopt. Zo lees je af hoe lang hij is.',
  'Tel hoeveel tegels er in een rij liggen. Tel daarna hoeveel rijen er zijn.', 'Eén meter is honderd centimeter.',
  'Een week heeft zeven dagen. Tel zeven dagen verder, of zeven dagen terug.',
  'Kijk welke paal het hoogst komt. Die is het langst. De paal die het laagst blijft, is het kortst.',
  'karren.', 'Elke kar heeft', 'wielen.', 'Hoeveel wielen zijn dat samen?', 'Raff verdeelt', 'stenen over', 'kruiwagens.',
  'In elke kruiwagen komen er evenveel. Hoeveel stenen komen er in elke kruiwagen?', 'Raff heeft', 'planken.', 'Hij gebruikt er eerst', 'Daarna gebruikt hij er nog', 'Hoeveel planken heeft hij over?'];
export const QPHRASES = {
  lt0: 'Op naar het plein in het dorp. Daar ligt een tekst voor je klaar.',
  lt1: 'Lees de tekst. Tik daarna op het goede antwoord.',
  lt2: 'Het antwoord staat in de gele zin. Lees die zin nog een keer.',
  wt0: 'Kom even in de bouwkeet. Luister goed naar de zin. Weet jij wat het woord betekent?',
  tf0: 'Op naar de tekentafel. Kijk goed naar de tekening.',
  nh0: 'Goed gedaan! Je hebt een nieuwe helm verdiend. Kijk maar in de Bouwkrant.',
  nb0: 'Klus geklaard! Er is een stuk weg én een bijzonder gebouw bij in je dorp!',
  af0: 'Klus geklaard! Jouw stad is helemaal af.',
  nw0: 'Deze wijk is af. Je mag aan een nieuwe wijk beginnen.',
};
export const wijkNamen = ['het eerste dorp', 'de Speeltuinwijk', 'de Schoolwijk', 'de Winkelwijk', 'de Brandweerwijk', 'de Boerderijwijk', 'de Stationswijk', 'de Molenwijk', 'de Torenwijk'];
export const wijkBouw = ['', 'een speeltuin', 'een school', 'een winkel', 'een brandweerkazerne', 'een boerderij', 'een station', 'een molen', 'een hoge toren'];

/* ---------------- Tekeningen ---------------- */
const F = 'font-family="Baloo 2" font-weight="800"';
const svg = (w, h, g, cls = 'k-svg') => `<svg viewBox="0 0 ${w} ${h}" class="${cls}" role="img" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
const ANIM = '<style>.kt{animation:bin .35s both}@keyframes bin{from{opacity:0;transform:translateY(-14px)}}</style>';
/* getallenlijn met sprongen */
export function sprongSvg(vals) {
  const W = 118, w = W * vals.length + 10, up = vals[1] > vals[0], col = up ? '#2F7DD1' : '#E8483B';
  let s = '';
  vals.forEach((v, i) => {
    const x = 5 + i * W + W / 2, d = `animation-delay:${i * .6}s`;
    if (i) s += `<g class="kt" style="${d}"><path d="M${x - W + 12} 66 Q${x - W / 2} 14 ${x - 12} 66" stroke="${col}" stroke-width="5" fill="none"/><path d="M${x - 24} 57l12 9 3-14" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/><text x="${x - W / 2}" y="30" text-anchor="middle" ${F} font-size="24" fill="${col}">${up ? '+' : '−'}${Math.abs(v - vals[i - 1])}</text></g>`;
    s += `<g class="kt" style="${d}"><rect x="${x - 38}" y="76" width="76" height="50" rx="8" fill="${i === vals.length - 1 ? '#9FDB8A' : '#fff'}" stroke="#1d1d1d" stroke-width="4"/><text x="${x}" y="112" text-anchor="middle" ${F} font-size="32" fill="#1d1d1d">${v}</text></g>`;
  });
  return svg(w, 134, s + ANIM, 'q-svg');
}
/* tientallen en lossen in vakken */
export function hteSvg(n) {
  const d = String(n).split(''), names = ['lossen', 'tientallen', 'honderdtallen'], cols = ['#9FDB8A', '#FFC61A', '#FFB15C'];
  let s = '';
  d.forEach((c, i) => { const k = d.length - 1 - i, x = 10 + i * 150;
    s += `<rect x="${x}" y="8" width="138" height="34" rx="8" fill="${cols[k]}" stroke="#1d1d1d" stroke-width="3"/><text x="${x + 69}" y="32" text-anchor="middle" ${F} font-size="18" fill="#1d1d1d">${names[k]}</text>
    <rect x="${x}" y="48" width="138" height="74" rx="8" fill="#fff" stroke="#1d1d1d" stroke-width="3"/><text x="${x + 69}" y="103" text-anchor="middle" ${F} font-size="54" fill="#1d1d1d">${c}</text>
    <text x="${x + 69}" y="146" text-anchor="middle" ${F} font-size="20" fill="#555">is ${Number(c) * 10 ** k} waard</text>`; });
  return svg(d.length * 150 + 10, 154, s, 'q-svg');
}
/* n groepjes van k */
export function groepSvg(n, k) {
  const per = 5, cw = k > 5 ? 92 : Math.max(64, k * 17 + 16); let s = '';
  for (let i = 0; i < n; i++) {
    const x = 8 + (i % per) * (cw + 8), y = 6 + Math.floor(i / per) * 84;
    s += `<g class="kt" style="animation-delay:${i * .3}s"><rect x="${x}" y="${y}" width="${cw}" height="48" rx="10" fill="#FFF4E0" stroke="#1d1d1d" stroke-width="3"/>`;
    for (let j = 0; j < k; j++) { const two = k > 5, c = two ? j % 5 : j; s += `<circle cx="${x + (cw - (two ? 5 : k) * 16) / 2 + 8 + c * 16}" cy="${two ? y + 15 + Math.floor(j / 5) * 18 : y + 24}" r="7" fill="#FF7A1A" stroke="#1d1d1d" stroke-width="2"/>`; }
    s += `<text x="${x + cw / 2}" y="${y + 70}" text-anchor="middle" ${F} font-size="20" fill="#1f7a37">${(i + 1) * k}</text></g>`;
  }
  return svg(8 + Math.min(n, per) * (cw + 8), 6 + Math.ceil(n / per) * 84, s + ANIM, 'q-svg');
}
export function klokSvg(h, m = 0) {
  let g = '<circle cx="80" cy="80" r="74" fill="#fff" stroke="#1d1d1d" stroke-width="5"/>';
  for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r = i % 5 ? 67 : 63; g += `<line x1="${80 + Math.sin(a) * 71}" y1="${80 - Math.cos(a) * 71}" x2="${80 + Math.sin(a) * r}" y2="${80 - Math.cos(a) * r}" stroke="#1d1d1d" stroke-width="${i % 5 ? 1 : 2.5}"/>`; }
  for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; g += `<text x="${80 + Math.sin(a) * 51}" y="${80 - Math.cos(a) * 51 + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="#1d1d1d">${i}</text>`; }
  const ah = ((h % 12) + m / 60) * Math.PI / 6, am = m * Math.PI / 30;
  g += `<line x1="80" y1="80" x2="${80 + Math.sin(ah) * 30}" y2="${80 - Math.cos(ah) * 30}" stroke="#1d1d1d" stroke-width="8" stroke-linecap="round"/>`;
  g += `<line x1="80" y1="80" x2="${80 + Math.sin(am) * 58}" y2="${80 - Math.cos(am) * 58}" stroke="#E8483B" stroke-width="4.5" stroke-linecap="round"/><circle cx="80" cy="80" r="6" fill="#1d1d1d"/>`;
  return svg(160, 160, g, 'k-svg klok');
}
const NOTE = { 5: '#C9CCD1', 10: '#F4A9A0', 20: '#A9CDEB', 50: '#F6C27A' };
export function geldSvg(list) {
  let g = '', x = 8, y = 8, mx = 0;
  for (const c of list) {
    const w = c >= 5 ? 96 : c === 2 ? 60 : 52;
    if (x + w > 330) { x = 8; y += 68; }
    if (c >= 5) g += `<g transform="translate(${x},${y})"><rect width="96" height="56" rx="6" fill="${NOTE[c]}" stroke="#1d1d1d" stroke-width="3"/><rect x="7" y="7" width="82" height="42" rx="4" fill="none" stroke="#1d1d1d" stroke-width="1" opacity=".5"/><text x="48" y="36" text-anchor="middle" ${F} font-size="28" fill="#1d1d1d">${c}</text><text x="48" y="47" text-anchor="middle" font-size="8" font-weight="700" fill="#1d1d1d">EURO</text></g>`;
    else { const r = w / 2; g += `<g transform="translate(${x + r},${y + 30})"><circle r="${r - 2}" fill="${c === 2 ? '#C9CCD1' : '#E9C46A'}" stroke="#1d1d1d" stroke-width="3"/><circle r="${r - 9}" fill="${c === 2 ? '#E9C46A' : '#C9CCD1'}" stroke="#1d1d1d" stroke-width="1.5"/><text y="7" text-anchor="middle" ${F} font-size="22" fill="#1d1d1d">${c}</text></g>`; }
    x += w + 10; mx = Math.max(mx, x);
  }
  return svg(Math.max(150, mx), y + 66, g);
}
const plank = (x, y, w, c = '#D99A4E') => `<rect x="${x}" y="${y}" width="${w}" height="26" rx="3" fill="${c}" stroke="#1d1d1d" stroke-width="3"/><path d="M${x + 6} ${y + 9}h${Math.max(4, w - 14)}M${x + 6} ${y + 17}h${Math.max(4, w - 20)}" stroke="#9c6630" stroke-width="2"/>`;
/* liniaal van 0 t/m max cm met een of twee planken */
export function liniaalSvg(pl, max) {
  const u = 380 / max, x0 = 14, ry = 14 + pl.length * 36; let g = '';
  pl.forEach(([a, b], i) => { g += plank(x0 + a * u, 8 + i * 36, (b - a) * u, i ? '#E9B96E' : '#D99A4E'); for (const e of [a, b]) g += `<line x1="${x0 + e * u}" y1="${8 + i * 36 + 26}" x2="${x0 + e * u}" y2="${ry}" stroke="#E8483B" stroke-width="1.5" stroke-dasharray="4 3"/>`; });
  g += `<rect x="4" y="${ry}" width="400" height="48" rx="4" fill="#FFF1A8" stroke="#1d1d1d" stroke-width="3"/>`;
  for (let i = 0; i <= max; i++) { const x = x0 + i * u, big = i % 5 === 0; g += `<line x1="${x}" y1="${ry}" x2="${x}" y2="${ry + (big ? 18 : 11)}" stroke="#1d1d1d" stroke-width="2"/>`; if (max <= 12 || big || u >= 18) g += `<text x="${x}" y="${ry + 36}" text-anchor="middle" ${F} font-size="${max > 12 && !big ? 11 : 15}" fill="#1d1d1d">${i}</text>`; }
  g += `<text x="398" y="${ry + 45}" text-anchor="end" font-size="9" font-weight="700" fill="#1d1d1d">cm</text>`;
  return svg(408, ry + 52, g);
}
export function palenSvg(hs) {
  let g = '<line x1="10" y1="150" x2="330" y2="150" stroke="#8a6a3a" stroke-width="4"/>';
  hs.forEach((h, i) => { const x = 50 + i * 110; g += `<rect x="${x}" y="${150 - h}" width="22" height="${h}" fill="#fff" stroke="#1d1d1d" stroke-width="2.5"/>`; for (let y = 150 - h + 8; y < 138; y += 24) g += `<rect x="${x}" y="${y}" width="22" height="10" fill="#E8483B"/>`; g += `<text x="${x + 11}" y="176" text-anchor="middle" ${F} font-size="22" fill="#1d1d1d">${'ABC'[i]}</text>`; });
  return svg(340, 184, g);
}
export function tegelSvg(r, k) {
  const s = 34; let g = '';
  for (let i = 0; i < r; i++) for (let j = 0; j < k; j++) g += `<rect x="${6 + j * s}" y="${6 + i * s}" width="${s - 3}" height="${s - 3}" rx="3" fill="${(i + j) % 2 ? '#c9c4b8' : '#e4ded0'}" stroke="#1d1d1d" stroke-width="2"/>`;
  return svg(k * s + 10, r * s + 10, g);
}
function blaadje(dag, mnd) {
  return svg(170, 150, `<rect x="15" y="14" width="140" height="128" rx="10" fill="#fff" stroke="#1d1d1d" stroke-width="4"/><path d="M15 24a10 10 0 0 1 10-10h120a10 10 0 0 1 10 10v26H15z" fill="#E8483B" stroke="#1d1d1d" stroke-width="4"/><text x="85" y="40" text-anchor="middle" ${F} font-size="20" fill="#fff">${mnd}</text><text x="85" y="118" text-anchor="middle" ${F} font-size="62" fill="#1d1d1d">${dag}</text>`);
}

/* ---------------- Rekenen ---------------- */
export function keuzes(ans, extra = [], max = 100, min = 0) {
  const set = new Set([ans]);
  for (const c of [...shuffle([...new Set(extra)]), ...shuffle([ans + 1, ans - 1, ans + 2, ans - 2])]) { if (set.size >= 4) break; if (Number.isInteger(c) && c >= min && c <= max) set.add(c); }
  let k = 3; while (set.size < 4 && k < 90) { if (ans + k <= max) set.add(ans + k); else if (ans - k >= min) set.add(ans - k); k++; }
  return [...set].sort((a, b) => a - b);
}
function stops(a, b, op) {
  const r = [], s = op === '+' ? 1 : -1; let c = a; const t = Math.floor(b / 10) * 10, e = b % 10;
  if (t) { c += s * t; r.push(c); }
  if (e) {
    const los = c % 10, tot = s > 0 ? 10 - los : los;
    if (los && e > tot) { r.push(c + s * tot); }
    c += s * e; r.push(c);
  }
  return r;
}
const seqTot = (a, b, st) => { const r = []; for (let v = a + st; st > 0 ? v <= b : v >= b; v += st) r.push(v); return r; };
function uitSom(a, b, op) {
  const c = op === '+' ? a + b : a - b, w = op === '+' ? 'plus' : 'min', st = stops(a, b, op), o = op === '+' ? '+' : '−', dus = `Dus ${a} ${w} ${b} is ${c}.`;
  const kop = op === '+' ? 'Erbij in sprongen' : 'Eraf in sprongen';
  if (st.length === 1 && b < 10) { const q = seqTot(a, c, op === '+' ? 1 : -1);
    return { title: kop, visual: sprongSvg([a, c]), text: `Begin bij ${a}. Tel ${op === '+' ? 'verder' : 'terug'}: ${q.join(', ')}. Dus ${a} ${o} ${b} = ${c}.`, say: `Begin bij: ${a}. | ${op === '+' ? 'Tel dan verder.' : 'Tel terug.'} | ${q.join(', ')}. | ${dus}` }; }
  if (st.length === 1) { const q = seqTot(a, c, op === '+' ? 10 : -10);
    return { title: kop, visual: sprongSvg([a, ...q].length > 6 ? [a, c] : [a, ...q]), text: `Begin bij ${a}. Spring met tien: ${q.join(', ')}. Dus ${a} ${o} ${b} = ${c}.`, say: `Begin bij: ${a}. | Tel in tientallen. | ${q.join(', ')}. | ${dus}` }; }
  return { title: kop, visual: sprongSvg([a, ...st]), text: `Begin bij ${a}. Spring eerst naar ${st[0]}. ${st.slice(1).map(v => `Spring dan naar ${v}.`).join(' ')} Dus ${a} ${o} ${b} = ${c}.`,
    say: `Begin bij: ${a}. | Spring eerst naar: ${st[0]}. | ${st.slice(1).map(v => `Spring dan naar: ${v}.`).join(' | ')} | ${dus}` };
}
function uitAanvul(a, n) {
  const ans = n - a, st = []; let c = a;
  if (c % 10 && Math.ceil(c / 10) * 10 < n) { c = Math.ceil(c / 10) * 10; st.push(c); }
  if (Math.floor(n / 10) * 10 > c && n % 10) { c = Math.floor(n / 10) * 10; st.push(c); }
  if (c < n) st.push(n);
  return { title: 'Hoeveel moet er nog bij?', visual: sprongSvg([a, ...st]), text: `Begin bij ${a}. Spring door tot ${n}. Tel de sprongen bij elkaar: ${ans}. Dus ${a} + ${ans} = ${n}.`,
    say: `Begin bij: ${a}. | Spring eerst naar: ${st[0]}. | ${st.slice(1).map(v => `Spring dan naar: ${v}.`).join(' | ')} | Dus ${a} plus ${ans} is ${n}.` };
}
const swap = (n) => n > 10 && n < 100 ? Number(String(n)[1] + String(n)[0]) : -1;
function som(a, b, op) {
  const ans = op === '+' ? a + b : a - b, o = op === '+' ? '+' : '−';
  return { a, b, op, answer: ans, sign: `${a} ${o} ${b}`, text: `Hoeveel is ${N(a)} ${o} ${N(b)}?`, say: `Hoeveel is ${a} ${op === '+' ? 'plus' : 'min'} ${b}?`,
    choices: keuzes(ans, [ans + 10, ans - 10, ans + 1, ans - 1, swap(ans)], 100), u: () => uitSom(a, b, op) };
}
const vul = (a, n) => ({ a, n, answer: n - a, sign: `${a} + ? = ${n}`, choices: keuzes(n - a, [n - a + 10, n - a - 10, n - a + 1, n - a - 1], 100, 1), u: () => uitAanvul(a, n) });
const tijd = (h, m) => { const nx = h % 12 + 1; return { 0: `${h} uur`, 5: `5 over ${h}`, 10: `10 over ${h}`, 15: `kwart over ${h}`, 20: `10 voor half ${nx}`, 25: `5 voor half ${nx}`, 30: `half ${nx}`, 35: `5 over half ${nx}`, 40: `10 over half ${nx}`, 45: `kwart voor ${nx}`, 50: `10 voor ${nx}`, 55: `5 voor ${nx}` }[m]; };
const digi = (h, m) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
const uniqS = (ans, cands) => { const s = [ans]; for (const c of cands) if (s.length < 4 && !s.includes(c)) s.push(c); return shuffle(s); };
const MND = [['januari', 31], ['februari', 28], ['maart', 31], ['april', 30], ['mei', 31], ['juni', 30], ['juli', 31], ['augustus', 31], ['september', 30], ['oktober', 31], ['november', 30], ['december', 31]];

/* Maakt een opgave voor een stap; geeft null als game.js de opgave zelf maakt (de oude stappen). */
export function maakSom(type, lv) {
  const L = labelVan(type, lv);
  if (type === 'tellen' && lv >= 2) {
    const max = L === 'M3' ? 20 : L === 'E3' ? 50 : L === 'M4' ? 100 : 1000;
    if (Math.random() < .25) {
      const groot = Math.random() < .5; let xs;
      if (L === 'E4') { const [p, q, r] = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3); xs = [[p, q, r], [p, r, q], [q, p, r], [r, q, p]].map(z => Number(z.join(''))); }
      else if (L === 'M3') { const p = rand(lv === 2 ? 5 : 11, 17); xs = [p, p + 1, p + 2, p + 3]; if (lv === 2) xs = shuffle([rand(3, 6), rand(7, 10), rand(11, 14), rand(15, 20)]); }
      else { const hi = max / 10 - 1, p = rand(1, hi), q = rand(1, hi - 1), qq = q >= p ? q + 1 : q; xs = [p * 10 + qq, qq * 10 + p, p * 10 + (qq + 3) % 10, qq * 10 + (p + 4) % 10]; xs = [...new Set(xs)]; while (xs.length < 4) { const v = rand(11, max - 1); if (!xs.includes(v)) xs.push(v); } }
      const ans = groot ? Math.max(...xs) : Math.min(...xs), vr = groot ? QPIECES[0] : QPIECES[1];
      return { answer: ans, choices: shuffle(xs), sign: groot ? 'grootst?' : 'kleinst?', text: vr, say: vr,
        u: () => ({ title: vr, visual: hteSvg(ans), text: `${L === 'E4' ? 'Kijk eerst naar de honderdtallen, dan naar de tientallen en dan pas naar de lossen.' : QPIECES[13]} ${ans} is het ${groot ? 'grootst' : 'kleinst'}.`, say: L === 'E4' ? QPIECES[12] : QPIECES[13] }) };
    }
    const step = L === 'M3' ? (lv === 2 ? pick([1, 1, -1]) : pick([1, -1, -1, 2, -2, 5])) : L === 'E3' ? pick([1, 1, -1, -1, 2, 10, 5]) : L === 'M4' ? pick([1, -1, 10, 10, -10, 2, -2, 5]) : pick([1, -1, 10, -10, 100, 25, 50, 2]);
    const len = 4, sp = Math.abs(step) * (len - 1); let st;
    if (L === 'M3') st = step === 5 ? 5 * rand(0, 1) : rand(lv === 2 ? 4 : 7, 20 - sp);
    else if (L === 'E3') st = Math.abs(step) === 1 ? pick([17, 18, 27, 28, 36, 37, 38, 19, 29, 46]) : step === 2 ? 2 * rand(7, 21) : step === 5 ? 5 * rand(2, 6) : 10 * rand(1, 2);
    else if (L === 'M4') st = Math.abs(step) === 10 ? rand(1, 69) : Math.abs(step) === 5 ? 5 * rand(8, 17) : Math.abs(step) === 2 ? rand(40, 92) : pick([57, 58, 67, 68, 78, 88, 96, 97, 48, 59, 69, 79]);
    else st = Math.abs(step) === 1 ? pick([197, 198, 297, 298, 398, 498, 597, 698, 799, 107, 899]) : Math.abs(step) === 10 ? pick([170, 280, 380, 460, 570, 680, 790, 145, 263, 372]) : step === 100 ? rand(1, 6) * 100 + pick([0, 50, 25]) : step === 2 ? pick([196, 296, 396, 498, 596]) : step * rand(2, 14);
    let v = Array.from({ length: len }, (_, i) => st + i * Math.abs(step)).map(x => x);
    if (v[len - 1] > max) v = v.map(x => x - (v[len - 1] - max));
    if (step < 0) v.reverse();
    const gap = pick([3, 3, 3, 2, 1]), ans = v[gap];
    return { answer: ans, values: v, gap, sign: '1 2 3 ?', choices: keuzes(ans, [ans + 10, ans - 10, ans + 1, ans - 1, ans + step, ans - step, ...(L === 'M3' ? shuffle([ans + 2, ans - 2, ans - 4, ans - 5, ans + 3]) : [])].filter(x => x >= 0 && !v.includes(x) || x === ans), max),
      text: `Welk getal hoort op het lege bordje?<span class="q-rij">${v.map((x, i) => `<span class="q-cel ${i === gap ? 'leeg' : ''}">${i === gap ? '?' : x}</span>`).join('')}</span>`, say: 'Welk getal komt in het lege hokje?',
      u: () => ({ title: step > 0 ? 'De rij springt verder' : 'De rij springt terug', visual: sprongSvg(v), text: `Kijk wat er steeds ${step > 0 ? 'bij komt' : 'af gaat'}: ${Math.abs(step)}. De rij is: ${v.join(', ')}. Op het lege bordje hoort ${ans}.`, say: QPIECES[11] }) };
  }
  if (type === 'erbij' && lv >= 4) {
    let a, b;
    if (L === 'E3') { if (Math.random() < .7) { a = rand(4, 9); b = rand(11 - a, 9); } else { a = rand(11, 17); b = rand(2, 20 - a); } }
    else if (L === 'M4') { const k = pick(['vol', 'over', 'over', 'tien', 'twee']);
      if (k === 'vol') { a = 10 * rand(2, 8) + rand(1, 9); b = 10 - a % 10; if (Math.random() < .4 && a < 60) b += 10 * rand(1, 3); }
      else if (k === 'over') { a = 10 * rand(1, 8) + rand(3, 9); b = rand(11 - a % 10, 9); }
      else if (k === 'tien') { a = 10 * rand(1, 5) + rand(1, 9); b = 10 * rand(1, 4); }
      else { a = 10 * rand(1, 5) + rand(1, 5); b = 10 * rand(1, 3) + rand(1, 9 - a % 10); } }
    else { a = 10 * rand(1, 5) + rand(3, 9); b = 10 * rand(1, 8 - Math.floor(a / 10)) + rand(11 - a % 10, 9); }
    return som(a, b, '+');
  }
  if (type === 'eraf' && lv >= 4) {
    let a, b;
    if (L === 'E3') { if (Math.random() < .7) { a = rand(11, 17); b = rand(a % 10 + 1, 9); } else { a = rand(13, 20); b = rand(1, a - 10 || 1); } }
    else if (L === 'M4') { const k = pick(['rond', 'over', 'over', 'tien', 'los']);
      if (k === 'rond') { a = 10 * rand(3, 9); b = rand(2, 9); } else if (k === 'over') { a = 10 * rand(3, 9) + rand(1, 7); b = rand(a % 10 + 1, 9); }
      else if (k === 'tien') { a = 10 * rand(4, 9) + rand(0, 9); b = 10 * rand(1, 3); } else { a = 10 * rand(3, 9) + rand(4, 9); b = rand(2, a % 10); } }
    else { a = 10 * rand(4, 9) + rand(1, 7); b = 10 * rand(1, Math.floor(a / 10) - 2) + rand(a % 10 + 1, 9); }
    return som(a, b, '-');
  }
  if (type === 'splitsen' && lv >= 4) {
    let a, n;
    if (L === 'E3') { n = rand(12, 20); a = Math.random() < .3 ? rand(11, n - 1) : rand(Math.max(3, n - 9), 9); if (a > n - 2) a = n - 2; }
    else if (L === 'M4') { if (Math.random() < .7) { n = 10 * rand(3, 10); a = n - rand(1, 9); } else { n = 10 * rand(5, 10); a = 10 * rand(1, n / 10 - 1); } }
    else if (Math.random() < .4) { n = 100; a = rand(12, 88); if (a % 10 === 0) a += 4; } else { n = 10 * rand(4, 9) + rand(1, 7); a = 10 * rand(1, Math.floor(n / 10) - 2) + rand(n % 10 + 1, 9); }
    return { ...vul(a, n), text: `Op het bord staat ${N(n)}. Er zitten er al ${N(a)} in. Hoeveel moeten er nog bij?<br><span class="som">${a} + ? = ${n}</span>`,
      say: `Op het bord staat: ${n}. In de kiepwagen zitten al: ${a}. Hoeveel moeten er nog bij?` };
  }
  if (type === 'tien_en' && lv >= 4) {
    const hi = L === 'E3' ? 4 : 9, t = rand(L === 'E3' ? 2 : 3, hi); let e = rand(1, 9); if (e === t) e = e % 9 + 1; const n = t * 10 + e;
    const uit = (x) => ({ title: 'Tientallen en lossen', visual: hteSvg(x), text: x > 99 ? `${x} is ${Math.floor(x / 100) * 100} en ${Math.floor(x / 10) % 10 * 10} en ${x % 10}.` : `${x} is ${x - x % 10} en ${x % 10}. Dat zijn ${Math.floor(x / 10)} tientallen en ${x % 10} lossen.`, say: x > 99 ? QPIECES[10] : `${QPIECES[9]} | Dus ${x} is ${x - x % 10} en ${x % 10}.` });
    if (L === 'E4') {
      const h = rand(1, 9), x = h * 100 + n;
      if (Math.random() < .5) return { answer: x, sign: `${h * 100}+${t * 10}+${e}`, text: `Hoeveel is ${N(h * 100)} + ${N(t * 10)} + ${N(e)}?`, say: QPIECES[7], choices: keuzes(x, [h * 100 + e * 10 + t, t * 100 + h * 10 + e, h * 100 + t + e, x + 10], 999), u: () => uit(x) };
      const k = rand(0, 2), ds = [e, t, h], w = ds[k] * 10 ** k;
      return { answer: w, sign: String(x), text: `Hoeveel is het rode cijfer waard?<span class="q-getal">${String(x).split('').map((c, i) => 2 - i === k ? `<i>${c}</i>` : c).join('')}</span>`, say: QPIECES[8], choices: [...new Set([ds[k], ds[k] * 10, ds[k] * 100, ds[(k + 1) % 3] * 10 ** k])].sort((p, q) => p - q), u: () => uit(x) };
    }
    const k = pick(['samen', 'los', 'hoeveel', 'om']);
    if (k === 'samen' || k === 'om') { const [p, q] = k === 'om' ? [e, t * 10] : [t * 10, e]; return { answer: n, sign: `${p} + ${q}`, text: `Hoeveel is ${N(p)} + ${N(q)}?`, say: `Hoeveel is ${p} plus ${q}?`, choices: keuzes(n, [swap(n), n + 10, n - 10, t + e], 100), u: () => uit(n) }; }
    if (k === 'los') return { answer: e, sign: String(n), text: `${N(n)} is ${N(t * 10)} en …?`, say: `${n}. | Dat is: ${t * 10}. | en hoeveel?`, choices: keuzes(e, [t, e * 10, e + 1], 100, 1), u: () => uit(n) };
    return { answer: t, sign: String(n), text: `Hoeveel tientallen zitten er in ${N(n)}?`, say: `Hoeveel tientallen zitten er in: ${n}?`, choices: keuzes(t, [e, t * 10, t + 1], 100, 1), u: () => uit(n) };
  }
  if (type === 'sprong' && lv >= 4) {
    if (lv === 6 && Math.random() < .7) {
      const k = pick([2, 5, 10, 3, 4]), n = rand(2, k === 10 ? 10 : 8), a = n * k;
      return { answer: n, sign: `${a} : ${k}`, text: `Hoeveel is ${N(a)} : ${N(k)}?`, say: `Hoeveel is ${a} gedeeld door ${k}?`, choices: keuzes(n, [n + 1, n - 1, k, a - k], 100, 1),
        u: () => ({ title: 'Delen is groepjes maken', visual: groepSvg(n, k), text: `Maak groepjes van ${k} tot je bij ${a} bent. Dat zijn ${n} groepjes. Dus ${a} : ${k} = ${n}.`, say: `Maak groepjes van: ${k}. | Tel hoeveel groepjes je krijgt. | Dus ${a} gedeeld door ${k} is ${n}.` }) };
    }
    const k = lv === 4 ? pick([2, 5, 10]) : pick([3, 4, 3, 4, 5, 2]), n = rand(2, 10), ans = n * k, q = seqTot(0, ans, k);
    return { answer: ans, sign: `${n} × ${k}`, text: `Hoeveel is ${N(n)} × ${N(k)}?`, say: `Hoeveel is ${n} keer ${k}?`, choices: keuzes(ans, [ans + k, ans - k, n + k, ans + 1], 100, 1),
      u: () => ({ title: 'Keer is steeds dezelfde sprong', visual: groepSvg(n, k), text: `${n} groepjes van ${k}: ${q.join(', ')}. Dus ${n} × ${k} = ${ans}.`, say: `Je springt steeds: ${k}. | We tellen samen: | ${q.join(', ')}. | Dus ${n} keer ${k} is ${ans}.` }) };
  }
  if (type === 'tiental' && lv >= 4) {
    const b = 10 * rand(5, 10), a = 10 * rand(1, b / 10 - 2) + rand(1, 9);
    return { ...vul(a, b), text: `Op de dieplader passen ${N(b)} hekken. Er staan er al ${N(a)} op de wagen. Hoeveel kunnen er nog bij?<br><span class="som">${a} + ? = ${b}</span>`,
      say: `Op de dieplader passen ${b} hekken. | Er staan er al ${a} op de wagen. | Hoeveel kunnen er nog bij?` };
  }
  if (type === 'tientallen' && lv >= 4) {
    const op = pick(['+', '-']), e = rand(1, 9);
    if (op === '+') { const t = rand(1, 6), b = rand(1, 9 - t); return som(t * 10 + e, b * 10, '+'); }
    const t = rand(3, 9), b = rand(1, t - 1); return som(t * 10 + e, b * 10, '-');
  }
  if (type === 'verhaal' && lv >= 4) return maakVerhaal(lv);
  if (type === 'klok') {
    const h = rand(1, 12), nx = h % 12 + 1; let m = 0, k = 18;
    if (lv === 2) { m = 30; k = 19; if (Math.random() < .2) { m = 0; k = 18; } }
    if (lv === 3) { m = pick([15, 45]); k = m === 15 ? 20 : 21; }
    if (lv === 4) { m = pick([5, 10, 20, 25, 35, 40, 50, 55]); k = 22; }
    const dg = lv === 4 && Math.random() < .4; if (dg) { m = pick([0, 15, 30, 45, 10, 50]); k = 23; }
    const alt = { 0: [30, 0], 30: [0, 30], 15: [45, 30], 45: [15, 30] }[m] || [60 - m, m < 30 ? m + 30 : m - 30], pv = (h + 10) % 12 + 1;
    const fm = dg ? digi : tijd, ans = fm(h, m), vr = dg ? QPIECES[24] : 'Hoe laat is het?';
    const near = [5, 10, 20, 25, 35, 40, 50, 55].filter(x => x !== m);
    const c = dg ? [fm(nx, m), fm(h, alt[0]), fm(pv, m), fm(h, alt[1])] : lv === 4 ? shuffle([fm(h, alt[0]), fm(h, alt[1]), fm(nx, m), fm(h, pick(near)), fm(h, pick(near)), fm(pv, m)]) : [fm(pv, m), fm(h, alt[0]), fm(nx, m), fm(pv, alt[0])];
    return { answer: ans, choices: uniqS(ans, c), pic: klokSvg(h, m), text: vr, say: vr,
      u: () => ({ title: 'Kijk eerst naar de grote wijzer', visual: klokSvg(h, m), text: `De rode wijzer is de grote wijzer. ${dg ? `Er staan eerst de uren en dan de minuten. ${tijd(h, m)} is ${ans}.` : m === 0 ? `Hij staat op de 12. Het is ${ans}.` : m === 30 ? `Hij staat op de 6. De kleine wijzer is onderweg naar de ${nx}. Het is ${ans}.` : `Hij staat op de ${m / 5}. Het is ${ans}.`}`, say: QPIECES[k] }) };
  }
  if (type === 'geld') {
    if (lv === 4) {
      const g = pick([10, 20, 20, 50]), p = g === 50 ? rand(21, 47) : rand(g === 10 ? 2 : 6, g - 1), ans = g - p, w = pick(['Een emmer', 'Een helm', 'Een schep', 'Een hamer', 'Een lamp', 'Een boek over kranen']);
      return { answer: ans, unit: 'euro', choices: keuzes(ans, [ans + 10, ans - 1, ans + 1, p], 60, 1), pic: geldSvg([g]), text: `${w} kost ${N(p)} euro. Je betaalt met ${N(g)} euro. Hoeveel euro krijg je terug?`, say: `Dit kost: ${p} euro. | Je betaalt met: ${g} euro. | Hoeveel euro krijg je terug?`,
        u: () => ({ ...uitAanvul(p, g), title: 'Tel door vanaf de prijs', text: `Begin bij ${p} euro. Tel door tot ${g} euro. Je krijgt ${ans} euro terug.`, say: `${QPIECES[30]} | Dus ${g} min ${p} is ${ans}.` }) };
    }
    let L2; const tot = () => L2.reduce((p, q) => p + q, 0);
    do { L2 = lv === 1 ? Array.from({ length: rand(3, 5) }, () => pick([1, 2])) : lv === 2 ? [pick([5, 10, 5]), ...Array.from({ length: rand(2, 4) }, () => pick([1, 2, 2, 5]))] : [pick([20, 50]), ...Array.from({ length: rand(2, 4) }, () => pick([1, 2, 5, 10, 20]))]; }
    while (tot() > [10, 20, 100][lv - 1] || tot() < [4, 9, 28][lv - 1]);
    L2.sort((p, q) => q - p); let c = 0; const run = L2.map(v => c += v), ans = tot();
    return { answer: ans, unit: 'euro', choices: keuzes(ans, [L2.length, ans + 1, ans - 1, ans + 5, ans - 2], 110, 1), pic: geldSvg(L2), text: 'Hoeveel euro is dit samen?', say: 'Hoeveel euro is dit samen?',
      u: () => ({ title: 'Begin met het grootste geld', visual: geldSvg(L2), text: `Tel steeds verder: ${run.join(', ')}. Samen is het ${ans} euro.`, say: `${QPIECES[25]} | ${run.join(', ')}.` }) };
  }
  if (type === 'meten') {
    if (lv === 1) {
      const b = rand(40, 60), hs = shuffle([b, b + rand(18, 34), b + rand(52, 78)]), lang = Math.random() < .5, i = hs.indexOf(lang ? Math.max(...hs) : Math.min(...hs)), vr = lang ? 'Welke paal is het langst?' : 'Welke paal is het kortst?';
      return { answer: 'ABC'[i], choices: ['A', 'B', 'C'], pic: palenSvg(hs), text: vr, say: vr, u: () => ({ title: vr, visual: palenSvg(hs), text: `Kijk hoe hoog elke paal komt. Paal ${'ABC'[i]} is het ${lang ? 'langst' : 'kortst'}.`, say: QPIECES[41] }) };
    }
    if (lv === 2) { const n = rand(3, 15), mx = n > 12 ? 16 : 12; return { answer: n, unit: 'centimeter', choices: keuzes(n, [n + 1, n - 1], 20, 1), pic: liniaalSvg([[0, n]], mx), text: QPIECES[31], say: QPIECES[31],
      u: () => ({ title: 'Lees de liniaal af', visual: liniaalSvg([[0, n]], mx), text: `De plank begint bij 0 en stopt bij ${n}. Hij is ${n} centimeter lang.`, say: `${QPIECES[37]}` }) }; }
    const k = lv === 3 ? pick(['verschil', 'tegels', 'verschil']) : pick(['meter', 'meter', 'datum', 'datum', 'begin']);
    if (k === 'verschil') { const p = rand(7, 16), q = rand(3, p - 2), ans = p - q; return { answer: ans, unit: 'centimeter', choices: keuzes(ans, [p, q, ans + 1, ans - 1], 40, 1), pic: liniaalSvg([[0, p], [0, q]], 16), text: QPIECES[32], say: QPIECES[32],
      u: () => ({ title: 'Hoe groot is het verschil?', visual: liniaalSvg([[0, p], [0, q]], 16), text: `De ene plank is ${p} centimeter, de andere ${q} centimeter. ${p} − ${q} = ${ans}. Het verschil is ${ans} centimeter.`, say: `${QPIECES[37]} | Dus ${p} min ${q} is ${ans}.` }) }; }
    if (k === 'tegels') { const r = rand(2, 5), c = rand(3, 6), ans = r * c; return { answer: ans, unit: 'tegels', choices: keuzes(ans, [r + c, ans + c, ans - 1, ans + r], 60, 1), pic: tegelSvg(r, c), text: QPIECES[33], say: QPIECES[33],
      u: () => ({ title: 'Tel per rij', visual: tegelSvg(r, c), text: `Er zijn ${r} rijen met ${c} tegels: ${seqTot(0, ans, c).join(', ')}. Er liggen ${ans} tegels.`, say: `${QPIECES[38]} | Dus ${r} keer ${c} is ${ans}.` }) }; }
    if (k === 'begin') { const s = rand(2, 5), n = rand(4, 10), ans = n; return { answer: ans, unit: 'centimeter', choices: keuzes(ans, [s + n, ans + 1, ans - 1], 40, 1), pic: liniaalSvg([[s, s + n]], 16), text: QPIECES[31], say: QPIECES[31],
      u: () => ({ title: 'Pas op: hij begint niet bij 0', visual: liniaalSvg([[s, s + n]], 16), text: `De plank begint bij ${s} en stopt bij ${s + n}. ${s + n} − ${s} = ${n}. Hij is ${n} centimeter lang.`, say: `${QPIECES[37]} | Dus ${s + n} min ${s} is ${n}.` }) }; }
    if (k === 'meter') { const m = rand(1, 4), c = Math.random() < .3 ? 0 : pick([5, 10, 20, 25, 50, 75]), ans = m * 100 + c; return { answer: ans, unit: 'centimeter', choices: keuzes(ans, [m * 10 + c, m * 100 + c * 10, m + c, (m + 1) * 100 + c, m * 1000 + c], 5000, 1), pic: svg(300, 70, plank(10, 10, 280) + `<text x="150" y="62" text-anchor="middle" ${F} font-size="22" fill="#1d1d1d">${m} meter${c ? ` en ${c} cm` : ''}</text>`), text: `De balk is ${N(m)} meter${c ? ` en ${N(c)} centimeter` : ''}. Hoeveel centimeter is dat?`, say: QPIECES[34],
      u: () => ({ title: '1 meter is 100 centimeter', visual: sprongSvg([...Array.from({ length: m + 1 }, (_, i) => i * 100), ...(c ? [ans] : [])]), text: `${m} meter is ${m * 100} centimeter.${c ? ` Daar komt ${c} bij: ${ans} centimeter.` : ''}`, say: QPIECES[39] }) }; }
    const mi = rand(0, 11), [mn, len] = MND[mi], ver = Math.random() < .6, d = ver ? rand(1, len - 7) : rand(8, len), a = ver ? d + 7 : d - 7, f = (x) => `${x} ${mn}`;
    const cand = shuffle([a + 1, a - 1, ver ? d + 10 : d - 10, ver ? d + 5 : d - 5, ver ? d + 1 : d - 1]).filter(x => x > 0 && x <= len && x !== a);
    const vr = ver ? QPIECES[35] : QPIECES[36];
    return { answer: f(a), choices: uniqS(f(a), cand.map(f)).sort((p, q) => parseInt(p) - parseInt(q)), pic: blaadje(d, mn), text: `Vandaag is het ${f(d)}. ${vr}`, say: vr, u: () => ({ title: 'Een week heeft 7 dagen', visual: sprongSvg([d, a]), text: `Begin bij ${d}. Tel 7 dagen ${ver ? 'verder' : 'terug'}. Dan kom je bij ${f(a)}.`, say: QPIECES[40] }) };
  }
  return null;
}
function maakVerhaal(lv) {
  const V = { hek: (a, b) => [`De dieplader heeft ${a} hekken. | Er gaan er ${b} van de wagen af. | Hoeveel hekken zijn er nog?`, '-'], paal: (a, b) => [`Er staan ${a} paaltjes langs de weg. | De graver haalt er ${b} uit de grond. | Hoeveel paaltjes staan er nog?`, '-'],
    pion: (a, b) => [`Op de bouwplaats staan ${a} pionnen. | De dieplader brengt er nog ${b}. | Hoeveel pionnen zijn het nu?`, '+'], bord: (a, b) => [`Bram heeft ${a} bordjes. | Hij krijgt er nog ${b}. | Hoeveel bordjes heeft hij nu?`, '+'],
    steen: (a, b) => [`De kraan heeft ${a} stenen. | De shovel heeft: ${b}. | Hoeveel stenen heeft de kraan meer?`, '-'] };
  const mooi = (s) => s.replace(/\s*\|\s*/g, ' ').replace('heeft: ', 'heeft er ').replace(/\d+/g, m => N(m));
  const kind = lv === 4 ? pick(['hek', 'paal', 'pion', 'bord', 'steen']) : pick(['keer', 'deel', 'twee', 'keer', 'deel', 'twee', 'steen', 'pion']);
  if (V[kind]) {
    const T = maakSom(V[kind](0, 0)[1] === '+' ? 'erbij' : 'eraf', lv === 4 ? 5 : 6), [z, op] = V[kind](T.a, T.b);
    return { ...T, verhaalKind: kind, sign: '', text: mooi(z), say: z, choices: keuzes(T.answer, [op === '+' ? T.a - T.b : T.a + T.b, T.answer + 10, T.answer - 10, T.answer + 1], 120) };
  }
  if (kind === 'keer') { const k = pick([2, 4, 4, 3]), n = rand(3, 9), ans = n * k, z = `Er staan ${n} karren. | Elke kar heeft ${k} wielen. | Hoeveel wielen zijn dat samen?`;
    return { answer: ans, text: mooi(z), say: z, choices: keuzes(ans, [n + k, ans + k, ans - k, ans + 1], 100, 1), u: () => ({ title: 'Steeds evenveel: een keersom', visual: groepSvg(n, k), text: `${n} karren met ${k} wielen: ${seqTot(0, ans, k).join(', ')}. Dus ${n} × ${k} = ${ans}.`, say: `We tellen samen: | ${seqTot(0, ans, k).join(', ')}. | Dus ${n} keer ${k} is ${ans}.` }) }; }
  if (kind === 'deel') { const k = pick([2, 3, 4, 5]), n = rand(2, 8), a = n * k, z = `Raff verdeelt ${a} stenen over ${k} kruiwagens. | In elke kruiwagen komen er evenveel. Hoeveel stenen komen er in elke kruiwagen?`;
    return { answer: n, text: mooi(z), say: z, choices: keuzes(n, [k, n + 1, n - 1, a - k], 100, 1), u: () => ({ title: 'Eerlijk verdelen', visual: groepSvg(k, n), text: `${a} stenen over ${k} kruiwagens is in elke kruiwagen ${n}. Want ${k} × ${n} = ${a}.`, say: `Dus ${a} gedeeld door ${k} is ${n}.` }) }; }
  const a = pick([20, 25, 30, 34, 40, 45, 50]), b = rand(3, 9), c = rand(2, 9), m = a - b, ans = m - c, z = `Raff heeft ${a} planken. | Hij gebruikt er eerst ${b}. | Daarna gebruikt hij er nog ${c}. | Hoeveel planken heeft hij over?`;
  return { answer: ans, text: mooi(z), say: z, choices: keuzes(ans, [m, a - c, a + b + c, ans + 1, ans - 1], 100), u: () => ({ title: 'Twee stappen', visual: sprongSvg([a, m, ans]), text: `Eerst ${a} − ${b} = ${m}. Daarna ${m} − ${c} = ${ans}.`, say: `Hoeveel is ${a} min ${b}? | ${m}. | Hoeveel is ${m} min ${c}? | ${ans}.` }) };
}
