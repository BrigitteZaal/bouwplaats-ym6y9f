import * as THREE from 'three';
import { LABELS, maxNiv, labelVan, labelIdx, doelIdx, WAT, NIV, QPIECES, QPHRASES, wijkNamen, wijkBouw, maakSom } from './stof.js?v=7';
import { SPELW, REGELS, LEESW, STUKJES, WBET, TEKSTEN, VERHALEN2 } from './taalstof.js?v=7';

/* =========================================================
   Raffs Bouwplaats — stap 2: shovel (rekenen), minigraver (spellen), kraan (lezen)
   ========================================================= */

const $ = (id) => document.getElementById(id);
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

/* ---------------- Instellingen & voortgang (alleen in geheugen) ---------------- */
const settings = { uitleg: 'on', threshold: '2', voice: 'on', sound: true, focus: 'mix', bonus: 'on', hulp: 'auto', zwaar: 'on', print: 'on' };
const TYPES = {
  tellen:   { naam: 'Getallen en tellen' },
  erbij:    { naam: 'Plussommen' },
  eraf:     { naam: 'Minsommen' },
  splitsen: { naam: 'Aanvullen en splitsen' },
  tien_en:  { naam: 'Tientallen en lossen' },
  tientallen: { naam: 'Rekenen met tientallen' },
  tiental:  { naam: 'Aanvullen tot een tiental' },
  sprong:   { naam: 'Sprongen en tafels' },
  verhaal:  { naam: 'Verhaaltjessommen' },
  klok:     { naam: 'Klokkijken' },
  geld:     { naam: 'Geld' },
  meten:    { naam: 'Meten en kalender' },
  spellen:  { naam: 'Spelling' },
  lezen:    { naam: 'Woorden lezen' },
  bordjes:  { naam: 'Lezen en begrijpen' },
  woorden:  { naam: 'Woordenschat' },
};
const TAFEL = ['klok', 'geld', 'meten'];
const REKENEN = ['tellen', 'erbij', 'eraf', 'splitsen', 'tien_en', 'tientallen', 'tiental', 'sprong', 'verhaal', 'klok', 'geld', 'meten'];
const TAAL = ['spellen', 'lezen', 'bordjes', 'woorden'];
const stats = {};
/* hist: de laatste 10 eerste pogingen op deze stap; dag: laatst geoefend; geh: wanneer M3, E3, M4 en E4 gehaald zijn */
for (const k in TYPES) stats[k] = { goed: 0, fout: 0, uitleg: 0, niveau: 1, errs: 0, streak: 0, instap: true, hist: [], dag: 0, geh: [0, 0, 0, 0], klaar: false };
let roadPieces = 0;

/* ---------------- Spraak ----------------
   Baas Bram spreekt met vooraf ingesproken fragmenten (natuurlijke stem).
   Een zin wordt opgeknipt in tekststukken en getallen; elk stuk heeft een eigen fragment.
   Ontbreekt er een fragment, dan valt het spel terug op de stem van het apparaat. */
const CLIPS = {"doe zoveel scheppen zand in de kiepwagen": "z0", "tik op schep tik op klaar als ze er allemaal in zitten": "z1", "in de kiepwagen zitten al": "z2", "er komen nog bij": "z3", "hoeveel zijn het er nu": "z4", "in de kiepwagen zitten": "z5", "er gaan af": "z6", "hoeveel zijn er nog over": "z7", "hoeveel is": "z8", "plus": "z9", "min": "z10", "op het bord staat": "z11", "hoeveel moeten er nog bij": "z12", "deze kiepwagen is vol daar zitten er tien in in de andere zitten": "z13", "hoeveel zijn het samen": "z14", "dat is tien en hoeveel": "z15", "goed zo": "z16", "top": "z17", "knap gedaan": "z18", "super": "z19", "prima": "z20", "helemaal goed": "z21", "bijna kijk nog eens goed": "z22", "je hebt er nu": "z23", "er moeten er meer in": "z24", "dat zijn er te veel": "z25", "tel elke schep hardop mee een twee drie je stopt bij het getal op het bord": "z26", "kijk een rij van vijf is een halve kiepwagen": "z27", "erbij betekent het worden er meer begin bij": "z28", "tel dan verder": "z29", "dus": "z30", "is": "z31", "eraf betekent het worden er minder er zijn er": "z32", "deze gaan eraf": "z33", "tel wat er over blijft dat zijn er": "z34", "begin bij": "z35", "tel door tot": "z36", "tel de groene dat zijn er": "z37", "en": "z38", "een volle kiepwagen is tien tel daarna verder": "z39", "is tien en": "z40", "klus geklaard er is een stuk weg bij in je dorp nog één klus tot een nieuw huis": "z41", "klus geklaard er is een stuk weg bij in je dorp nog twee klussen tot een nieuw huis": "z42", "klus geklaard er is een stuk weg bij in je dorp nog drie klussen tot een nieuw huis": "z43", "klus geklaard er is een stuk weg én een huis bij in je dorp": "z44", "mooi dorp uitvoerder morgen komt er een nieuwe werkbon": "z45", "hoi uitvoerder ik ben baas bram we gaan zand scheppen": "z46"};
for (let i = 0; i <= 100; i++) CLIPS['#' + i] = 'n' + i;
const clipKey = (p) => p.toLowerCase().replace(/[^a-zà-ÿ ]/g, ' ').replace(/\s+/g, ' ').trim();
const BASIS_CLIPS = [...new Set(Object.values(CLIPS))];   // deze laden meteen; de fragmenten hieronder pas als ze nodig zijn
const zegSpel = (w) => `${w.zin} Schrijf het woord: ${w.w}`;
const zegBet = (x) => `${x[1]} Wat betekent ${x[0]}?`;
const uitlegBet = (x) => `${x[0][0].toUpperCase()}${x[0].slice(1)} betekent: ${x[2][0]}.`;
QPIECES.forEach((p, i) => { const k = clipKey(p); if (!CLIPS[k]) CLIPS[k] = 'q' + i; });
for (const k in QPHRASES) CLIPS[clipKey(QPHRASES[k])] = 'q_' + k;
for (const k in REGELS) CLIPS[clipKey(REGELS[k][1])] = 'r_' + k;
for (const lv in SPELW) for (const w of SPELW[lv]) CLIPS[clipKey(zegSpel(w))] = 'sz_' + w.w;
for (const lv in LEESW) for (const w of LEESW[lv]) CLIPS[clipKey('Zoek het woord: ' + w.w)] = 'kz_' + w.w;
for (const lv in WBET) for (const x of WBET[lv]) { CLIPS[clipKey(zegBet(x))] = 'wz_' + x[0]; CLIPS[clipKey(uitlegBet(x))] = 'wb_' + x[0]; }

/* ---------------- Woorden (Lijn 3, t/m sch en schr) ----------------
   Elk woord is opgeknipt in klanken, zoals in de klankvakjes van Lijn 3. */
const WOORDEN = {
  1: 'v.i.s k.i.p b.u.s p.e.n s.o.k h.e.k d.a.k p.u.t m.e.s m.aa.n b.oo.m p.aa.l v.uu.r z.ee.p r.oo.s t.ie.n m.ui.s b.oe.k d.eu.r b.ee.n k.ui.l z.a.k',
  2: 'k.r.aa.n s.t.o.k s.l.a.k k.l.o.k s.t.ee.n g.r.aa.f k.a.s.t l.a.m.p t.e.n.t k.i.s.t w.e.s.p b.a.nk r.i.ng p.l.a.nk f.ie.t.s b.l.oe.m k.n.ie s.t.oe.p s.l.a.ng k.r.u.k',
  3: 'sch.e.p sch.o.p sch.i.p sch.oe.n sch.aa.p sch.uu.r sch.oo.l sch.e.l.p schr.i.k schr.oe.f schr.a.m s.t.r.i.k s.t.e.r.k s.p.r.i.ng s.t.r.o.nk',
};
const WORDS = {};
for (const lv in WOORDEN) WORDS[lv] = WOORDEN[lv].split(' ').map(s => ({ w: s.replace(/\./g, ''), k: s.split('.') }));
/* ---------------- Zware Klus: 5 niveaus met nieuwe klanken ----------------
   '.' scheidt klanken, '|' scheidt lettergrepen (alleen niveau 5) */
const ZWAAR = [
  { naam: 'de kiepwagen met aanhanger', kort: 'Kiepwagen + aanhanger', titel: 'Medeklinkers op een rij', lees: false, vb: 's.t.r.oo.k',
    w: 'h.e.l.m k.n.o.p k.l.i.m h.a.r.k w.o.l.k b.l.o.k s.t.e.m k.r.a.s s.t.r.oo.k s.t.r.aa.t s.p.r.i.n.t',
    intro: "Zware klus één. In sommige woorden staan veel medeklinkers naast elkaar, zoals in strook en straat. Zeg het woord heel langzaam, dan hoor je ze allemaal.",
    tekst: 'In strook staan drie medeklinkers naast elkaar: s – t – r. Zeg het woord heel langzaam, dan hoor je ze allemaal.' },
  { naam: 'de wals', kort: 'Wals', titel: 'ch, ng en nk in het woord', lees: false, vb: 'd.o.nk.e.r',
    w: 'b.o.ch.t l.i.ch.t n.a.ch.t d.o.nk.e.r w.i.nk.e.l s.l.i.ng.e.r z.i.ng.e.n h.a.ng.e.n d.r.i.nk.e.n t.a.nk.e.n',
    intro: "Zware klus twee. Luister naar de klank midden in het woord. In donker en drinken hoor je dezelfde klank als in bank. In bocht en licht hoor je dezelfde klank als in acht.",
    tekst: 'In donker hoor je nk, midden in het woord. In bocht hoor je ch. Luister goed waar die klank zit.' },
  { naam: 'de betonmixer', kort: 'Betonmixer', titel: 'aai, ooi, oei en eer, oor, eur', lees: false, vb: 'k.r.aai',
    w: 'd.r.aai z.w.aai k.r.aai m.ooi h.ooi k.oei b.oei g.r.oei b.eer b.oor k.l.eur g.eur',
    intro: "Zware klus drie. In kraai, mooi en koei leg je de klank aan het eind in één blok. In beer, boor en kleur hoor je ook zo'n klank. Ook die leg je in één blok.",
    tekst: 'aai, ooi en oei zijn één klank. eer, oor en eur ook. Die leg je in één blok: k – r – aai.' },
  { naam: 'de sneeuwschuiver', kort: 'Sneeuwschuiver', titel: 'eeuw, ieuw, uw, ouw en auw', lees: true, vb: 's.n.eeuw',
    w: 's.n.eeuw l.eeuw m.eeuw n.ieuw d.uw t.ouw b.ouw v.r.ouw b.l.auw k.l.auw',
    intro: "Zware klus vier. In sneeuw, nieuw en duw hoor je een klank met een w aan het eind. In touw en blauw ook. Die lees je in één keer. Bij deze klus ga je alleen lezen.",
    tekst: 'eeuw, ieuw en uw. En ouw en auw. Die lees je in één keer: sn – eeuw. Bij deze klus ga je alleen lezen.' },
  { naam: 'de rupskraan', kort: 'Rupskraan', titel: 'Lange woorden, c en y', lees: true, vb: 'w.a|g.e.n',
    w: 'w.a|g.e.n p.a|l.e.n s.t.e|n.e.n b.o|m.e.n b.o|r.e.n z.a|g.e.n k.a|b.e.l c.a|b.i|n.e c.a.m|p.e.r c.a|r.a|v.a.n p.o|n.y b.a|b.y p.y|j.a|m.a',
    intro: "Zware klus vijf. Lange woorden lees je in stukjes. Wa. Gen. Wagen. Staat er een klinker aan het eind van een stukje, dan klinkt hij lang. De c in camper klinkt als een k. De y in pony klinkt zoals in knie.",
    tekst: 'Lees in stukjes: wa – gen. Eindigt een stukje met een klinker, dan klinkt hij lang. De c klinkt als k (camper), de y als ie (pony).' },
];
const parseZ = (s) => ({ w: s.replace(/[.|]/g, ''), k: s.split(/[.|]/), sy: s.split('|').map(x => x.replace(/\./g, '')) });
const ZWORDS = ZWAAR.map(z => z.w.split(' ').map(parseZ));
const zwaar = { earned: 0 };
let werkbonZwaar = 0;

/* ---------------- Letterslinger: welke klanken kent Raff al ---------------- */
const SLINGER = [
  { kleur: 'oranje', bg: '#F6A93B', k: ['i', 'n', 'k', 's', 't', 'ee', 'l', 'e', 'd', 'aa', 'r', 'oo', 'm', 'b'] },
  { kleur: 'groen', bg: '#6CC4A1', k: ['a', 'ie', 'u', 'p', 'o', 'oe', 'w'] },
  { kleur: 'rood', bg: '#EE6B5B', k: ['ei', 'h', 'v', 'eu', 'g', 'f', 'au', 'ij'] },
  { kleur: 'paars', bg: '#A98BD6', k: ['ui', 'uu', 'z', 'j', 'ng', 'nk', 'sch', 'schr'] },
];
const slingerUit = new Set();
const magWoord = (w) => w.k.every(x => !slingerUit.has(x));
const PHRASES = {
  ...QPHRASES,
  ws0: 'Kom even in de bouwkeet. Bram hangt drie plaatjes op het prikbord. Luister goed naar de zin en tik op het goede plaatje.',
  ws2: 'Kijk, dit plaatje past bij het woord.',
  p0: 'Hoi uitvoerder! Ik ben baas Bram. Kom je helpen op de bouwplaats?',
  p1: 'Op naar de shovel. We gaan zand scheppen.',
  p2: 'Op naar de minigraver. We maken woorden met letterblokken.',
  p3: 'Op naar de kraan. We bouwen een flat met woorden.',
  p4: 'Tik de blokken in de goede volgorde. Tik op klaar als het woord af is.',
  p5: 'De groene blokken zijn goed. Probeer de andere nog eens.',
  p6: 'Zeg het woord heel langzaam. Luister naar elke klank. Voor elke klank leg je één blok.',
  p7: 'Ik zeg een woord. Jij tikt op het goede woord. Dan hijst de kraan het blok naar boven.',
  p8: 'Dat is een ander woord. Kijk nog eens goed naar alle letters.',
  p9: 'Kijk naar elke klank. Zeg ze achter elkaar en plak ze aan elkaar.',
  p10: 'De flat is weer hoger. Kijk eens naar je tijd.',
  p11: 'Nieuw record! Je was nog nooit zo snel.',
  p12: 'Op naar de dieplader. We gaan rekenen met hekken en paaltjes.',
  p13: 'Bonusklus geklaard! De dieplader heeft een lantaarnpaal naar je dorp gebracht.',
  b0: 'Op naar het plein in het dorp. Lees het briefje. Kies een ding en tik dan op de goede plek.',
  b1: 'Bijna. Lees het briefje nog een keer.',
  b2: 'Ik lees het briefje met je mee.',
  b4: 'Lees het briefje.',
  kr0: 'De Bouwkrant is er. Lees hem voor aan papa of mama.',
  pk0: 'Kleur ook een rondje op je klussenkaart.',
  pk_kaart: 'Er is ook een klus op papier: de klussenkaart. Kleur een rondje voor elke klus die je al deed.',
  pk_reken: 'Klus op papier: de rekenkleurplaat. Reken de sommen uit en kleur.',
  pk_lk1: 'Klus op papier: lees en kleur de shovel.',
  pk_schrijf: 'Klus op papier: schrijf de woorden op de bordjes.',
  pk_bord: 'Klus op papier: maak je eigen verkeersbordjes.',
  pk_paal: 'Klus op papier: knip de paaltjes uit en leg een weg.',
  pk_lk2: 'Klus op papier: lees en kleur de kraan.',
  pk_kaarten: 'Klus op papier: de opdrachtkaarten. Trek er een.',
  pk_lk3: 'Klus op papier: lees en kleur de dieplader.',
  pk_pas: 'De weg is af. Je krijgt je eigen bouwpas.',
  zk0: 'Dit is de Zware Klus. Kies een klus. Bij elke klus verdien je een nieuw voertuig voor je remise.',
  zk11: 'Lees het woord in stukjes. Plak de stukjes aan elkaar.',
  zk12: 'Weer een zware klus geklaard. Goed gedaan.',
  zr1: 'Zware klus geklaard! Je hebt de kiepwagen met aanhanger verdiend. Hij staat nu in je remise.',
  zr2: 'Zware klus geklaard! Je hebt de wals verdiend. Hij staat nu in je remise.',
  zr3: 'Zware klus geklaard! Je hebt de betonmixer verdiend. Hij staat nu in je remise.',
  zr4: 'Zware klus geklaard! Je hebt de sneeuwschuiver verdiend. Hij staat nu in je remise.',
  zr5: 'Zware klus geklaard! Je hebt de rupskraan verdiend. Nu staan alle vijf de voertuigen in je remise. Wat een topuitvoerder!',
};
ZWAAR.forEach((z, i) => { PHRASES['zi' + (i + 1)] = z.intro; });
// zinsdelen voor de dieplader (getallen komen ertussen)
const DPIECES = ["Spring in stappen van:", "Spring terug in stappen van:", "Welk getal hoort op het lege paaltje?", "Je springt steeds:", "Je springt steeds terug:", "We tellen samen:", "Op de dieplader passen:", "Er staan er al", "Hoeveel hekken kunnen er nog bij?", "Dat zijn er:", "Tel in tientallen.", "Tel terug.", "De dieplader heeft", "hekken.", "Er gaan er", "van de wagen af.", "Hoeveel hekken zijn er nog?", "Op de bouwplaats staan", "pionnen.", "De dieplader brengt er nog", "Hoeveel pionnen zijn het nu?", "Bram heeft", "bordjes.", "Hij krijgt er nog", "Hoeveel bordjes heeft hij nu?", "Er staan", "paaltjes langs de weg.", "De graver haalt er", "uit de grond.", "Hoeveel paaltjes staan er nog?", "De kraan heeft:", "stenen.", "De shovel heeft:", "Hoeveel stenen heeft de kraan meer?", "In een bundel zitten tien hekken.", "bundels.", "Hoeveel hekken zijn dat?", "Zet ze naast elkaar.", "Tel wat de kraan meer heeft.", "bundels zijn", "op de wagen.", "Hoeveel kunnen er nog bij?"];
DPIECES.forEach((t, i) => { CLIPS[clipKey(t)] = 'd' + i; });
// zinnen van de keurmeester
const KPIECES = ["Tel verder.", "Tel terug.", "Welk getal komt in het lege hokje?", "Splits het getal.", "Welk getal moet in het lege hokje?", "Welk getal hoort bij de pijl?", "Hoeveel blokjes zijn er samen?", "Kijk naar de bakken.", "In elke bak zitten:", "Hoeveel stenen zijn er samen?", "Hoe laat is het?", "Hoeveel euro is dit samen?", "Welke paal is het langst?", "Welke paal is het kortst?", "Kleur het bolletje voor het goede antwoord.", "Dank je.", "Zoveel had je goed:", "Het goede antwoord is:", "Dit was nog lastig. Kijk, zo zit het.", "Nu gaan we samen nakijken.", "Ik ben de keurmeester. Ik kijk of je alles al kunt, net als bij de toets op school.", "Luister goed naar de vraag. Tik het getal in het hokje, of kleur het bolletje. Pas aan het eind zeg ik wat goed is.", "De keuring is klaar. Goed gewerkt. Je bouwplaats is goedgekeurd.", "Alles goed. Wat knap van je.", "Tik op de luidspreker als je de vraag nog een keer wilt horen."];
KPIECES.forEach((t, i) => { CLIPS[clipKey(t)] = 'k' + i; });
const KP = (i) => KPIECES[i];
for (const [id, t] of Object.entries(PHRASES)) CLIPS[clipKey(t)] = id;
for (const lv in WORDS) for (const { w } of WORDS[lv]) {
  CLIPS[clipKey('Schrijf het woord: ' + w)] = 's_' + w;
  CLIPS[clipKey('Zoek het woord: ' + w)] = 'k_' + w;
}
ZWORDS.forEach((list, i) => list.forEach(({ w }) => {
  if (!ZWAAR[i].lees) CLIPS[clipKey('Schrijf het woord: ' + w)] = 's_' + w;
  CLIPS[clipKey('Zoek het woord: ' + w)] = 'k_' + w;
}));
/* ---------------- Bordjes op het plein: briefjes lezen en uitvoeren ---------------- */
const B_ITEMS = {
  pion: { de: 'de pion', een: 'een pion', mv: 'pionnen', label: 'pion' },
  hek: { de: 'het hek', een: 'een hek', mv: 'hekken', label: 'hek' },
  ton: { de: 'de ton', een: 'een ton', mv: 'tonnen', label: 'ton' },
  stop: { de: 'het stopbord', label: 'stopbord' },
  pijl: { de: 'het bord met de pijl', label: 'pijlbord' },
};
const B_PLACES = { boom: 'de boom', vijver: 'de vijver', bank: 'de bank', zandbak: 'de zandbak' };
const B_TEL = { 2: 'twee', 3: 'drie' };
// alle zinnen die kunnen voorkomen (elk met een eigen fragment)
const B_ZIN = [];
for (const pl in B_PLACES) for (const it in B_ITEMS) {
  const I = B_ITEMS[it];
  B_ZIN.push({ it, pl, n: 1, f: 'de', s: `Zet ${I.de} bij ${B_PLACES[pl]}.` });
  if (I.een) B_ZIN.push({ it, pl, n: 1, f: 'een', s: `Zet ${I.een} bij ${B_PLACES[pl]}.` });
  if (I.mv) for (const n of [2, 3]) B_ZIN.push({ it, pl, n, f: 'mv', s: `Zet ${B_TEL[n]} ${I.mv} bij ${B_PLACES[pl]}.` });
}
B_ZIN.forEach((z, i) => { z.id = 'b_' + z.it + '_' + z.pl + '_' + z.f + z.n; CLIPS[clipKey(z.s)] = z.id; });
// klanken die op elkaar lijken: voor extra blokken en voor 'bijna'-woorden bij de kraan
const CONF = { a: ['aa', 'o'], aa: ['a', 'oo'], e: ['ee', 'i'], ee: ['e', 'ie'], i: ['ie', 'e'], ie: ['i', 'ee'], o: ['oo', 'a'], oo: ['o', 'aa'],
  u: ['uu', 'o'], uu: ['u', 'ui'], ui: ['eu', 'uu'], eu: ['ui', 'oe'], oe: ['oo', 'u'], b: ['d', 'p'], d: ['b'], p: ['b', 't'], t: ['k', 'p'], k: ['t', 'p'],
  m: ['n'], n: ['m'], l: ['r'], r: ['l'], s: ['f'], z: ['s'], v: ['w'], w: ['v'], f: ['s'], g: ['k'], h: ['g'], ng: ['nk'], nk: ['ng'], sch: ['s', 'schr'], schr: ['sch', 'str'],
  ch: ['g', 'k'], aai: ['ooi', 'oei'], ooi: ['aai', 'oei'], oei: ['ooi', 'aai'], eer: ['oor', 'eur'], oor: ['eer', 'eur'], eur: ['eer', 'oor'],
  eeuw: ['ieuw', 'uw'], ieuw: ['eeuw', 'uw'], uw: ['ouw', 'ieuw'], ouw: ['auw', 'uw'], auw: ['ouw', 'aai'], c: ['k', 's'], y: ['ie', 'j'], j: ['g'] };
const BAD = new Set(['kut', 'kont', 'lul', 'pik', 'poep', 'pies', 'kak', 'tet', 'hoer', 'seks', 'dood', 'lijk']);
function variants(k) {
  const out = [];
  k.forEach((x, i) => (CONF[x] || []).forEach(y => {
    // aan het eind klinken b/d/v/z/w als p/t/f/s: dan hoor je geen verschil
    if (i === k.length - 1 && ['b', 'd', 'v', 'z', 'w', 'g', 'h'].includes(y)) return;
    if (i > 0 && y === 'h') return;
    const v = [...k]; v[i] = y; const w = v.join('');
    if (!BAD.has(w)) out.push({ w, k: v, pos: i });
  }));
  return out;
}
const recentWords = [];
function pickWords(lv, n, zw = 0) {
  let pool;
  if (zw) pool = ZWORDS[zw - 1];
  else {
    const base = lv === 1 ? WORDS[1] : lv === 2 ? [...WORDS[2], ...WORDS[2], ...WORDS[1]] : [...WORDS[3], ...WORDS[3], ...WORDS[2]];
    pool = base.filter(magWoord);
    // te weinig woorden met de letters van de slinger: vul aan met andere niveaus, en anders toch alles
    if (new Set(pool.map(o => o.w)).size < n) pool = [...pool, ...[1, 2, 3].flatMap(l => WORDS[l]).filter(magWoord)];
    if (new Set(pool.map(o => o.w)).size < Math.min(n, 4)) pool = base;
  }
  const out = [];
  for (const cand of shuffle([...pool])) {
    if (out.length >= n) break;
    if (out.some(o => o.w === cand.w) || recentWords.includes(cand.w)) continue;
    out.push(cand);
  }
  for (const cand of shuffle([...pool])) { if (out.length >= n) break; if (!out.some(o => o.w === cand.w)) out.push(cand); }
  while (out.length < n) out.push(pool[out.length % pool.length]);
  for (const o of out) { recentWords.push(o.w); if (recentWords.length > 14) recentWords.shift(); }
  return out;
}
const clipBuf = {};
let clipsLoading = null;
function loadClips() {
  const c = audio(); if (!c || clipsLoading) return clipsLoading;
  const files = [...BASIS_CLIPS, ...WS.flatMap(x => ['ws_' + x.id, 'wu_' + x.id])];
  clipsLoading = Promise.all(files.map(f => fetch('stem/' + f + '.mp3').then(r => r.arrayBuffer())
    .then(b => new Promise((res) => c.decodeAudioData(b, (d) => { clipBuf[f] = d; res(); }, () => res()))).catch(() => {})));
  return clipsLoading;
}
function speechParts(text) {
  const parts = [];
  for (const p of text.replace(/<[^>]+>/g, '').split(/(\d+)|\|/)) {
    if (p === undefined) continue;
    if (/^\d+$/.test(p)) { parts.push(CLIPS['#' + Number(p)] || null); continue; }
    const k = clipKey(p); if (!k) continue;
    parts.push(CLIPS[k] || null);
  }
  return parts;
}
let voiceSrcs = [], voiceGain = null;
function stopSpeech() {
  speakId++; speechEnd = 0; speechLoading = false;
  for (const s of voiceSrcs) { try { s.stop(); } catch (e) {} }
  voiceSrcs = [];
  if (window.speechSynthesis) speechSynthesis.cancel();
}
let nlVoice = null;
function pickVoice() {
  const vs = window.speechSynthesis ? speechSynthesis.getVoices() : [];
  nlVoice = vs.find(v => /^nl(-|_)NL/i.test(v.lang)) || vs.find(v => /^nl/i.test(v.lang)) || null;
}
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speakDevice(text) {
  if (!window.speechSynthesis) return;
  try {
    const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g, '').replace(/\|/g, ' '));
    u.lang = 'nl-NL'; if (nlVoice) u.voice = nlVoice; u.rate = 0.9;
    speechSynthesis.speak(u);
  } catch (e) {}
}
const clipLoad = {};
function loadClip(f) {
  const c = audio(); if (!c) return Promise.resolve();
  if (clipBuf[f]) return Promise.resolve();
  return clipLoad[f] || (clipLoad[f] = fetch('stem/' + f + '.mp3').then(r => r.arrayBuffer())
    .then(b => new Promise((res) => c.decodeAudioData(b, (d) => { clipBuf[f] = d; res(); }, () => res()))).catch(() => {}));
}
let speakId = 0, speechEnd = 0, speechLoading = false;
/* wacht tot Bram is uitgesproken (minstens minS, hoogstens maxS seconden) */
async function waitSpeech(minS = 0, maxS = 14) {
  const t0 = performance.now();
  if (minS) await wait(minS);
  while (performance.now() - t0 < maxS * 1000 && (speechLoading || performance.now() < speechEnd || (window.speechSynthesis && speechSynthesis.speaking))) await wait(.1);
}
async function speak(text) {
  if (settings.voice !== 'on') return;
  stopSpeech();
  const my = ++speakId;
  const c = audio();
  const parts = speechParts(text);
  if (!c || !parts.length || parts.some(f => !f)) { if (parts.some(f => !f)) console.warn('Geen fragment voor:', text); speakDevice(text); return; }
  const missing = parts.filter(f => !clipBuf[f]);
  if (missing.length) {
    speechLoading = true;
    await Promise.race([Promise.all(missing.map(loadClip)), new Promise(r => setTimeout(r, 2500))]);
    speechLoading = false;
    if (my !== speakId) return;
    if (parts.some(f => !clipBuf[f])) { speakDevice(text); return; }
  }
  if (!voiceGain) { voiceGain = c.createGain(); voiceGain.gain.value = 1.0; voiceGain.connect(c.destination); }
  let t = c.currentTime + .05;
  for (const f of parts) {
    const s = c.createBufferSource(); s.buffer = clipBuf[f]; s.connect(voiceGain); s.start(t);
    voiceSrcs.push(s); t += clipBuf[f].duration + (f[0] === 'n' ? .12 : .08);
  }
  speechEnd = performance.now() + (t - c.currentTime) * 1000;
}
window.__speechParts = speechParts;
window.__audio = () => ({ state: actx && actx.state, clips: Object.keys(clipBuf).length, sfx: Object.keys(sfxBuf).length, motor: !!motor });
window.__checkSpeech = () => { const miss = new Set(); const chk = (t) => { if (speechParts(t).some(x => !x)) miss.add(t); };
  for (let k = 0; k < 400; k++) for (const ty in TYPES) for (let lv = 1; lv <= maxNiv(ty); lv++) { const t = bouwTask(ty, lv); if (ty === 'lezen') { t.words.forEach(w => { chk('Zoek het woord: ' + w.w); t.word = w; chk(uitlegFor(t).say); }); continue; } chk(t.say); if (t.tekst) t.qi = 0; chk(uitlegFor(t).say); }
  for (const k in PHRASES) if (/^(l|w|t|n|a)[a-z]0$/.test(k)) chk(PHRASES[k]);
  return [...miss]; };

/* ---------------- Geluid (procedureel) ---------------- */
let actx = null;
function audio() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return actx; }
/* Telefoons: geluid mag pas na een tik starten, en iPhones zetten webgeluid stil met de stilknop.
   Daarom: bij elke tik de audio vrijgeven, een stil buffertje afspelen en (waar het kan) de
   audiosessie op 'afspelen' zetten, zodat het geluid ook klinkt als de stilknop aan staat. */
let silentEl = null;
function unlockAudio() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  const c = audio(); if (!c) return;
  if (c.state !== 'running') { try { c.resume(); } catch (e) {} }
  try { const b = c.createBuffer(1, 1, 22050); const s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0); } catch (e) {}
  if (!silentEl) {
    // een html-audio-element dat stil afspeelt schakelt oudere iPhones naar de 'media'-stand
    silentEl = new Audio('geluid/stil.mp3'); silentEl.loop = true; silentEl.volume = 0.01; silentEl.setAttribute('playsinline', '');
    const pr = silentEl.play(); if (pr && pr.catch) pr.catch(() => {});
  }
}
['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => window.addEventListener(ev, () => { if (!actx || actx.state !== 'running') unlockAudio(); }, { capture: true, passive: true }));
document.addEventListener('visibilitychange', () => { if (!document.hidden && actx && actx.state !== 'running') { try { actx.resume(); } catch (e) {} } });
/* Ontworpen geluiden (map geluid/): elke soort heeft een paar varianten, zodat herhaling niet opvalt. */
const SFX_FILES = { tik: 4, scheppen: 4, zand_storten: 4, plof: 4, hydrauliek: 3, pieper: 1, goed: 1, oeps: 1, klaar: 1 };
const sfxBuf = {}; let sfxLoading = null, sfxGain = null, motor = null;
function loadSfx() {
  const c = audio(); if (!c || sfxLoading) return sfxLoading;
  const jobs = [];
  const get = (url) => fetch(url).then(r => r.arrayBuffer()).then(b => new Promise(res => c.decodeAudioData(b, res, () => res(null)))).catch(() => null);
  for (const [k, n] of Object.entries(SFX_FILES)) for (let i = 1; i <= n; i++)
    jobs.push(get(`geluid/${k}_0${i}.mp3`).then(d => { if (d) (sfxBuf[k] = sfxBuf[k] || []).push(d); }));
  jobs.push(get('geluid/motor_01.wav').then(d => { if (d) sfxBuf.motor = [d]; }));
  sfxLoading = Promise.all(jobs).then(startMotor);
  return sfxLoading;
}
function sfxOut() { const c = audio(); if (!sfxGain) { sfxGain = c.createGain(); sfxGain.connect(c.destination); } sfxGain.gain.value = settings.sound ? 1 : 0; return sfxGain; }
let lastVar = {};
function play(name, vol = 1, rate = 1) {
  const c = audio(); const list = sfxBuf[name]; if (!c || !list || !settings.sound) return;
  let i = Math.floor(Math.random() * list.length); if (list.length > 1 && i === lastVar[name]) i = (i + 1) % list.length; lastVar[name] = i;
  const src = c.createBufferSource(); src.buffer = list[i]; src.playbackRate.value = rate;
  const g = c.createGain(); g.gain.value = vol; src.connect(g).connect(sfxOut()); src.start();
}
const MOTOR_IDLE = 0, MOTOR_REV = .6; // stil als er niets rijdt
function startMotor() {
  const c = audio(); if (!c || motor || !sfxBuf.motor) return;
  const src = c.createBufferSource(); src.buffer = sfxBuf.motor[0]; src.loop = true;
  const g = c.createGain(); g.gain.value = 0; src.connect(g).connect(sfxOut()); src.start();
  motor = { src, g };
}
function rev(dur, reverse) {
  const c = audio(); if (c && !motor) startMotor(); if (!c || !motor) return; const t = c.currentTime;
  const r = motor.src.playbackRate, g = motor.g.gain;
  r.cancelScheduledValues(t); g.cancelScheduledValues(t);
  r.setTargetAtTime(reverse ? 1.25 : 1.45, t, .08); g.setTargetAtTime(MOTOR_REV, t, .06);
  r.setTargetAtTime(1, t + dur, .25); g.setTargetAtTime(MOTOR_IDLE, t + dur, .12);
}
const sfx = {
  tap: () => play('tik', .9),
  engine: (dur = .5, reverse = false) => { rev(dur, reverse); },
  scoop: () => play('scheppen', .9),
  pour: () => play('zand_storten', 1),
  plop: () => play('plof', .8),
  hydraulic: () => play('hydrauliek', .7),
  beep: () => play('pieper', .7),
  good: () => play('goed', .9),
  oops: () => play('oeps', .8),
  fanfare: () => play('klaar', 1),
};


/* ---------------- Three.js basis ---------------- */
const container = $('scene');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#BFE6FF');
scene.fog = new THREE.Fog('#BFE6FF', 38, 80);

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
const camState = { tx: 1.8, ty: 0.6, tz: 0, az: 0.12, el: 0.62, dist: 17, wide: 1, pwide: 1, pfree: 0 };
const camGoal = { ...camState };

scene.add(new THREE.HemisphereLight('#ffffff', '#8a7a55', 1.1));
const sun = new THREE.DirectionalLight('#fff3d6', 2.2);
sun.position.set(-10, 18, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 60 });
sun.shadow.bias = -0.0008;
scene.add(sun); scene.add(sun.target);

const M = (color, rough = .75, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
const mat = {
  yellow: M('#FFC61A', .45), yellowD: M('#E0A400', .5), black: M('#1d1d1d', .8), grey: M('#5b6168', .6, .2),
  glass: M('#2b3a4a', .2, .3), sand: M('#E9B96E', .95), sandD: M('#D9A458', .95), grass: M('#7CC25A', 1),
  dirt: M('#C99A62', 1), white: M('#f4f4f4', .6), orange: M('#FF7A1A', .5), red: M('#E8483B', .5),
  asphalt: M('#3b3f45', .9), wood: M('#B07A45', .9), keet: M('#2F7DD1', .6), concrete: M('#c9c9c4', .9),
  ghost: new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55 }),
  roof: M('#C0453A', .8), wall: M('#F3E2C3', .9),
};
function box(w, h, d, m, x = 0, y = 0, z = 0, parent) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true;
  if (parent) parent.add(mesh); return mesh;
}
function cyl(rt, rb, h, m, seg = 20) { const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); c.castShadow = true; c.receiveShadow = true; return c; }
function wheel(parent, x, y, z, r = .5, w = .4, asX = false) {
  const g = new THREE.Group();
  const rot = (m) => { if (asX) m.rotation.z = Math.PI / 2; else m.rotation.x = Math.PI / 2; };   // asX: as dwars op een wagen die in z-richting rijdt
  const t = cyl(r, r, w, mat.black, 22); rot(t); g.add(t);
  const hub = cyl(r * .5, r * .5, w + .02, mat.yellowD, 16); rot(hub); g.add(hub);
  g.position.set(x, y, z); parent.add(g); return g;
}

/* Grond */
const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), mat.grass);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const site = new THREE.Mesh(new THREE.PlaneGeometry(17, 13), mat.dirt);
site.rotation.x = -Math.PI / 2; site.position.set(1, .01, -.5); site.receiveShadow = true; scene.add(site);

/* Zandberg */
const zandberg = new THREE.Group();
{
  const g = new THREE.SphereGeometry(2.4, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y * .75 + Math.sin(p.getX(i) * 3) * .05); }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat.sand); m.castShadow = true; m.receiveShadow = true; zandberg.add(m);
  const m2 = new THREE.Mesh(new THREE.SphereGeometry(1.3, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat.sandD);
  m2.position.set(1.6, 0, .8); m2.scale.y = .7; m2.castShadow = true; zandberg.add(m2);
}
zandberg.position.set(-2.2, 0, -6.2); scene.add(zandberg);

/* Bouwhekken */
function bouwhek(x, z, ry = 0) {
  const g = new THREE.Group();
  for (const sx of [-1.1, 1.1]) { box(.45, .18, .3, mat.concrete, sx, .09, 0, g); box(.06, 1.6, .06, mat.grey, sx, .95, 0, g); }
  box(2.26, .06, .06, mat.grey, 0, 1.72, 0, g); box(2.26, .06, .06, mat.grey, 0, .25, 0, g);
  for (let i = -1; i <= 1; i += .2) box(.025, 1.45, .025, mat.grey, i, 1, 0, g);
  box(.7, .35, .02, mat.orange, 0, 1.15, .03, g);
  g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); return g;
}
for (let i = 0; i < 7; i++) bouwhek(-6 + i * 2.3, -7.4);
for (let i = 0; i < 5; i++) bouwhek(-7.6, -6.2 + i * 2.3 + 1, Math.PI / 2);

/* Pionnen */
function pion(x, z) {
  const g = new THREE.Group();
  box(.6, .08, .6, mat.orange, 0, .04, 0, g);
  const c = cyl(.06, .26, .8, mat.orange, 16); c.position.y = .48; g.add(c);
  const s = cyl(.15, .19, .16, mat.white, 16); s.position.y = .5; g.add(s);
  g.position.set(x, 0, z); scene.add(g); return g;
}
[[-5.5, 3.8], [-3.5, 4.3], [6.8, 4.2], [8.6, 3.6], [-6.2, 1.5]].forEach(([x, z]) => pion(x, z));

/* Bouwkeet */
{
  const k = new THREE.Group();
  box(3.6, 2.2, 2, mat.keet, 0, 1.25, 0, k);
  box(3.8, .12, 2.2, mat.white, 0, 2.4, 0, k);
  box(.9, .7, .05, mat.glass, -.8, 1.5, 1.01, k);
  box(.7, 1.5, .05, mat.white, .9, .95, 1.01, k);
  box(3.6, .15, 2, mat.grey, 0, .08, 0, k);
  // prikbord voor de woorden
  const pb = new THREE.Group();
  for (const x of [-1.05, 1.05]) { const po = cyl(.05, .05, 1.9, mat.grey, 8); po.position.set(x, .95, 0); pb.add(po); }
  box(2.3, 1.05, .08, M('#C8925A', .9), 0, 1.45, 0, pb);
  [['#ffffff', -.7], ['#FFF1A8', 0], ['#ffffff', .7]].forEach(([c, x], i) => { box(.5, .55, .02, M(c, .8), x, 1.45 + (i === 1 ? .05 : -.03), .05, pb); const pin = new THREE.Mesh(new THREE.SphereGeometry(.04, 8, 6), M(['#E8483B', '#1F5FBF', '#2FA84F'][i], .5)); pin.position.set(x, 1.68 + (i === 1 ? .05 : -.03), .07); pb.add(pin); });
  pb.position.set(0, 0, 1.75); k.add(pb);
  k.position.set(-5.3, 0, -3.6); k.rotation.y = .35; scene.add(k);
}

/* Bord (schildje) met canvas-tekst */
function makeSign() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group();
  for (const sx of [-1, 1]) { const p = cyl(.07, .07, 3.6, mat.grey, 8); p.position.set(sx, 1.8, 0); g.add(p); }
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.62), new THREE.MeshStandardMaterial({ map: tex, roughness: .6 }));
  face.position.set(0, 3.5, .05); face.castShadow = true; g.add(face);
  box(2.7, 1.72, .08, mat.black, 0, 3.5, -.02, g);
  const draw = (txt, sub = '') => {
    const c = cv.getContext('2d');
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, 512, 320);
    c.lineWidth = 22; c.strokeStyle = '#FF7A1A'; c.strokeRect(11, 11, 490, 298);
    c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const size = txt.length > 6 ? 120 : 190;
    c.font = `800 ${size}px "Baloo 2", sans-serif`;
    c.fillText(txt, 256, sub ? 145 : 168);
    if (sub) { c.font = '700 46px Andika, sans-serif'; c.fillText(sub, 256, 262); }
    tex.needsUpdate = true;
  };
  draw('');
  return { group: g, draw };
}
const sign = makeSign(); sign.group.position.set(2.6, 0, -3.3); sign.group.rotation.y = -.12; scene.add(sign.group);
const signB = makeSign(); signB.group.position.set(6.5, 0, -3.3); signB.group.rotation.y = -.2; signB.group.visible = false; scene.add(signB.group);

/* ---------------- Kiepwagen ---------------- */
const SLOT_X = [-.48, .48];
const SLOT_Z = [-1.15, -.58, 0, .58, 1.15];
function slotPos(i) { return new THREE.Vector3(SLOT_X[i % 2], .42, SLOT_Z[Math.floor(i / 2)]); }
const pileGeo = new THREE.SphereGeometry(.3, 14, 10); 
/* Zeil: dekt de hoopjes af, alleen het getal staat erop (hulp 'half') */
function makeTarp(w, d) {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 410;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const side = M('#2E7D4F', .9);
  const top = new THREE.MeshStandardMaterial({ map: tex, roughness: .9 });
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, .08, d), [side, side, top, side, side, side]);
  m.castShadow = true; g.add(m);
  const draw = (txt) => {
    const c = cv.getContext('2d');
    c.fillStyle = '#2E7D4F'; c.fillRect(0, 0, 256, 410);
    c.strokeStyle = '#1f5c39'; c.lineWidth = 6;
    for (let y = 30; y < 410; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y + 10); c.stroke(); }
    c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(38, 115, 180, 180, 30); c.fill();
    c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `800 ${String(txt).length > 2 ? 90 : 130}px "Baloo 2", sans-serif`; c.fillText(String(txt), 128, 212);
    tex.needsUpdate = true;
  };
  g.visible = false;
  return { group: g, draw, show(txt) { draw(txt); g.visible = true; g.position.y = .9; }, hide() { g.visible = false; } };
}
async function liftTarp(tr) {
  if (!tr.group.visible) return;
  sfx.tap();
  await tween(tr.group.position, { y: 2.4 }, .45);
  tr.hide(); tr.group.position.y = .9;
}
function makeTruck() {
  const g = new THREE.Group();
  box(2.1, .35, 5.4, mat.grey, 0, .75, -.3, g);           // chassis
  const cab = new THREE.Group(); g.add(cab);
  box(2.1, 1.5, 1.4, mat.yellow, 0, 1.7, -2.4, cab);
  box(1.9, .7, .05, mat.glass, 0, 2.05, -1.68, cab);     // ruit achter
  box(1.9, .7, .05, mat.glass, 0, 2.05, -3.12, cab);
  box(.05, .6, 1.1, mat.glass, 1.06, 2.05, -2.4, cab); box(.05, .6, 1.1, mat.glass, -1.06, 2.05, -2.4, cab);
  box(2.2, .25, .3, mat.black, 0, .95, -3.2, cab);        // bumper
  const light = box(.5, .2, .2, mat.orange, 0, 2.55, -2.4, cab);
  // laadbak met scharnier achteraan
  const bedPivot = new THREE.Group(); bedPivot.position.set(0, 1.0, 1.65); g.add(bedPivot);
  const bed = new THREE.Group(); bed.position.set(0, 0, -1.65); bedPivot.add(bed);
  box(2.2, .14, 3.3, mat.yellowD, 0, .07, 0, bed);
  box(.12, .8, 3.3, mat.yellow, 1.04, .45, 0, bed); box(.12, .8, 3.3, mat.yellow, -1.04, .45, 0, bed);
  box(2.2, .8, .12, mat.yellow, 0, .45, -1.6, bed); box(2.2, .9, .12, mat.yellow, 0, .5, 1.6, bed);
  // vakjes: dunne lijn tussen 5 en 5
  box(.03, .02, 3.1, mat.black, 0, .15, 0, bed);
  for (const [x, z] of [[-.75, -2.4], [.75, -2.4], [-.75, -.2], [.75, -.2], [-.75, .9], [.75, .9]]) wheel(g, x * 1.25, .5, z, .5, .45, true);
  const piles = new THREE.Group(); bed.add(piles);
  const ghosts = new THREE.Group(); bed.add(ghosts);
  const tarp = makeTarp(2.0, 3.2); tarp.group.position.set(0, .9, 0); bed.add(tarp.group);
  return { group: g, bedPivot, bed, piles, ghosts, light, tarp };
}
const truckA = makeTruck(); truckA.group.position.set(2.6, 0, .6); scene.add(truckA.group);
const truckB = makeTruck(); truckB.group.position.set(6.5, 0, .6); scene.add(truckB.group);

function setPiles(truck, n, matSand = mat.sand) {
  truck.piles.clear();
  for (let i = 0; i < n; i++) addPile(truck, i, matSand);
}
function addPile(truck, i, m = mat.sand) {
  const p = new THREE.Mesh(pileGeo, m); p.scale.set(1, .7, 1);
  p.position.copy(slotPos(i)); p.castShadow = true; truck.piles.add(p); return p;
}
function setGhosts(truck, from, to) {
  truck.ghosts.clear();
  for (let i = from; i < to; i++) {
    const r = new THREE.Mesh(new THREE.RingGeometry(.2, .28, 20), mat.ghost);
    r.rotation.x = -Math.PI / 2; r.position.copy(slotPos(i)); r.position.y = .16; truck.ghosts.add(r);
  }
}

/* ---------------- Shovel ---------------- */
function makeLoader() {
  const g = new THREE.Group();
  box(2.4, .9, 1.3, mat.yellow, -.1, 1.0, 0, g);
  box(1.0, .5, 1.3, mat.yellowD, -1.05, 1.65, 0, g);   // motorkap achter
  const cab = new THREE.Group(); g.add(cab);
  box(1.1, 1.1, 1.15, mat.yellow, .15, 2.0, 0, cab);
  box(.05, .75, .95, mat.glass, .71, 2.05, 0, cab);
  box(.9, .75, .05, mat.glass, .15, 2.05, .58, cab); box(.9, .75, .05, mat.glass, .15, 2.05, -.58, cab);
  box(1.25, .1, 1.3, mat.black, .15, 2.6, 0, cab);
  box(.25, .2, .25, mat.orange, .15, 2.75, 0, cab);
  box(.15, .5, .15, mat.black, -1.3, 2.1, .35, g);      // uitlaat
  const wheels = [];
  for (const x of [-.75, .8]) for (const z of [-.75, .75]) wheels.push(wheel(g, x, .55, z, .58, .42));
  const arm = new THREE.Group(); arm.position.set(.75, 1.35, 0); g.add(arm);
  box(1.9, .18, .18, mat.yellowD, .95, 0, .55, arm); box(1.9, .18, .18, mat.yellowD, .95, 0, -.55, arm);
  box(.18, .18, 1.1, mat.yellowD, .55, 0, 0, arm);
  const bucket = new THREE.Group(); bucket.position.set(1.85, 0, 0); arm.add(bucket);
  box(.08, .7, 1.6, mat.grey, .25, -.05, 0, bucket);         // achterkant
  box(.75, .08, 1.6, mat.grey, .6, -.4, 0, bucket);          // bodem
  box(.6, .6, .08, mat.grey, .5, -.1, .8, bucket); box(.6, .6, .08, mat.grey, .5, -.1, -.8, bucket);
  const load = new THREE.Mesh(new THREE.SphereGeometry(.42, 12, 8), mat.sand);
  load.scale.set(1, .6, 1.3); load.position.set(.55, -.2, 0); load.visible = false; bucket.add(load);
  return { group: g, arm, bucket, load, wheels };
}
const loader = makeLoader(); scene.add(loader.group);
const ARM_DOWN = -.62, ARM_UP = .95, BUCKET_REST = .62, BUCKET_DUMP = -1.1;
const HOME = { x: -2.4, z: 2.4, ry: Math.PI / 2 };
loader.group.position.set(HOME.x, 0, HOME.z); loader.group.rotation.y = HOME.ry;
loader.arm.rotation.z = ARM_DOWN; loader.bucket.rotation.z = BUCKET_REST - ARM_DOWN;


/* ---------------- Letterblokken (canvas-texturen) ---------------- */
const texCache = {};
function blockTex(txt, bg, w = 256, h = 256, wood = true) {
  const key = [txt, bg, w, h].join('|'); if (texCache[key]) return texCache[key];
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  if (wood) { c.strokeStyle = 'rgba(120,70,20,.16)'; c.lineWidth = 6; for (let y = 30; y < h; y += 46) { c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y - 12, w * .65, y + 12, w, y - 4); c.stroke(); } }
  else { c.fillStyle = 'rgba(0,0,0,.06)'; for (let i = 0; i < 60; i++) c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
  c.strokeStyle = wood ? 'rgba(90,50,10,.55)' : 'rgba(60,60,60,.5)'; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12);
  if (txt) {
    c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let size = Math.min(h * .66, w * 1.5 / Math.max(1, txt.length));
    c.font = `700 ${size}px Andika, sans-serif`;
    while (c.measureText(txt).width > w * .86) { size -= 4; c.font = `700 ${size}px Andika, sans-serif`; }
    c.fillText(txt, w / 2, h * .54);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache[key] = t; return t;
}
const WOOD = '#F4C67A', WOOD_OK = '#9FDB8A';
const blockGeo = new THREE.BoxGeometry(.86, .86, .86);
const woodSide = M('#E2AE5E', .8), woodSideOk = M('#86C96F', .8);
function letterBlock(txt, ok = false) {
  const face = new THREE.MeshStandardMaterial({ map: blockTex(txt, ok ? WOOD_OK : WOOD), roughness: .75 });
  const side = ok ? woodSideOk : woodSide;
  const m = new THREE.Mesh(blockGeo, [side, side, face, side, face, side]);
  m.castShadow = true; m.receiveShadow = true; m.userData.txt = txt; return m;
}

/* ---------------- Minigraver-terrein ---------------- */
const GA = new THREE.Vector3(-15, 0, 0);
const GPOS = new THREE.Vector3(GA.x, 0, GA.z - 2.0);
const PILE = new THREE.Vector3(GA.x - 3.5, 0, GA.z - .4);
const TRENCH_Z = GA.z + 1.6;
{
  const p = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), mat.dirt); p.rotation.x = -Math.PI / 2; p.position.set(GA.x, .01, GA.z - .3); p.receiveShadow = true; scene.add(p);
  const tr = new THREE.Mesh(new THREE.BoxGeometry(6.8, .04, 1.5), M('#7a5434', .95)); tr.position.set(GA.x, .02, TRENCH_Z); tr.receiveShadow = true; scene.add(tr);
  for (let i = 0; i < 5; i++) bouwhek(GA.x - 4.6 + i * 2.3, GA.z - 5.3);
  pion(GA.x - 4.2, GA.z + 3.2); pion(GA.x + 4.2, GA.z + 3.0); pion(GA.x + 4.6, GA.z - 1);
  // stapel lege blokken
  [[-.45, 0, -.45], [.45, 0, -.45], [-.45, 0, .45], [.45, 0, .45]].forEach(([x, y, z]) => { const b = letterBlock(''); b.position.set(PILE.x + x, .43, PILE.z + z); scene.add(b); });
}
function makeGraver() {
  const g = new THREE.Group();
  for (const sx of [-.62, .62]) { box(.42, .46, 2.0, mat.black, sx, .23, 0, g); box(.44, .1, 1.5, mat.grey, sx, .47, 0, g); }
  box(1.2, .2, 1.2, mat.grey, 0, .5, 0, g);
  box(1.8, .36, .12, mat.yellowD, 0, .24, 1.15, g);
  const turret = new THREE.Group(); turret.position.y = .6; g.add(turret);
  box(1.5, .3, 1.6, mat.yellow, 0, .15, 0, turret);
  box(1.4, .5, .5, mat.yellowD, 0, .5, -.62, turret);
  box(.85, 1.1, .9, mat.yellow, -.32, .85, .05, turret);
  box(.87, .55, .7, mat.glass, -.32, 1.0, .12, turret);
  box(.95, .08, 1.0, mat.black, -.32, 1.44, .05, turret);
  const bc = cyl(.1, .1, .18, mat.orange, 10); bc.position.set(-.32, 1.56, .05); turret.add(bc);
  const boom = new THREE.Group(); boom.position.set(.32, .55, .5); turret.add(boom);
  box(.22, .26, G_L1, mat.yellow, 0, 0, G_L1 / 2, boom);
  const stick = new THREE.Group(); stick.position.set(0, 0, G_L1); boom.add(stick);
  box(.18, .2, G_L2, mat.yellowD, 0, 0, G_L2 / 2, stick);
  const bucket = new THREE.Group(); bucket.position.set(0, 0, G_L2); stick.add(bucket);
  box(.55, .1, .5, mat.grey, 0, -.3, .05, bucket); box(.55, .32, .08, mat.grey, 0, -.14, -.2, bucket);
  box(.06, .3, .45, mat.grey, -.27, -.17, .03, bucket); box(.06, .3, .45, mat.grey, .27, -.17, .03, bucket);
  g.position.copy(GPOS); scene.add(g);
  return { g, turret, boom, stick, bucket };
}
const G_L1 = 2.3, G_L2 = 1.8, G_SIDE = .32, G_PIV_Y = 1.15, G_PIV_F = .5, G_HANG = .62;
const graver = makeGraver();
const gPose = { a: 0, r: 2.9, y: 1.9 };
let gCarried = null;
const _v = new THREE.Vector3();
function applyGraver() {
  const tx = Math.sin(gPose.a) * gPose.r, tz = Math.cos(gPose.a) * gPose.r;
  const r = Math.max(G_SIDE + .05, Math.hypot(tx, tz));
  const b = Math.sqrt(r * r - G_SIDE * G_SIDE);
  graver.turret.rotation.y = Math.atan2(tx, tz) - Math.atan2(G_SIDE, b);
  const d = b - G_PIV_F, h = gPose.y - G_PIV_Y;
  let D = Math.hypot(d, h); D = Math.min(G_L1 + G_L2 - .02, Math.max(Math.abs(G_L1 - G_L2) + .05, D));
  const base = Math.atan2(h, d);
  const a1 = base + Math.acos(Math.min(1, (G_L1 * G_L1 + D * D - G_L2 * G_L2) / (2 * G_L1 * D)));
  const E = Math.acos(Math.min(1, (G_L1 * G_L1 + G_L2 * G_L2 - D * D) / (2 * G_L1 * G_L2)));
  const a2 = a1 - (Math.PI - E);
  graver.boom.rotation.x = -a1; graver.stick.rotation.x = -(a2 - a1); graver.bucket.rotation.x = a2;
  if (gCarried) {
    graver.bucket.getWorldPosition(_v);
    gCarried.position.set(_v.x, _v.y - G_HANG, _v.z); gCarried.rotation.y = graver.turret.rotation.y;
  }
}
const polarG = (p) => { const dx = p.x - GPOS.x, dz = p.z - GPOS.z; return { a: Math.atan2(dx, dz), r: Math.hypot(dx, dz) }; };
function slotWorld(i, n) { return new THREE.Vector3(GA.x + (i - (n - 1) / 2) * 1.12, .43, TRENCH_Z); }
const slotMarks = [];
function buildSlots(n) {
  for (const m of slotMarks) scene.remove(m); slotMarks.length = 0;
  for (let i = 0; i < n; i++) {
    const p = slotWorld(i, n);
    const m = box(.98, .03, .98, M('#F3E2C3', .9), p.x, .05, p.z); m.castShadow = false; scene.add(m); slotMarks.push(m);
  }
}
async function graverPlace(txt, i, n, sp = 1) {
  const pk = polarG(PILE), sl = polarG(slotWorld(i, n));
  sfx.hydraulic();
  await tween(gPose, { a: pk.a, r: pk.r, y: 2.7 }, .32 * sp);
  await tween(gPose, { y: .86 + .43 + G_HANG }, .16 * sp);
  const blk = letterBlock(txt); scene.add(blk); gCarried = blk; applyGraver(); sfx.tap();
  await tween(gPose, { y: 2.6 }, .16 * sp);
  await tween(gPose, { a: sl.a, r: sl.r, y: 2.2 }, .36 * sp);
  await tween(gPose, { y: .43 + G_HANG }, .16 * sp);
  gCarried = null; const p = slotWorld(i, n); blk.position.copy(p); blk.rotation.y = 0;
  sfx.plop(); dust(p.clone().setY(.15), 3);
  await tween(gPose, { y: 1.9, r: Math.max(2.9, sl.r - .7) }, .2 * sp);
  return blk;
}
function popBlock(blk) {
  if (!blk) return;
  tween(blk.position, { y: blk.position.y + .9 }, .25);
  tween(blk.scale, { x: .01, y: .01, z: .01 }, .3, () => scene.remove(blk), false, .1);
}

/* ---------------- Kraan-terrein ---------------- */
const KA = new THREE.Vector3(-31, 0, -1);
const MAST = new THREE.Vector3(KA.x - 3.4, 0, KA.z - 1.4);
const MAST_H = 10.5, JIB = 9.2, SLEW_Y = .6 + MAST_H, TROLLEY_Y = SLEW_Y + .2;
const PALLET = new THREE.Vector3(KA.x + 1.0, 0, KA.z + 2.6);
const BLD = { x0: KA.x - .2, z: KA.z - 2.6, cols: 5, w: 1.12, h: .82 };
function latticeMat(rx, ry) {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const c = cv.getContext('2d');
  c.strokeStyle = '#FFC61A'; c.lineWidth = 8; c.strokeRect(4, 4, 56, 56); c.lineWidth = 6; c.beginPath(); c.moveTo(4, 60); c.lineTo(60, 4); c.stroke();
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide, roughness: .55 });
}
{
  const p = new THREE.Mesh(new THREE.PlaneGeometry(14, 11), mat.dirt); p.rotation.x = -Math.PI / 2; p.position.set(KA.x - .5, .01, KA.z); p.receiveShadow = true; scene.add(p);
  box(BLD.cols * BLD.w + .6, .16, 1.5, mat.concrete, BLD.x0 + (BLD.cols - 1) * BLD.w / 2, .08, BLD.z, scene);
  const pal = new THREE.Group(); pal.position.copy(PALLET); scene.add(pal);
  box(1.4, .06, 1.2, mat.wood, 0, .15, 0, pal); for (const x of [-.55, 0, .55]) box(.18, .12, 1.2, mat.wood, x, .06, 0, pal);
  for (let i = 0; i < 5; i++) bouwhek(KA.x - 6 + i * 2.3, KA.z - 5.2);
  pion(KA.x + 3.4, KA.z + 3.4); pion(KA.x - 5.6, KA.z + 3.2);
}
function makeKraan() {
  const g = new THREE.Group(); g.position.copy(MAST); scene.add(g);
  box(2.2, .6, 2.2, mat.concrete, 0, .3, 0, g);
  const mast = new THREE.Mesh(new THREE.BoxGeometry(.8, MAST_H, .8), latticeMat(1, 13)); mast.position.y = .6 + MAST_H / 2; g.add(mast);
  const slew = new THREE.Group(); slew.position.y = SLEW_Y; g.add(slew);
  box(1.1, .35, 1.1, mat.yellowD, 0, .17, 0, slew);
  box(.85, .85, .85, mat.yellow, .3, -.1, .85, slew); box(.87, .45, .6, mat.glass, .38, 0, .9, slew);
  const jib = new THREE.Mesh(new THREE.BoxGeometry(JIB, .7, .7), latticeMat(JIB / .7, 1)); jib.position.set(JIB / 2, .7, 0); slew.add(jib);
  const cj = new THREE.Mesh(new THREE.BoxGeometry(3.4, .55, .65), latticeMat(5, 1)); cj.position.set(-1.7, .62, 0); slew.add(cj);
  box(1, 1.1, .9, mat.concrete, -2.9, .2, 0, slew);
  const peak = new THREE.Mesh(new THREE.BoxGeometry(.6, 2.4, .6), latticeMat(1, 3.5)); peak.position.set(0, 2.2, 0); slew.add(peak);
  const tie = (a, b) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); const len = A.distanceTo(B);
    const c = cyl(.035, .035, len, mat.grey, 6); c.position.copy(A).add(B).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); slew.add(c); };
  tie([0, 3.4, 0], [JIB * .72, 1.05, 0]); tie([0, 3.4, 0], [-3.2, .9, 0]);
  const trolley = new THREE.Group(); trolley.position.set(5, .2, 0); slew.add(trolley); box(.6, .22, .6, mat.grey, 0, 0, 0, trolley);
  const cable = cyl(.025, .025, 1, mat.black, 6); trolley.add(cable);
  const hook = new THREE.Group(); trolley.add(hook);
  box(.42, .34, .3, mat.orange, 0, 0, 0, hook); box(.1, .22, .1, mat.grey, 0, -.26, 0, hook);
  return { g, slew, trolley, cable, hook };
}
const kraan = makeKraan();
const kPose = { th: 0, r: 5, hy: 7 };
let kCarried = null;
function applyKraan() {
  kraan.slew.rotation.y = kPose.th;
  kraan.trolley.position.x = kPose.r;
  const ly = kPose.hy - TROLLEY_Y;
  kraan.hook.position.y = ly; kraan.cable.position.y = ly / 2; kraan.cable.scale.y = Math.max(.01, -ly);
  if (kCarried) { kraan.hook.getWorldPosition(_v); kCarried.position.set(_v.x, _v.y - .75, _v.z); kCarried.rotation.y = kPose.th; }
}
const polarK = (p, th0) => { const dx = p.x - MAST.x, dz = p.z - MAST.z; let th = Math.atan2(-dz, dx);
  while (th - th0 > Math.PI) th -= Math.PI * 2; while (th - th0 < -Math.PI) th += Math.PI * 2; return { th, r: Math.hypot(dx, dz) }; };
{ const p = polarK(PALLET, 0); kPose.th = p.th; kPose.r = p.r; }
const wordGeo = new THREE.BoxGeometry(1.08, .8, 1.0);
const concSide = M('#cfcac2', .9);
function wordBlock(w) {
  const face = new THREE.MeshStandardMaterial({ map: blockTex(w || '', '#E4DFD6', 320, 240, false), roughness: .85 });
  const m = new THREE.Mesh(wordGeo, [concSide, concSide, face, concSide, face, concSide]);
  m.castShadow = true; m.receiveShadow = true; return m;
}
const buildingBlocks = [];
function bldPos(s) { const col = s % BLD.cols, fl = Math.floor(s / BLD.cols); return new THREE.Vector3(BLD.x0 + col * BLD.w, .16 + .4 + fl * BLD.h, BLD.z); }
let palletBlock = null;
function newPalletBlock(anim = true) {
  palletBlock = wordBlock(''); palletBlock.position.set(PALLET.x, .21 + .4, PALLET.z); scene.add(palletBlock);
  if (anim) { palletBlock.scale.set(.01, .01, .01); tween(palletBlock.scale, { x: 1, y: 1, z: 1 }, .35, null, true); }
}
newPalletBlock(false);
let craneBusy = Promise.resolve();
async function hoist(w) {
  await craneBusy;
  const blk = palletBlock;
  blk.material = wordBlock(w).material;
  const slot = buildingBlocks.length;
  const sp = bldPos(slot);
  const pk = polarK(PALLET, kPose.th);
  sfx.hydraulic();
  await tween(kPose, { th: pk.th, r: pk.r, hy: Math.max(kPose.hy, 3) }, .45);
  await tween(kPose, { hy: blk.position.y + .75 }, .3);
  kCarried = blk; sfx.tap();
  const top = Math.max(sp.y, bldPos(Math.max(0, slot - 1)).y) + 1.6 + .75;
  await tween(kPose, { hy: Math.min(TROLLEY_Y - 1, top) }, .4);
  const sl = polarK(sp, kPose.th);
  sfx.hydraulic();
  await tween(kPose, { th: sl.th, r: sl.r }, .55);
  await tween(kPose, { hy: sp.y + .75 }, .32);
  kCarried = null; blk.position.copy(sp); blk.rotation.y = 0; buildingBlocks.push(blk);
  sfx.plop(); dust(sp.clone().add(new THREE.Vector3(0, -.3, .5)), 3);
  newPalletBlock();
  craneBusy = tween(kPose, { hy: Math.min(TROLLEY_Y - 1, sp.y + 2.2) }, .25);
}
function resetBuilding() {
  for (const b of buildingBlocks) { dust(b.position.clone(), 1); scene.remove(b); }
  buildingBlocks.length = 0;
}

/* ---------------- Dieplader-terrein: paaltjespad en hekken (bonus rekenen) ---------------- */
const DA = new THREE.Vector3(30, 0, 0);
const LANE_Z = DA.z + .4, PATH_Z = DA.z + 3.5, POST_X0 = DA.x - 6.2, POST_DX = 2.0, N_POSTS = 6;
const postX = (i) => POST_X0 + i * POST_DX;
const matGreen = M('#2FA84F', .5), matBrick = M('#B8553A', .85);
{
  const s = new THREE.Mesh(new THREE.PlaneGeometry(22, 12), mat.dirt); s.rotation.x = -Math.PI / 2; s.position.set(DA.x, .01, DA.z); s.receiveShadow = true; scene.add(s);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(21, 2.8), mat.asphalt); road.rotation.x = -Math.PI / 2; road.position.set(DA.x, .02, LANE_Z); road.receiveShadow = true; scene.add(road);
  const line = new THREE.MeshBasicMaterial({ color: '#f4f4f4' });
  for (const dz of [-1.25, 1.25]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(21, .1), line); l.rotation.x = -Math.PI / 2; l.position.set(DA.x, .03, LANE_Z + dz); scene.add(l); }
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(12.6, 1.3), M('#E3D6BA', 1)); pad.rotation.x = -Math.PI / 2; pad.position.set(postX(2.5), .025, PATH_Z); pad.receiveShadow = true; scene.add(pad);
  for (let i = 0; i < 9; i++) bouwhek(DA.x - 9.2 + i * 2.3, DA.z - 5.2);
  pion(DA.x - 9.6, DA.z + 3.4); pion(DA.x + 6.8, DA.z + 3.8); pion(DA.x + 9.4, DA.z - 2.6);
}
/* paaltjes met getalbordje */
function makePost() {
  const g = new THREE.Group();
  const p = cyl(.11, .11, 1.1, mat.white, 12); p.position.y = .55; g.add(p);
  for (const y of [.5, .85]) { const b = cyl(.116, .116, .14, mat.red, 12); b.position.y = y; g.add(b); }
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 192;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.15, .86), new THREE.MeshStandardMaterial({ map: tex, roughness: .6 }));
  face.position.set(0, 1.62, .045); g.add(face);
  box(1.23, .94, .07, mat.black, 0, 1.62, 0, g);
  const draw = (txt, style = 'n') => {
    const c = cv.getContext('2d');
    c.fillStyle = style === 'ok' ? '#9FDB8A' : style === 'q' ? '#FFF3C4' : '#ffffff'; c.fillRect(0, 0, 256, 192);
    c.lineWidth = 14; c.strokeStyle = style === 'q' ? '#FF7A1A' : style === 'ok' ? '#2FA84F' : '#2F7DD1';
    if (style === 'q') c.setLineDash([22, 12]); c.strokeRect(7, 7, 242, 178); c.setLineDash([]);
    c.fillStyle = '#1d1d1d'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `800 ${txt.length > 2 ? 100 : 128}px "Baloo 2", sans-serif`; c.fillText(txt, 128, 104);
    tex.needsUpdate = true;
  };
  draw('');
  return { group: g, draw };
}
const posts = [];
for (let i = 0; i < N_POSTS; i++) { const p = makePost(); p.group.position.set(postX(i), 0, PATH_Z); p.group.visible = false; scene.add(p.group); posts.push(p); }
const gapMark = new THREE.Mesh(new THREE.RingGeometry(.2, .34, 24), new THREE.MeshBasicMaterial({ color: '#FF7A1A' }));
gapMark.rotation.x = -Math.PI / 2; gapMark.visible = false; scene.add(gapMark);
/* sprongbogen boven de paaltjes */
const arcs = new THREE.Group(); scene.add(arcs);
const arcMat = new THREE.MeshBasicMaterial({ color: '#2F7DD1' }), arcMatB = new THREE.MeshBasicMaterial({ color: '#E8483B' });
function labelSprite(txt, col) {
  const cv = document.createElement('canvas'); cv.width = 160; cv.height = 96; const c = cv.getContext('2d');
  c.fillStyle = '#ffffff'; c.strokeStyle = col; c.lineWidth = 8;
  c.beginPath(); c.roundRect(6, 6, 148, 84, 24); c.fill(); c.stroke();
  c.fillStyle = col; c.font = '800 64px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 80, 52);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })); s.scale.set(.8, .48, 1); return s;
}
function addArc(i, label, back) {
  const a = new THREE.Vector3(postX(i) + .2, 2.2, PATH_Z), b = new THREE.Vector3(postX(i + 1) - .2, 2.2, PATH_Z);
  const m = new THREE.Vector3((a.x + b.x) / 2, 3.05, PATH_Z);
  const curve = new THREE.QuadraticBezierCurve3(a, m, b);
  const g = new THREE.Group();
  const am = back ? arcMatB : arcMat;
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, .045, 6), am));
  const head = new THREE.Mesh(new THREE.ConeGeometry(.12, .28, 10), am);
  head.position.copy(b); head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(1).normalize()); g.add(head);
  const s = labelSprite(label, back ? '#E8483B' : '#2F7DD1'); s.position.set(m.x, 3.0, PATH_Z); g.add(s);
  arcs.add(g); g.scale.set(.01, .01, .01); tween(g.scale, { x: 1, y: 1, z: 1 }, .3, null, true);
  g.position.set(0, 0, 0);
  return g;
}
function clearArcs() { for (const g of [...arcs.children]) { arcs.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } }
/* de dieplader zelf: trekker met lage oplegger */
function makeDieplader() {
  const g = new THREE.Group();
  const blue = M('#2F7DD1', .5), white = M('#F4F4F0', .45);
  box(5.6, .2, 2.1, mat.grey, -.1, .72, 0, g);
  box(5.5, .05, 2.0, mat.wood, -.1, .845, 0, g);
  for (const z of [-1.06, 1.06]) box(5.6, .14, .06, mat.yellow, -.1, .76, z, g);
  for (let i = 0; i < 4; i++) box(.06, .3, 2.12, i % 2 ? mat.white : mat.red, -2.93, .72, -.79 + i * .53 - .0, g).scale.set(1, 1, .25);
  box(.3, .62, 2.0, mat.yellow, 2.75, 1.0, 0, g);
  box(1.2, .22, 2.0, mat.yellow, 3.25, 1.25, 0, g);
  box(3.2, .32, 1.7, mat.grey, 4.6, .62, 0, g);
  box(1.6, 1.7, 2.1, blue, 5.6, 1.65, 0, g);
  box(1.62, .1, 2.12, white, 5.6, 2.55, 0, g);
  box(.06, .75, 1.86, mat.glass, 6.42, 2.0, 0, g);
  for (const z of [-1.06, 1.06]) box(1.1, .6, .04, mat.glass, 5.75, 2.0, z, g);
  box(.08, .32, 1.7, mat.black, 6.42, 1.1, 0, g);
  box(.4, .2, 2.0, mat.black, 6.5, .62, 0, g);
  for (const z of [-.7, .7]) box(.05, .14, .3, M('#FFF6C8', .3), 6.44, .82, z, g);
  const light = new THREE.Group(); light.position.set(5.6, 2.68, 0); g.add(light);
  box(.22, .14, .22, mat.orange, 0, 0, 0, light);
  // borden 'exceptioneel transport'
  box(.04, .34, 1.4, mat.yellow, -2.97, .45, 0, g);
  const wheels = [];
  for (const x of [-1.4, -2.0, -2.6]) for (const z of [-.82, .82]) wheels.push(wheel(g, x, .32, z, .32, .34));
  for (const x of [3.8, 4.5, 5.9]) for (const z of [-.9, .9]) wheels.push(wheel(g, x, .45, z, .45, .36));
  const cargo = new THREE.Group(); cargo.position.y = .87; g.add(cargo);
  return { group: g, wheels, cargo, light, lastX: 0 };
}
const DL_HOME = DA.x - 1.5;
const dieplader = makeDieplader(); dieplader.group.position.set(DL_HOME, 0, LANE_Z); dieplader.lastX = DL_HOME; scene.add(dieplader.group);
function driveDl(x, dur) { sfx.engine(dur); return tween(dieplader.group.position, { x }, dur); }
/* lading: hekken, bundels, pionnen, bordjes, paaltjes, stenen */
const hekTex = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.strokeStyle = '#8d949b'; c.lineWidth = 3;
  for (let i = 6; i < 128; i += 14) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 128); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(128, i); c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const hekMeshMat = new THREE.MeshStandardMaterial({ map: hekTex, transparent: true, alphaTest: .3, side: THREE.DoubleSide, roughness: .5, metalness: .2 });
function packTex(col) {
  const key = 'pak' + col; if (texCache[key]) return texCache[key];
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#b9bec4'; c.fillRect(0, 0, 128, 128);
  c.strokeStyle = '#9aa1a8'; c.lineWidth = 3; for (let y = 10; y < 128; y += 12) { c.beginPath(); c.moveTo(0, y); c.lineTo(128, y); c.stroke(); }
  c.fillStyle = col; c.fillRect(0, 50, 128, 28);
  c.fillStyle = '#fff'; c.strokeStyle = '#1d1d1d'; c.lineWidth = 5; c.beginPath(); c.arc(64, 64, 34, 0, Math.PI * 2); c.fill(); c.stroke();
  c.fillStyle = '#1d1d1d'; c.font = '800 46px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('10', 64, 68);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; texCache[key] = t; return t;
}
const bordTex = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#ffffff'; c.strokeStyle = '#E8483B'; c.lineWidth = 14; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(64, 12); c.lineTo(118, 112); c.lineTo(10, 112); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#1d1d1d'; c.font = '800 64px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', 64, 80);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const bordMat = new THREE.MeshStandardMaterial({ map: bordTex, transparent: true, alphaTest: .3, side: THREE.DoubleSide, roughness: .5 });
const packSide = M('#8f969d', .5, .3);
function itemMesh(kind, variant) {
  const g = new THREE.Group();
  if (kind === 'ghost') {
    const m = new THREE.Mesh(new THREE.BoxGeometry(.42, .42, .04), mat.ghost); m.position.y = .25; g.add(m);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color: '#FF7A1A' })); e.position.copy(m.position); g.add(e);
  } else if (kind === 'hek') {
    for (const x of [-.2, .2]) { box(.12, .06, .16, mat.concrete, x, .03, 0, g); box(.03, .44, .03, mat.grey, x, .27, 0, g); }
    box(.43, .03, .03, mat.grey, 0, .48, 0, g); box(.43, .03, .03, mat.grey, 0, .08, 0, g);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(.38, .38), hekMeshMat); pl.position.y = .28; g.add(pl);
    box(.2, .1, .014, variant === 'ok' ? matGreen : mat.orange, 0, .34, .022, g);
  } else if (kind === 'pak') {
    const face = new THREE.MeshStandardMaterial({ map: packTex(variant === 'o' ? '#FF7A1A' : '#FFC61A'), roughness: .6 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(.44, .42, .5), [packSide, packSide, packSide, packSide, face, packSide]);
    m.position.y = .21; m.castShadow = m.receiveShadow = true; g.add(m);
  } else if (kind === 'pion') {
    box(.3, .04, .3, mat.orange, 0, .02, 0, g);
    const c = cyl(.03, .13, .42, mat.orange, 14); c.position.y = .25; g.add(c);
    const s = cyl(.072, .1, .08, mat.white, 14); s.position.y = .27; g.add(s);
  } else if (kind === 'bord') {
    box(.16, .04, .16, mat.concrete, 0, .02, 0, g);
    const p = cyl(.02, .02, .42, mat.grey, 8); p.position.y = .23; g.add(p);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(.42, .4), bordMat); f.position.set(0, .55, .025); g.add(f);
  } else if (kind === 'paal') {
    const p = cyl(.07, .07, .5, mat.white, 12); p.position.y = .25; g.add(p);
    for (const y of [.22, .4]) { const b = cyl(.074, .074, .07, mat.red, 12); b.position.y = y; g.add(b); }
  } else if (kind === 'steen') {
    box(.38, .3, .38, variant === 'b' ? matBrick : mat.concrete, 0, .15, 0, g);
  }
  return g;
}
const slotX = (col) => -2.45 + col * .5 + (col >= 5 ? .3 : 0);
function cargoPos(i) { const row = Math.floor(i / 10), col = i % 10; return new THREE.Vector3(slotX(col), 0, row === 0 ? .5 : -.5); }
function clearCargo() { for (const m of [...dieplader.cargo.children]) dieplader.cargo.remove(m); }
function putItem(kind, i, variant, delay = -1) {
  const m = itemMesh(kind, variant); m.position.copy(cargoPos(i)); m.userData = { kind, i };
  dieplader.cargo.add(m);
  if (delay >= 0) {
    m.position.y = 2.4; m.scale.set(.6, .6, .6);
    tween(m.position, { y: 0 }, .32, () => sfx.plop(), false, delay);
    tween(m.scale, { x: 1, y: 1, z: 1 }, .4, null, true, delay);
  }
  return m;
}
async function flyOff(m, delay = 0) {
  await tween(m.position, { y: 1.2 }, .25, () => sfx.tap(), false, delay);
  await tween(m.position, { z: -2.9, y: -.85 }, .45);
  dust(m.getWorldPosition(new THREE.Vector3()), 3); sfx.plop();
  dieplader.cargo.remove(m);
}

/* ---------------- Dorp (groeit) ---------------- */
const dorp = new THREE.Group(); dorp.position.set(13, 0, 0); scene.add(dorp);
const ROAD = [[-1.5, 4], [0.5, 4], [2.5, 4], [4.5, 4], [4.5, 2], [4.5, 0], [4.5, -2], [2.5, -2], [0.5, -2], [-1.5, -2], [-1.5, 0], [-1.5, 2]];
// bouwkavels met paaltjes en lint
{
  const lint = new THREE.MeshBasicMaterial({ color: '#E8483B' });
  for (const [x, z] of ROAD) { const s = box(.1, .5, .1, mat.wood, x - .9, .25, z - .9, dorp); }
  const tape = new THREE.Mesh(new THREE.BoxGeometry(7.6, .05, .02), lint); tape.position.set(1.5, .45, 5.1); dorp.add(tape);
  const tape2 = tape.clone(); tape2.position.set(1.5, .45, -3.1); dorp.add(tape2);
  for (const [x, z] of [[2.8, 2.3], [6.4, 4.6], [-4.4, 1]]) {   // bomen staan los van de bouwkavels
    const t = new THREE.Group();
    const stam = cyl(.12, .15, 1, mat.wood, 8); stam.position.y = .5; t.add(stam);
    const kruin = new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 0), M('#3E9B4F', .9)); kruin.position.y = 1.4; kruin.castShadow = true; t.add(kruin);
    t.position.set(x, 0, z); dorp.add(t);
  }
}
/* Wijken: elke 12 klussen is een wijk af. Wijk 0 is het eerste dorp met het plein. */
const WIJK_N = 9, WIJK_LEN = 12, WEG_MAX = WIJK_N * WIJK_LEN;
const WIJK_PLEK = [[0, 0], [4, -15], [18, -15], [4, -29], [18, -29], [4, -43], [18, -43], [-10, -29], [-10, -43]];
const wijkVan = (i) => Math.min(WIJK_N - 1, Math.floor(i / WIJK_LEN));
const wijken = WIJK_PLEK.map(([x, z], w) => { const g = new THREE.Group(); g.position.set(x, 0, z); dorp.add(g); g.visible = w === 0; return g; });
const boompje = (x, z, g, s = 1) => {
  const t = new THREE.Group(); const stam = cyl(.12, .15, 1, mat.wood, 8); stam.position.y = .5; t.add(stam);
  const kruin = new THREE.Mesh(new THREE.IcosahedronGeometry(.8, 0), M('#3E9B4F', .9)); kruin.position.y = 1.4; kruin.castShadow = true; t.add(kruin);
  t.position.set(x, 0, z); t.scale.setScalar(s); g.add(t); return t;
};
function openWijk(w) {   // de bouwkavel klaarleggen
  const g = wijken[w]; if (!w || g.userData.open) return; g.userData.open = true;
  for (const [x, z] of ROAD) box(.1, .5, .1, mat.wood, x - .9, .25, z - .9, g);
  boompje(6.7, 5.2, g); boompje(-3.9, -3.9, g, .8); boompje(-3.6, 5, g, 1.15); boompje(-3.9, 1, g, .9);
}
const WIJK_MUUR = ['', '#F3D9A4', '#F2B8A0', '#BFD8EA', '#F4CFCF', '#D9E3B0', '#E3D0EC', '#FBE8C0', '#CFE3DC'], WIJK_DAK = ['', '#2F7DD1', '#C9482F', '#8A5A33', '#5b6168', '#7A3B22', '#2F6F8F', '#B4552D', '#454b52'];
function huisje(muur, dak, x, z, g) {
  const h = new THREE.Group();
  box(1.4, 1.1, 1.2, muur, 0, .55, 0, h);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.1, .8, 4), dak); roof.position.y = 1.5; roof.rotation.y = Math.PI / 4; roof.castShadow = true; h.add(roof);
  box(.35, .6, .05, mat.wood, 0, .3, .61, h);
  h.position.set(x, 0, z); g.add(h); return h;
}
/* het bijzondere gebouw in het midden van elke nieuwe wijk (past in 3 bij 3) */
function bijzonder(w) {
  const h = new THREE.Group(), glas = M('#2b3a4a', .3), wit = M('#ffffff', .8), rood = M('#E8483B', .7), geel = M('#FFC61A', .6), blauw = M('#2F7DD1', .6), groen = M('#2FA84F', .8), baksteen = M('#B4552D', .9), daken = M(WIJK_DAK[w] || '#C9482F', .8);
  const kegel = (r, hh, m, x, y, z, n = 4, ry = Math.PI / 4) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, hh, n), m); c.position.set(x, y, z); c.rotation.y = ry; c.castShadow = true; h.add(c); return c; };
  const ramen = (n, x0, dx, y, z) => { for (let i = 0; i < n; i++) box(.32, .34, .04, glas, x0 + i * dx, y, z, h); };
  if (w === 1) {   // speeltuin: glijbaan, schommel en wip
    box(3, .04, 3, mat.sand, 0, .03, 0, h);
    box(.8, .1, .8, blauw, -.9, 1.1, -.8, h); for (const [x, z] of [[-1.25, -1.15], [-.55, -1.15], [-1.25, -.45], [-.55, -.45]]) box(.08, 1.7, .08, geel, x, .85, z, h);
    kegel(.75, .5, rood, -.9, 1.95, -.8);
    const gl = box(.5, .06, 1.7, rood, -.9, .62, .35, h); gl.rotation.x = .72;
    box(1.7, .08, .08, blauw, .7, 1.4, -.7, h); for (const x of [-.15, 1.55]) for (const r of [-.3, .3]) { const b = box(.08, 1.5, .08, blauw, x, .7, -.7 + r, h); b.rotation.x = r > 0 ? -.4 : .4; }
    for (const x of [.35, 1.05]) { box(.03, .9, .03, mat.grey, x, .95, -.7, h); box(.4, .05, .22, geel, x, .5, -.7, h); }
    box(.12, .3, .12, mat.grey, .8, .15, .9, h); const wip = box(1.6, .08, .22, groen, .8, .36, .9, h); wip.rotation.z = .2;
  } else if (w === 2) {   // school
    box(2.8, 1.2, 1.4, baksteen, 0, .6, -.3, h); box(2.95, .14, 1.55, daken, 0, 1.26, -.3, h);
    box(.8, 1.9, .5, baksteen, 0, .95, .3, h); kegel(.62, .55, daken, 0, 2.15, .3); const kl = cyl(.24, .24, .06, wit, 20); kl.rotation.x = Math.PI / 2; kl.position.set(0, 1.55, .58); h.add(kl);
    box(.03, .17, .03, mat.black, 0, 1.6, .62, h); box(.42, .62, .05, blauw, 0, .31, .57, h); ramen(2, -1.1, .45, .7, .42); ramen(2, .65, .45, .7, .42);
    for (let i = 0; i < 4; i++) box(.3, .01, .3, i % 2 ? geel : wit, -.8 + i * .32, .03, 1.1, h);
  } else if (w === 3) {   // winkel
    box(2.4, 1.3, 1.6, M('#F6E7C8', .9), 0, .65, -.3, h); box(2.5, .5, .12, blauw, 0, 1.5, .48, h); box(2.5, .12, 1.7, daken, 0, 1.36, -.3, h);
    for (let i = 0; i < 6; i++) { const a = box(.4, .06, .6, i % 2 ? wit : rood, -1 + i * .4, 1.12, .78, h); a.rotation.x = .35; }
    box(1.2, .6, .05, glas, -.45, .6, .52, h); box(.42, .85, .05, mat.wood, .75, .42, .52, h);
    for (const [x, m] of [[-.9, rood], [-.4, geel], [.1, groen]]) { box(.4, .22, .34, mat.wood, x, .11, 1.05, h); for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), m); b.position.set(x - .11 + i * .11, .26, 1.05); h.add(b); } }
  } else if (w === 4) {   // brandweerkazerne
    box(2.8, 1.5, 1.5, M('#D7402F', .85), 0, .75, -.5, h); box(2.9, .14, 1.6, wit, 0, 1.55, -.5, h); box(.6, 2.6, .6, M('#D7402F', .85), 1.1, 1.3, -.9, h); kegel(.5, .5, daken, 1.1, 2.85, -.9);
    for (const x of [-.75, .25]) { box(.8, 1.05, .05, wit, x, .53, .27, h); for (let i = 0; i < 3; i++) box(.7, .04, .06, mat.grey, x, .3 + i * .28, .28, h); }
    box(.6, .42, 1.1, rood, -.75, .4, 1.0, h); box(.5, .22, .05, glas, -.75, .5, 1.56, h); box(.3, .07, .12, blauw, -.75, .66, 1.35, h); const la = box(.2, .05, 1.0, wit, -.75, .66, .8, h); la.rotation.x = -.06;
    for (const [x, z] of [[-1.04, .7], [-.46, .7], [-1.04, 1.35], [-.46, 1.35]]) { const b = cyl(.15, .15, .08, mat.black, 12); b.rotation.z = Math.PI / 2; b.position.set(x, .15, z); h.add(b); }
  } else if (w === 5) {   // boerderij
    box(1.7, 1.1, 2.0, M('#A8432E', .9), -.4, .55, -.3, h); const d1 = box(1.25, .1, 2.2, daken, -.88, 1.42, -.3, h); d1.rotation.z = .62; const d2 = box(1.25, .1, 2.2, daken, .08, 1.42, -.3, h); d2.rotation.z = -.62;
    box(.7, .8, .05, wit, -.4, .4, .72, h); const si = cyl(.4, .4, 1.9, M('#c9ced3', .5, .3), 18); si.position.set(1.05, .95, -.7); h.add(si); const kop = new THREE.Mesh(new THREE.SphereGeometry(.4, 16, 8), mat.grey); kop.position.set(1.05, 1.9, -.7); h.add(kop);
    for (const [x, z] of [[.8, .9], [1.3, 1.1]]) { box(.4, .26, .22, wit, x, .3, z, h); box(.16, .18, .18, mat.black, x + .27, .38, z, h); for (const a of [-.13, .13]) box(.06, .2, .16, mat.black, x + a, .1, z, h); }
    for (let i = 0; i < 6; i++) box(.05, .35, .05, mat.wood, .4 + i * .25, .17, 1.5, h); box(1.35, .05, .05, mat.wood, 1.02, .28, 1.5, h);
  } else if (w === 6) {   // station met treintje
    box(2.2, 1.0, .9, M('#EFD9B5', .9), 0, .5, -.9, h); box(2.7, .1, 1.6, daken, 0, 1.12, -.6, h); for (const x of [-1.2, 1.2]) box(.08, 1.05, .08, mat.grey, x, .52, .1, h);
    ramen(3, -.75, .75, .6, -.44); box(3, .12, .5, mat.grey, 0, .06, .15, h);
    for (const z of [.72, 1.12]) box(3, .06, .06, mat.grey, 0, .09, z, h); for (let i = 0; i < 8; i++) box(.12, .05, .7, mat.wood, -1.35 + i * .39, .04, .92, h);
    box(1.3, .62, .6, geel, -.65, .5, .92, h); box(1.2, .62, .6, blauw, .7, .5, .92, h); for (const x of [-1.05, -.6, -.15, .4, .95]) box(.28, .24, .03, glas, x, .6, 1.24, h); box(.12, .1, .5, mat.black, .05, .3, .92, h);
  } else if (w === 7) {   // molen
    const r = cyl(.55, .85, 2.0, M('#E9DDC6', .9), 8); r.position.y = 1; h.add(r); kegel(.68, .6, daken, 0, 2.3, 0, 8, 0); box(.4, .6, .05, mat.wood, 0, .3, .82, h); box(1.9, .06, 1.9, mat.wood, 0, .95, 0, h);
    const wk = new THREE.Group(); wk.position.set(0, 1.95, .75); wk.rotation.z = .4; h.add(wk); for (let i = 0; i < 4; i++) { const a = new THREE.Group(); a.rotation.z = i * Math.PI / 2; box(.07, 1.35, .05, mat.wood, 0, .68, 0, a); box(.26, 1.0, .02, wit, .16, .8, 0, a); wk.add(a); } h.userData.wiek = wk;
  } else {   // hoge toren
    for (let i = 0; i < 7; i++) { const b = 1.9 - Math.floor(i / 3) * .4; box(b, .62, b, i % 2 ? M('#9CC4DE', .25, .2) : M('#DDE7EC', .5), 0, .31 + i * .62, 0, h); }
    box(.08, 1.2, .08, mat.grey, 0, 4.9, 0, h); const lt = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), rood); lt.position.y = 5.5; h.add(lt); box(.5, .55, .05, glas, 0, .3, .97, h);
  }
  h.position.set(1.5, 0, 1); return h;
}
function addRoadPiece(i, animate = true) {
  if (i >= WEG_MAX) return;
  const w = wijkVan(i), ii = i % WIJK_LEN, W = wijken[w];
  openWijk(w);
  const [x, z] = ROAD[ii];
  const g = new THREE.Group();
  box(2, .12, 2, mat.asphalt, 0, .06, 0, g);
  const dash = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const horizontal = !(ii >= 4 && ii <= 6) && !(ii >= 10);
  const d = new THREE.Mesh(new THREE.BoxGeometry(horizontal ? .8 : .12, .02, horizontal ? .12 : .8), dash); d.position.y = .13; g.add(d);
  g.position.set(x, 0, z); W.add(g);
  if (animate) { g.scale.set(.01, .01, .01); tween(g.scale, { x: 1, y: 1, z: 1 }, .7, null, true); dust(W.localToWorld(new THREE.Vector3(x, .3, z))); }
  // na elke 4 stukken: een huis, en aan het eind van een nieuwe wijk een bijzonder gebouw
  if ((ii + 1) % 4 === 0) {
    const k = (ii + 1) / 4 - 1;
    let h;
    if (w && k === 2) { h = bijzonder(w); W.add(h); }
    else { const spot = (w ? [[2.2, 6.3], [6.9, 1]] : [[0.8, 0.5], [2.2, 6.3], [6.4, -2.5]])[k]; h = huisje(w ? M(WIJK_MUUR[w], .9) : mat.wall, w ? M(WIJK_DAK[w], .8) : mat.roof, spot[0], spot[1], W); }
    if (animate) { h.scale.set(.01, .01, .01); tween(h.scale, { x: 1, y: 1, z: 1 }, .8, null, true, .5); }
  }
}
let wijkBeeld = 0;
const wijkNu = () => wijkVan(Math.max(0, roadPieces - 1));      // hier is het laatst gebouwd
const aantalWijken = () => Math.min(WIJK_N, Math.ceil(Math.max(1, roadPieces) / WIJK_LEN));
function naarWijk(w) { wijkBeeld = Math.max(0, Math.min(WIJK_N - 1, w)); if (wijkBeeld) openWijk(wijkBeeld); goCam('dorp'); }

// lantaarnpalen: beloning voor een bonusklus
const LAMP_SPOTS = [[-2.7, 3], [5.7, 3], [-2.7, -1], [5.7, -1], [1.5, 5.4], [1.5, -3.4], [3.5, 5.4], [-.5, -3.4]];
const lampMat = M('#FFE680', .3); lampMat.emissive = new THREE.Color('#FFD84A'); lampMat.emissiveIntensity = .8;
function addLamp(i, animate = true) {
  const g = new THREE.Group();
  const p = cyl(.06, .08, 2.2, mat.grey, 8); p.position.y = 1.1; g.add(p);
  box(.5, .07, .07, mat.grey, .22, 2.2, 0, g); box(.28, .12, .22, lampMat, .45, 2.12, 0, g);
  if (i >= LAMP_SPOTS.length * WIJK_N) return;
  const W = wijken[Math.floor(i / LAMP_SPOTS.length)]; openWijk(Math.floor(i / LAMP_SPOTS.length));
  const [x, z] = LAMP_SPOTS[i % LAMP_SPOTS.length]; g.position.set(x, 0, z); W.add(g);
  if (animate) { g.scale.set(.01, .01, .01); tween(g.scale, { x: 1, y: 1, z: 1 }, .8, null, true); dust(W.localToWorld(new THREE.Vector3(x, .3, z)), 6); }
}

// keuringsbord: beloning voor een keuring
const KEUR_SPOTS = [[-1.2, 6.4], [4.6, 6.4], [7.4, 3.6], [-4.2, 2.6], [7.4, -1.6], [-4.2, -2.4]];
function addKeurBord(i) {
  const g = new THREE.Group();
  const p = cyl(.05, .05, 1.4, mat.grey, 8); p.position.y = .7; g.add(p);
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
  const c = cv.getContext('2d'); c.fillStyle = '#2FA84F'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(34, 66); c.lineTo(56, 88); c.lineTo(96, 42); c.stroke();
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(new THREE.CircleGeometry(.42, 24), new THREE.MeshStandardMaterial({ map: tex, roughness: .6, side: THREE.DoubleSide }));
  face.position.set(0, 1.55, .04); g.add(face);
  if (i >= KEUR_SPOTS.length) return;   // het dorp heeft zes plekken voor een keuringsbord
  const [x, z] = KEUR_SPOTS[i]; g.position.set(x, 0, z); dorp.add(g);
  g.scale.set(.01, .01, .01); tween(g.scale, { x: 1, y: 1, z: 1 }, .8, null, true, .4);
}

/* ---------------- Plein in het dorp: boom, vijver, bank en zandbak ---------------- */
const PLEIN = { boom: new THREE.Vector3(-2.7, 0, 8.6), vijver: new THREE.Vector3(.3, 0, 8.6), bank: new THREE.Vector3(3.1, 0, 8.6), zandbak: new THREE.Vector3(5.8, 0, 8.6) };
const pleinItems = new THREE.Group(); dorp.add(pleinItems);
{
  const tegel = M('#DCD5C5', .95);
  const vloer = box(11.4, .05, 4.6, tegel, 1.55, .025, 9.4, dorp); vloer.castShadow = false;
  for (let i = 0; i < 12; i++) box(.03, .052, 4.6, M('#c8c0ae', 1), -4.1 + i * .95, .03, 9.4, dorp).castShadow = false;
  // grote boom
  const b = new THREE.Group();
  const stam = cyl(.16, .22, 1.3, mat.wood, 8); stam.position.y = .65; b.add(stam);
  const k1 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0, 0), M('#3E9B4F', .9)); k1.position.y = 1.9; k1.castShadow = true; b.add(k1);
  const k2 = new THREE.Mesh(new THREE.IcosahedronGeometry(.7, 0), M('#4FAE5C', .9)); k2.position.set(.45, 2.5, .1); k2.castShadow = true; b.add(k2);
  b.position.copy(PLEIN.boom); dorp.add(b);
  // vijver
  const v = new THREE.Group();
  const rand_ = new THREE.Mesh(new THREE.TorusGeometry(1.05, .12, 8, 28), mat.concrete); rand_.rotation.x = -Math.PI / 2; rand_.position.y = .1; v.add(rand_);
  const water = new THREE.Mesh(new THREE.CircleGeometry(1.02, 28), M('#4FA8DE', .15, .1)); water.rotation.x = -Math.PI / 2; water.position.y = .09; v.add(water);
  for (const [x, z] of [[-.5, -.4], [.4, .3]]) { const l = new THREE.Mesh(new THREE.CircleGeometry(.18, 10), M('#3E9B4F', .8)); l.rotation.x = -Math.PI / 2; l.position.set(x, .1, z); v.add(l); }
  const eend = new THREE.Group(); box(.26, .16, .16, M('#FFD84A', .6), 0, .18, 0, eend); box(.12, .12, .12, M('#FFD84A', .6), .12, .3, 0, eend); box(.07, .03, .06, mat.orange, .21, .29, 0, eend);
  eend.position.set(.1, 0, -.1); v.add(eend);
  v.position.copy(PLEIN.vijver); dorp.add(v);
  // bank
  const bk = new THREE.Group();
  for (const x of [-.7, .7]) { box(.08, .45, .45, mat.grey, x, .22, 0, bk); box(.08, .5, .06, mat.grey, x, .7, -.2, bk); }
  box(1.7, .07, .45, mat.wood, 0, .47, 0, bk); box(1.7, .3, .06, mat.wood, 0, .8, -.22, bk);
  bk.position.copy(PLEIN.bank); dorp.add(bk);
  // zandbak
  const zb = new THREE.Group();
  for (const [w, d, x, z] of [[1.7, .14, 0, -.78], [1.7, .14, 0, .78], [.14, 1.7, -.78, 0], [.14, 1.7, .78, 0]]) box(w, .26, d, mat.wood, x, .13, z, zb);
  box(1.45, .14, 1.45, mat.sand, 0, .08, 0, zb);
  const emmer = cyl(.12, .09, .2, mat.red, 12); emmer.position.set(.3, .25, .2); zb.add(emmer);
  const hoop = new THREE.Mesh(new THREE.SphereGeometry(.3, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat.sandD); hoop.position.set(-.3, .15, -.2); zb.add(hoop);
  zb.position.copy(PLEIN.zandbak); dorp.add(zb);
}
const signTex = (draw) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'); draw(c); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; };
const TEX_STOP = signTex(c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#D7262E'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; c.lineTo(64 + 60 * Math.cos(a), 64 + 60 * Math.sin(a)); } c.fill(); c.fillStyle = '#fff'; c.font = 'bold 38px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('STOP', 64, 66); });
const TEX_PIJL = signTex(c => { c.fillStyle = '#1F5FBF'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(22, 54); c.lineTo(70, 54); c.lineTo(70, 30); c.lineTo(108, 64); c.lineTo(70, 98); c.lineTo(70, 74); c.lineTo(22, 74); c.fill(); });
function bordItem(kind) {
  if (kind === 'pion') { const g = pion(0, 0); g.scale.setScalar(.75); return g; }
  if (kind === 'hek') { const g = bouwhek(0, 0); g.scale.setScalar(.3); return g; }
  const g = new THREE.Group();
  if (kind === 'ton') {
    const t = cyl(.22, .24, .6, mat.orange, 16); t.position.y = .3; g.add(t);
    for (const y of [.2, .42]) { const r = cyl(.235, .235, .07, mat.white, 16); r.position.y = y; g.add(r); }
    return g;
  }
  const paal = cyl(.035, .035, 1.1, mat.grey, 8); paal.position.y = .55; g.add(paal);
  const plaat = new THREE.Mesh(kind === 'stop' ? new THREE.CylinderGeometry(.28, .28, .04, 8) : new THREE.CylinderGeometry(.27, .27, .04, 24),
    [M('#cfcfcf', .6), new THREE.MeshStandardMaterial({ map: kind === 'stop' ? TEX_STOP : TEX_PIJL, roughness: .5 }), M('#cfcfcf', .6)]);
  plaat.rotation.x = Math.PI / 2; if (kind === 'stop') plaat.rotation.y = Math.PI / 8;
  plaat.position.y = 1.2; plaat.castShadow = true; g.add(plaat);
  return g;
}
// vier plekken voor elk ding, vóór het herkenningspunt
const bordSlot = (pl, k) => PLEIN[pl].clone().add(new THREE.Vector3([0, -.6, .6, -1.15][k], 0, 1.05));

/* ---------------- Remise: beloningen van de Zware Klus ---------------- */
const RA = new THREE.Vector3(0, 0, -13.5);
const R_SPOTS = [-8.4, -4.2, 0, 4.2, 8.4];
const remise = new THREE.Group(); remise.position.copy(RA); scene.add(remise);
function boardTex(txt, bg, fg, w = 256, h = 128, size = 72) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
  c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12);
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${size}px "Baloo 2", sans-serif`; c.fillText(txt, w / 2, h * .55);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function boardMesh(txt, w, h, bg = '#FFC61A', fg = '#1d1d1d', size) {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: boardTex(txt, bg, fg, 256, Math.round(256 * h / w), size || Math.round(150 * h / w)), roughness: .7 }));
}
{
  const pad = box(22, .06, 8.6, mat.concrete, 0, .03, 0, remise); pad.castShadow = false;
  const line = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (let i = 0; i <= 5; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(.12, .02, 6.6), line); l.position.set(-10.5 + i * 4.2, .07, -.4); remise.add(l); }
  R_SPOTS.forEach((x, i) => {
    const post = cyl(.06, .06, 1.6, mat.grey, 8); post.position.set(x + 1.85, .8, 3.5); remise.add(post);
    const b = boardMesh(String(i + 1), .7, .7, '#ffffff', '#1d1d1d', 150); b.position.set(x + 1.85, 1.75, 3.52); remise.add(b);
  });
  // achterwand met naambord
  box(22.4, 2.6, .2, M('#9aa3ad', .8), 0, 1.3, -4.4, remise);
  box(22.8, .2, 1.2, mat.grey, 0, 2.7, -4, remise);
  const nb = boardMesh('REMISE', 5, 1.1); nb.position.set(0, 1.85, -4.28); remise.add(nb);
}
const wheelMat = mat.black;
function wheelX(parent, x, y, z, r = .5, w = .4, hubM = mat.yellowD) {
  const g = new THREE.Group();
  const t = cyl(r, r, w, wheelMat, 20); t.rotation.z = Math.PI / 2; g.add(t);
  const h = cyl(r * .5, r * .5, w + .02, hubM, 14); h.rotation.z = Math.PI / 2; g.add(h);
  g.position.set(x, y, z); parent.add(g); return g;
}
function beacon(parent, x, y, z) {
  const m = M('#FF8A1A', .3); m.emissive = new THREE.Color('#FF7A00'); m.emissiveIntensity = .9;
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const base = cyl(.16, .18, .08, mat.black, 12); base.position.y = .04; g.add(base);
  const dome = cyl(.13, .15, .26, m, 14); dome.position.y = .2; g.add(dome);
  const spin = new THREE.Group(); spin.position.y = .2; g.add(spin);
  const refl = new THREE.Mesh(new THREE.BoxGeometry(.05, .18, .3), new THREE.MeshBasicMaterial({ color: '#FFF2B0' })); refl.position.z = .03; spin.add(refl);
  return spin;
}
function cabBox(g, w, h, d, m, x, y, z) {
  box(w, h, d, m, x, y, z, g);
  box(w - .2, h * .45, .05, mat.glass, x, y + h * .12, z + d / 2 + .01, g);
  box(.05, h * .4, d - .3, mat.glass, x + w / 2 + .01, y + h * .12, z, g); box(.05, h * .4, d - .3, mat.glass, x - w / 2 - .01, y + h * .12, z, g);
}
const VEH = [
  // 1. kiepwagen met aanhanger
  () => {
    const g = new THREE.Group(); const t = makeTruck(); t.group.rotation.y = Math.PI; t.group.position.z = 1.9; g.add(t.group); setPiles(t, 10);
    const tr = new THREE.Group(); tr.position.z = -3.4; g.add(tr);
    box(1.9, .3, 3.2, mat.grey, 0, .8, 0, tr); box(.15, .15, 1.3, mat.grey, 0, .8, 2.1, tr);
    box(2.1, .12, 3.1, mat.yellowD, 0, 1.02, 0, tr);
    box(.1, .6, 3.1, mat.yellow, 1.0, 1.35, 0, tr); box(.1, .6, 3.1, mat.yellow, -1.0, 1.35, 0, tr); box(2.1, .6, .1, mat.yellow, 0, 1.35, -1.55, tr); box(2.1, .6, .1, mat.yellow, 0, 1.35, 1.55, tr);
    for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.42, 10, 8), mat.sand); p.scale.y = .6; p.position.set((i % 2 - .5) * .9, 1.2, -1 + Math.floor(i / 2) * 1); tr.add(p); }
    for (const z of [-.9, .9]) { wheelX(tr, .95, .5, z, .5, .4); wheelX(tr, -.95, .5, z, .5, .4); }
    g.scale.setScalar(.7); g.position.z = .2; return { group: g };
  },
  // 2. wals
  () => {
    const g = new THREE.Group();
    box(1.7, 1.0, 2.2, mat.yellow, 0, 1.15, -.5, g); box(1.5, .5, 1.2, mat.yellowD, 0, 1.85, -1.0, g);
    const drum = cyl(.8, .8, 2.0, mat.grey, 24); drum.rotation.z = Math.PI / 2; drum.position.set(0, .8, 1.55); g.add(drum);
    box(2.3, .25, .6, mat.yellowD, 0, 1.75, 1.55, g); box(.15, 1.0, .5, mat.yellowD, 1.1, 1.3, 1.55, g); box(.15, 1.0, .5, mat.yellowD, -1.1, 1.3, 1.55, g);
    box(.5, .3, .8, mat.yellowD, 0, 1.3, .8, g);
    for (const x of [-.95, .95]) wheelX(g, x, .62, -1.1, .62, .5);
    for (const [x, z] of [[-.7, -.2], [.7, -.2], [-.7, .55], [.7, .55]]) box(.08, 1.3, .08, mat.black, x, 2.3, z, g);
    box(1.7, .1, 1.1, mat.black, 0, 3.0, .17, g); box(.5, .3, .3, mat.black, 0, 1.9, .2, g);
    const spin = beacon(g, 0, 3.05, .17);
    g.scale.setScalar(.95); return { group: g, spin, drum };
  },
  // 3. betonmixer
  () => {
    const g = new THREE.Group();
    box(2, .35, 5.6, mat.grey, 0, .75, 0, g);
    cabBox(g, 2.1, 1.5, 1.4, M('#ffffff', .5), 0, 1.7, 2.1); box(2.2, .25, .3, mat.black, 0, .95, 2.9, g);
    const drumG = new THREE.Group(); drumG.position.set(0, 2.25, -.7); drumG.rotation.x = -.22; g.add(drumG);
    const drum = new THREE.Group(); drumG.add(drum);
    const stripes = [M('#FF7A1A', .5), M('#f4f4f4', .5)];
    const prof = [[.35, -1.9], [.9, -1.3], [1.05, -.4], [1.0, .5], [.7, 1.3], [.3, 1.7]];
    for (let i = 0; i < prof.length - 1; i++) {
      const [r1, z1] = prof[i], [r2, z2] = prof[i + 1];
      const c = cyl(r2, r1, z2 - z1, stripes[i % 2], 18); c.rotation.x = Math.PI / 2; c.position.z = (z1 + z2) / 2; drum.add(c);
    }
    box(.5, .9, .4, mat.grey, 0, 1.35, -2.4, g);
    for (const z of [2.1, -.9, -2.1]) { wheelX(g, 1.0, .5, z, .5, .4); wheelX(g, -1.0, .5, z, .5, .4); }
    const spin = beacon(g, 0, 2.48, 2.1);
    g.scale.setScalar(.66); return { group: g, spin, mixer: drum };
  },
  // 4. sneeuwschuiver
  () => {
    const g = new THREE.Group(); const oranje = M('#FF7A1A', .5);
    box(2, .35, 4.8, mat.grey, 0, .8, 0, g);
    cabBox(g, 2.1, 1.5, 1.5, oranje, 0, 1.75, 1.4);
    box(2.0, 1.0, 2.2, mat.yellow, 0, 1.5, -1.1, g); box(2.1, .2, 2.3, mat.yellowD, 0, 2.05, -1.1, g);
    box(1.4, .3, .5, mat.grey, 0, .5, -2.5, g);
    const blade = new THREE.Group(); blade.position.set(0, .75, 3.1); blade.rotation.y = .35; g.add(blade);
    box(3.4, 1.0, .14, oranje, 0, 0, 0, blade);
    for (let i = -3; i <= 3; i += 2) box(.32, .9, .02, mat.white, i * .45, 0, .08, blade);
    box(.2, .2, 1.0, mat.grey, 0, 0, -.6, blade);
    for (const z of [1.3, -1.5]) { wheelX(g, 1.05, .62, z, .62, .45); wheelX(g, -1.05, .62, z, .62, .45); }
    const spin = beacon(g, 0, 2.5, 1.4);
    g.scale.setScalar(.72); return { group: g, spin };
  },
  // 5. rupskraan
  () => {
    const g = new THREE.Group();
    for (const x of [-1.0, 1.0]) {
      const tr = box(.62, .62, 3.4, mat.black, x, .36, 0, g);
      for (const z of [-1.5, -.75, 0, .75, 1.5]) { const r = cyl(.22, .22, .64, mat.grey, 10); r.rotation.z = Math.PI / 2; r.position.set(x, .3, z); g.add(r); }
    }
    box(1.4, .3, 2.6, mat.grey, 0, .75, 0, g);
    const up = new THREE.Group(); up.position.y = .95; g.add(up);
    box(2.3, .9, 2.6, mat.yellow, 0, .5, -.3, up); box(2.3, .8, .7, mat.yellowD, 0, .55, -1.8, up);
    cabBox(up, .95, 1.2, 1.1, mat.yellow, .62, 1.55, .55);
    const boom = new THREE.Group(); boom.position.set(-.35, 1.0, .9); boom.rotation.x = -.55; up.add(boom);
    box(.38, .38, 3.2, mat.yellowD, 0, 0, 1.6, boom);
    const stick = new THREE.Group(); stick.position.set(0, 0, 3.2); stick.rotation.x = 1.7; boom.add(stick);
    box(.3, .3, 2.2, mat.yellowD, 0, 0, 1.1, stick);
    const bucket = new THREE.Group(); bucket.position.set(0, 0, 2.2); bucket.rotation.x = .6; stick.add(bucket);
    box(.8, .5, .12, mat.grey, 0, .1, 0, bucket); box(.8, .12, .55, mat.grey, 0, -.15, .25, bucket);
    const spin = beacon(up, .62, 2.17, .55);
    g.scale.setScalar(.78); return { group: g, spin, upper: up };
  },
];
const vehicles = VEH.map((make, i) => {
  const v = make(); v.group.position.set(R_SPOTS[i], 0, -.4); v.group.visible = false; remise.add(v.group);
  // zeil eroverheen zolang het voertuig nog niet verdiend is
  const tarp = new THREE.Group(); tarp.position.set(R_SPOTS[i], 0, -.4); remise.add(tarp);
  const tm = M('#3E8E5A', .95);
  const lump = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), tm); lump.scale.set(1.35, 1.35, 2.5); lump.castShadow = true; tarp.add(lump);
  const q = boardMesh('?', .9, .9, '#FFC61A', '#1d1d1d', 190); q.position.set(0, .75, 2.35); q.rotation.x = -.6; tarp.add(q);
  v.tarp = tarp; return v;
});
function showVehicles(n) { vehicles.forEach((v, i) => { v.group.visible = i < n; v.tarp.visible = i >= n; v.group.scale.setScalar(v.group.userData.s || v.group.scale.x); }); }
vehicles.forEach(v => { v.group.userData.s = v.group.scale.x; });
async function revealVehicle(i) {
  const v = vehicles[i];
  sfx.beep();
  await tween(v.tarp.position, { y: 3.2 }, .6);
  await tween(v.tarp.scale, { x: .01, y: .01, z: .01 }, .3);
  v.tarp.visible = false; v.tarp.position.y = 0; v.tarp.scale.set(1, 1, 1);
  const s = v.group.userData.s; v.group.visible = true; v.group.scale.setScalar(.01);
  dust(remise.localToWorld(new THREE.Vector3(R_SPOTS[i], .4, 1)), 12); sfx.plop();
  await tween(v.group.scale, { x: s, y: s, z: s }, .8, null, true);
}
async function bounceVehicle(i) {
  const v = vehicles[i]; sfx.beep();
  await tween(v.group.position, { y: .5 }, .2); await tween(v.group.position, { y: 0 }, .35, null, true);
}
// zwaailicht op de bouwkeet: er is een zware klus te doen
const keetBeacon = beacon(scene, -4.17, 2.46, -4.01);
const keetBeaconG = keetBeacon.parent;

/* Stofwolkjes */
const dustMat = new THREE.MeshBasicMaterial({ color: '#E9D2A6', transparent: true, opacity: .8 });
const particles = [];
function dust(pos, n = 10) {
  for (let i = 0; i < n; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(.12 + Math.random() * .12, 6, 5), dustMat.clone());
    p.position.copy(pos); scene.add(p);
    particles.push({ m: p, v: new THREE.Vector3((Math.random() - .5) * 2.5, Math.random() * 2 + .5, (Math.random() - .5) * 2.5), life: .8 + Math.random() * .4 });
  }
}

/* ---------------- Tweens ---------------- */
const tweens = [];
function tween(obj, to, dur, onDone, elastic = false, delay = 0) {
  return new Promise((res) => {
    const from = {}; for (const k in to) from[k] = obj[k];
    tweens.push({ obj, from, to, dur, t: -delay, elastic, done: () => { onDone && onDone(); res(); } });
  });
}
const wait = (s) => new Promise((res) => tweens.push({ obj: {}, from: {}, to: {}, dur: s, t: 0, done: res }));
function updateTweens(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i]; tw.t += dt;
    if (tw.t < 0) continue;
    let k = Math.min(1, tw.t / tw.dur);
    let e = tw.elastic ? (k === 1 ? 1 : 1 - Math.pow(2, -10 * k) * Math.cos(k * 6.5)) : ease(k);
    for (const key in tw.to) tw.obj[key] = tw.from[key] + (tw.to[key] - tw.from[key]) * e;
    if (k >= 1) { tweens.splice(i, 1); tw.done(); }
  }
}

/* ---------------- Shovel-animaties ---------------- */
function driveTo(x, z, ry, dur = .55, reverse = false) {
  sfx.engine(dur, reverse);
  const p = loader.group.position, r = loader.group.rotation;
  // kortste draai
  let target = ry; while (target - r.y > Math.PI) target -= Math.PI * 2; while (target - r.y < -Math.PI) target += Math.PI * 2;
  spinWheels(dur);
  return Promise.all([tween(p, { x, z }, dur), tween(r, { y: target }, dur)]);
}
let wheelSpin = 0;
function spinWheels(d) { wheelSpin = d; }
function setArm(armZ, bucketAbs, dur = .3) {
  // bucketAbs: hoek van bak t.o.v. wereld (zodat bak recht blijft)
  return Promise.all([
    tween(loader.arm.rotation, { z: armZ }, dur),
    tween(loader.bucket.rotation, { z: bucketAbs - armZ }, dur),
  ]);
}
let scoopFast = false;
async function scoopTo(truck, slotIndex) {
  const T = scoopFast ? .5 : 1;
  // naar de zandberg
  await driveTo(-2.2, -2.0, Math.PI / 2, .45 * T);
  await setArm(ARM_DOWN - .05, BUCKET_REST + .25, .18 * T);
  loader.load.visible = true; sfx.scoop();
  dust(zandberg.position.clone().add(new THREE.Vector3(0, .6, 2)), 5);
  await setArm(ARM_DOWN + .35, BUCKET_REST + .2, .18 * T);
  // naar de kiepwagen: eerst arm omhoog, dan pas aanrijden (bak gaat over de rand)
  const sp = slotPos(slotIndex);
  const world = truck.group.position;
  // bak (1,6 breed) moet tussen de kopwanden van de laadbak blijven
  truck.group.updateMatrixWorld(true);
  const ends = [-1.6, 1.6].map(z => truck.bed.localToWorld(new THREE.Vector3(0, 0, z)).z).sort((a, b) => a - b);
  const tz = Math.min(Math.max(world.z + sp.z, ends[0] + .9), ends[1] - .9);
  sfx.hydraulic();
  await Promise.all([driveTo(world.x - 4.3, tz, 0, .55 * T), setArm(ARM_UP, BUCKET_REST + .1, .5 * T)]);
  await driveTo(world.x - 2.75, tz, 0, .35 * T, true);
  await setArm(ARM_UP, BUCKET_DUMP, .22 * T);
  loader.load.visible = false; sfx.pour();
  const p = addPile(truck, slotIndex);
  p.position.y = 1.4; tween(p.position, { y: .42 }, .25 * T);
  p.scale.set(.6, .4, .6); tween(p.scale, { x: 1, y: .7, z: 1 }, .3 * T, null, true);
  await wait(.15 * T);
  await setArm(ARM_UP, BUCKET_REST + .1, .2 * T);
  // achteruit weg van de wagen voordat de arm zakt
  await driveTo(world.x - 5.2, tz, 0, .4 * T, true);
  sfx.hydraulic();
  await setArm(ARM_DOWN + .2, BUCKET_REST, .3 * T);
}
async function goHome() { await setArm(ARM_DOWN, BUCKET_REST, .2); await driveTo(HOME.x, HOME.z, HOME.ry, .5); }

async function tipOff(truck, count) {
  // laadbak kantelen en 'count' hoopjes laten afglijden
  sfx.beep();
  await tween(truck.bedPivot.rotation, { x: -.55 }, .6);
  const ch = truck.piles.children.slice(-count);
  const anims = ch.map((p, i) => {
    const wp = new THREE.Vector3(); p.getWorldPosition(wp);
    truck.piles.remove(p); scene.add(p); p.position.copy(wp);
    return tween(p.position, { y: .15, z: wp.z + 2.6 + (i % 2) * .4, x: wp.x + (Math.random() - .5) * .8 }, .55, null, false, i * .05)
      .then(() => { dust(p.position.clone(), 3); sfx.plop(); return tween(p.scale, { x: .01, y: .01, z: .01 }, .4, () => scene.remove(p), false, .5); });
  });
  await Promise.all(anims.map(a => a));
  await tween(truck.bedPivot.rotation, { x: 0 }, .5);
}

/* ---------------- Opgaven ---------------- */
function niveau(type) { return stats[type].niveau; }
function choicesFor(ans, extra = []) {
  const set = new Set([ans]);
  const cands = shuffle([ans + 1, ans - 1, ans + 2, ans - 2, ...extra].filter(v => v >= 0 && v <= 20 && v !== ans));
  for (const c of cands) { if (set.size >= 4) break; set.add(c); }
  let k = 3; while (set.size < 4) { set.add(ans + k); k++; }
  return [...set].sort((a, b) => a - b);
}
const N = (n) => `<span class="num">${n}</span>`;

/* Hulp bij rekenen: vol (hoopjes), half (zeil met getal), geen (kale som) */
function hulpVoor(lv) {
  if (settings.hulp === 'altijd') return 'vol';
  if (settings.hulp === 'nooit') return 'geen';
  return lv === 1 ? 'vol' : lv === 2 ? 'half' : 'geen';
}
/* kiest iets dat een tijd niet langs is gekomen, zodat er niet steeds hetzelfde terugkomt */
const gehad = {};
function kiesVers(sleutel, lijst, id) {
  const r = gehad[sleutel] = gehad[sleutel] || [];
  let pool = lijst.filter(x => !r.includes(id(x))); if (!pool.length) pool = lijst;
  const x = pool[rand(0, pool.length - 1)];
  r.push(id(x)); if (r.length > Math.floor(lijst.length * .7)) r.shift();
  return x;
}
/* Onthoudt per onderdeel welke opgaven Raff net had (als korte codes, ook na het afsluiten).
   Een nieuwe opgave is er een die niet in dat lijstje staat; is alles geweest, dan de langst geleden. */
const net = {};
const netMax = (type) => type === 'lezen' ? 48 : 26;
const kort = (str) => { let x = 7; for (const c of str) x = (x * 31 + c.codePointAt(0)) % 1000003; return (x % 1296).toString(36).padStart(2, '0'); };
function netSleutels(t) {
  if (t.words) return t.words.map(w => kort(w.w));
  if (t.word) return [kort(t.word.w)];
  if (t.item) return [kort(t.item.id)];
  if (t.bet) return [kort(t.bet[0])];
  if (t.zinnen) return t.zinnen.map(z => kort(z.s));
  return [kort([t.sign || '', String(t.text).replace(/<[^>]*>/g, ''), t.answer, t.values || '', t.type === 'meten' ? t.pic : ''].join('|'))];
}
function makeTask(type, forceLevel) {
  const lv = forceLevel ?? niveau(type), lijst = net[type] = net[type] || [];
  let best = null, laagst = Infinity, sl = [];
  for (let i = 0; i < 40; i++) {
    const t = bouwTask(type, lv);
    if (t.zwaar || t.tekst) return t;   // zware klus en leesteksten hebben hun eigen volgorde
    const k = netSleutels(t), oud = k.reduce((a, x) => a + lijst.lastIndexOf(x) + 1, 0);
    if (oud < laagst) { best = t; laagst = oud; sl = k; }
    if (!oud) break;
  }
  lijst.push(...sl); while (lijst.length > netMax(type)) lijst.shift();
  return best;
}
/* een foute opgave mag juist snel terugkomen */
function netVergeet(t) { const l = net[t.type]; if (l && !t.tekst && !t.zwaar) { const k = netSleutels(t.words && t.word ? { word: t.word } : t); net[t.type] = l.filter(x => !k.includes(x)); } }
function bouwTask(type, forceLevel) {
  const lv = forceLevel ?? niveau(type);
  const t = { type, lv, tries: 0, hulp: hulpVoor(lv) };
  const som = maakSom(type, lv);
  if (som) return Object.assign(t, som, { mode: 'kies', hulp: 'geen', groot: true });   // alle sommen boven M3, en de tekentafel
  if (lv >= 4 && !werkbonZwaar) {
    if (type === 'spellen') { const w = kiesVers('s' + lv, SPELW[lv], x => x.w); return Object.assign(t, { word: w, mode: 'graver', text: w.zin.replace(w.zin.match(new RegExp('\\b' + w.w + '\\b', 'i'))[0], '<b class="gat">…</b>'), say: zegSpel(w) }); }
    if (type === 'lezen') { const ws = []; while (ws.length < KRAAN_N) { const w = kiesVers('l' + lv, LEESW[lv], x => x.w); if (!ws.includes(w)) ws.push(w); } return Object.assign(t, { mode: 'kraan', words: ws, text: '', say: '' }); }
    if (type === 'bordjes') return maakTekst(t);
    if (type === 'woorden') { const x = kiesVers('w' + lv, WBET[lv], y => y[0]); return Object.assign(t, { mode: 'bet', bet: x, answer: x[2][0], choices: shuffle([...x[2]]), text: x[1].replace(new RegExp(`(${x[0]})`, 'i'), '<b>$1</b>'), say: zegBet(x) }); }
  }
  if (type === 'tellen') {
    const n = rand(4, 10);
    Object.assign(t, { n, answer: n, mode: 'schep',
      text: `Doe ${N(n)} scheppen zand in de kiepwagen.`,
      say: `Doe zoveel scheppen zand in de kiepwagen: ${n}. Tik op schep. Tik op klaar als ze er allemaal in zitten.` });
  }
  if (type === 'erbij') {
    const max = lv === 1 ? 6 : 10;
    const a = rand(1, max - 1), b = rand(1, Math.min(lv === 1 ? 3 : 5, max - a));
    Object.assign(t, { a, b, answer: a + b, mode: 'kies', bare: t.hulp === 'geen',
      text: t.hulp === 'geen' ? `Hoeveel is ${N(a)} + ${N(b)}?` : `Er zitten ${N(a)} scheppen in. Er komen er ${N(b)} bij. Hoeveel zijn het er nu?`,
      say: t.hulp === 'geen' ? `Hoeveel is ${a} plus ${b}?` : `In de kiepwagen zitten al: ${a}. Er komen nog bij: ${b}. Hoeveel zijn het er nu?` });
    t.choices = choicesFor(a + b, [a, b, Math.abs(a - b)]);
  }
  if (type === 'eraf') {
    const max = lv === 1 ? 6 : 10;
    const a = rand(3, max), b = rand(1, Math.min(lv === 1 ? 3 : 5, a - 1));
    Object.assign(t, { a, b, answer: a - b, mode: 'kies', bare: t.hulp === 'geen',
      text: t.hulp === 'geen' ? `Hoeveel is ${N(a)} − ${N(b)}?` : `Er zitten ${N(a)} scheppen in. Er gaan er ${N(b)} af. Hoeveel zijn er nog?`,
      say: t.hulp === 'geen' ? `Hoeveel is ${a} min ${b}?` : `In de kiepwagen zitten: ${a}. Er gaan af: ${b}. Hoeveel zijn er nog over?` });
    t.choices = choicesFor(a - b, [a + b, a, b]);
  }
  if (type === 'splitsen') {
    const n = lv === 1 ? rand(3, 5) : lv === 2 ? rand(5, 8) : rand(6, 10);
    const a = rand(1, n - 1);
    Object.assign(t, { n, a, answer: n - a, mode: 'kies', ghosts: t.hulp === 'vol',
      text: `Op het bord staat ${N(n)}. Er zitten er ${N(a)} in. Hoeveel moeten er nog bij?` + (t.hulp === 'geen' ? `<br><span class="som">${a} + ? = ${n}</span>` : ''),
      say: `Op het bord staat: ${n}. In de kiepwagen zitten al: ${a}. Hoeveel moeten er nog bij?` });
    t.choices = choicesFor(n - a, [n, a, n + a]);
  }
  if (type === 'tien_en') {
    const n = rand(1, 9);
    if (lv === 1) Object.assign(t, { n, answer: 10 + n, mode: 'kies',
      text: `Deze wagen is vol: ${N(10)}. In de andere zitten er ${N(n)}. Hoeveel samen?`,
      say: `Deze kiepwagen is vol. Daar zitten er tien in. In de andere zitten: ${n}. Hoeveel zijn het samen?` });
    if (lv === 2) Object.assign(t, { n, answer: n, mode: 'kies',
      text: `${N(10 + n)} is ${N(10)} en …?`, say: `${10 + n}. Dat is tien en hoeveel?` });
    if (lv === 3) Object.assign(t, { n, answer: 10 + n, mode: 'kies', bare: true,
      text: `Hoeveel is ${N(10)} + ${N(n)}?`, say: `Hoeveel is 10 plus ${n}?` });
    t.choices = choicesFor(t.answer, lv === 2 ? [10 + n, 10 - n] : [n, 10 + n + 1]);
  }
  if (werkbonZwaar && (type === 'spellen' || type === 'lezen')) t.zwaar = werkbonZwaar;
  if (type === 'spellen') { const w = pickWords(lv, 1, t.zwaar)[0]; Object.assign(t, { word: w, mode: 'graver', text: 'Schrijf het woord. Luister goed.', say: `Schrijf het woord: ${w.w}` }); }
  if (type === 'bordjes') Object.assign(t, makeBriefje(lv));
  if (type === 'woorden') Object.assign(t, makeWoordTask(lv));
  if (type === 'lezen') Object.assign(t, { mode: 'kraan', words: pickWords(lv, kraanN(t), t.zwaar), text: '', say: '' });
  if (DTYPES.includes(type)) makeDlTask(t);
  return t;
}


/* ---------------- Minigraver: woorden spellen ---------------- */
const seen = { graver: false, kraan: false };
let spel = null;
function makeTiles(t) {
  const k = t.word.k, extra = [];
  if (t.word.d) return shuffle([...k, ...t.word.d]).map(txt => ({ txt, used: false }));
  for (const x of shuffle(k.flatMap(x => CONF[x] || []))) { if (extra.length >= (t.lv === 1 ? 2 : 3)) break; if (!k.includes(x) && !extra.includes(x)) extra.push(x); }
  for (const x of shuffle(['a', 'e', 'i', 'o', 'm', 's', 't', 'r', 'n'])) { if (extra.length >= (t.lv === 1 ? 2 : 3)) break; if (!k.includes(x) && !extra.includes(x)) extra.push(x); }
  return shuffle([...k, ...extra]).map(txt => ({ txt, used: false }));
}
function clearTrench() { if (spel) for (const b of spel.blocks) if (b) scene.remove(b); }
async function startSpel(t) {
  clearTrench();
  const n = t.word.k.length;
  buildSlots(n);
  spel = { placed: Array(n).fill(null), locked: Array(n).fill(false), blocks: Array(n).fill(null), tiles: makeTiles(t), tok: Array(n).fill(0), queue: Promise.resolve(), pending: 0 };
  goCam('graver');
  $('taskText').innerHTML = t.text;
  const first = !seen.graver; seen.graver = true;
  speak(first ? `${PHRASES.p4}|${t.say}` : t.say);
  busy = false; renderSpel();
}
function renderSpel() {
  const full = spel.placed.every(p => p !== null);
  $('answers').innerHTML = `<div class="spel">
    <div class="slots">${spel.placed.map((p, i) => `<button class="slot ${p !== null ? 'full' : ''} ${spel.locked[i] ? 'ok' : ''}" data-i="${i}" aria-label="vakje ${i + 1}">${p !== null ? spel.tiles[p].txt : ''}</button>`).join('')}</div>
    <div class="tray">${spel.tiles.map((tl, j) => `<button class="tile ${tl.used ? 'used' : ''}" data-j="${j}">${tl.txt}</button>`).join('')}
      <button class="act klaar" id="klaarBtn" ${full && !busy ? '' : 'disabled'}>Klaar</button></div></div>`;
  $('answers').querySelectorAll('.tile').forEach(b => b.onclick = () => onTile(Number(b.dataset.j)));
  $('answers').querySelectorAll('.slot').forEach(b => b.onclick = () => onSlot(Number(b.dataset.i)));
  $('klaarBtn').onclick = onKlaarSpel;
}
async function onTile(j) {
  const tl = spel.tiles[j];
  if (busy || tl.used) return;
  const i = spel.placed.findIndex((p, k) => p === null && !spel.locked[k]);
  if (i < 0) return;
  // Raff mag doortikken: de letter staat meteen in het vakje, de graver werkt de rij in zijn eigen tempo af
  tl.used = true; spel.placed[i] = j; const tok = ++spel.tok[i]; sfx.tap();
  const my = spel; my.pending++; renderSpel();
  my.queue = my.queue.then(async () => {
    if (my !== spel || my.tok[i] !== tok) return;
    const blk = await graverPlace(tl.txt, i, my.placed.length, my.pending > 1 ? .7 : 1);
    if (my !== spel) { scene.remove(blk); return; }
    if (my.tok[i] !== tok) { popBlock(blk); return; }
    my.blocks[i] = blk;
  }).catch(() => {}).then(() => { my.pending--; if (my === spel && !busy) renderSpel(); });
}
function onSlot(i) {
  if (busy || spel.placed[i] === null || spel.locked[i]) return;
  sfx.tap();
  spel.tiles[spel.placed[i]].used = false; spel.placed[i] = null; spel.tok[i]++;
  if (spel.blocks[i]) popBlock(spel.blocks[i]); spel.blocks[i] = null; renderSpel();
}
async function onKlaarSpel() {
  if (busy || !spel.placed.every(p => p !== null)) return;
  if (spel.pending) {
    // eerst de graver laten afmaken
    const my = spel; busy = true; renderSpel();
    await my.queue; busy = false;
    if (my !== spel || !task || task.type !== 'spellen') return;
    if (!spel.placed.every(p => p !== null)) { renderSpel(); return; }
  }
  const k = task.word.k;
  let allOk = true;
  spel.placed.forEach((p, i) => {
    if (spel.locked[i]) return;
    if (spel.tiles[p].txt === k[i]) {
      spel.locked[i] = true;
      const old = spel.blocks[i]; const nb = letterBlock(k[i], true); nb.position.copy(old.position); scene.remove(old); scene.add(nb); spel.blocks[i] = nb;
      nb.position.y += .3; tween(nb.position, { y: .43 }, .4, null, true);
    } else {
      allOk = false;
      spel.tiles[p].used = false; spel.placed[i] = null; popBlock(spel.blocks[i]); spel.blocks[i] = null;
    }
  });
  renderSpel();
  if (allOk) correct(); else wrong(PHRASES.p5);
}

/* ---------------- Kraan: woorden lezen tegen de klok ---------------- */
const KRAAN_N = 8;
const kraanN = (t) => t && t.zwaar ? 6 : KRAAN_N;
const recKey = (t) => t.zwaar ? 'z' + t.zwaar : t.lv;
// statistiek: de zware klus telt niet mee voor de gewone niveaus
const zstat = { goed: 0, fout: 0, errs: 0, streak: 0, uitleg: 0, niveau: 3, instap: false };
const S = (t) => t && t.zwaar ? zstat : stats[t.type];
const records = {};
let kr = null;
function kraanChoices(word) {
  if (word.d) return shuffle([word.w, ...word.d]);
  const vs = shuffle(variants(word.k));
  const later = vs.filter(v => v.pos > 0);
  const pick = [];
  for (const v of [...later, ...vs]) { if (pick.length >= 2) break; if (v.w !== word.w && !pick.some(p => p.w === v.w)) pick.push(v); }
  return shuffle([word.w, ...pick.map(p => p.w)]);
}
async function startLees(t) {
  if (t.lv >= 4 && !t.zwaar) t.words.forEach(w => loadClip('kz_' + w.w));
  goCam('kraan');
  if (buildingBlocks.length > BLD.cols * 8) resetBuilding();
  kr = { i: 0, time: 0, running: false, errs: 0, wordErr: false };
  const first = !seen.kraan; seen.kraan = true;
  nextWord(first);
}
function kraanText() {
  const rec = records[recKey(task)];
  return `Zoek het woord. <span class="chip">Woord ${kr.i + 1} van ${kraanN(task)}</span> <span class="chip" id="kTime">Tijd ${Math.floor(kr.time)} s</span>${rec ? ` <span class="chip rec">Record ${rec} s</span>` : ''}`;
}
function nextWord(intro) {
  const w = task.words[kr.i];
  task.word = w; task.choices = kraanChoices(w); task.say = `Zoek het woord: ${w.w}`;
  kr.wordErr = false; S(task).errs = 0;
  task.text = kraanText(); $('taskText').innerHTML = task.text;
  $('answers').innerHTML = task.choices.map(c => `<button class="woord" data-w="${c}">${c}</button>`).join('');
  $('answers').querySelectorAll('.woord').forEach(b => b.onclick = () => onWoord(b));
  speak(intro ? `${PHRASES.p7}|${task.say}` : task.say);
  busy = false;
  const idx = kr.i, myKr = kr;
  setTimeout(() => { if (kr === myKr && kr.i === idx && !busy) kr.running = true; }, intro ? 6500 : 900);
}
async function onWoord(btn) {
  if (busy || btn.classList.contains('wrong') || !kr) return;
  if (btn.dataset.w === task.word.w) {
    kr.running = false; busy = true; btn.classList.add('right'); sfx.good();
    const s = S(task); if (!kr.wordErr) s.goed++; telMee(task, !kr.wordErr, false); task.geteld = false; task.hulp1 = false;
    $('answers').querySelectorAll('.woord').forEach(b => b.disabled = true);
    await hoist(task.word.w);
    kr.i++;
    if (kr.i >= kraanN(task)) return endLees();
    nextWord(false);
  } else {
    btn.classList.add('wrong'); kr.errs++; kr.wordErr = true;
    wrong(PHRASES.p8);
  }
}
async function endLees() {
  busy = true; kr.running = false;
  const sec = Math.max(1, Math.round(kr.time)); const lv = recKey(task); const rec = records[lv];
  const isRec = !rec || sec < rec; if (isRec) records[lv] = sec; save();
  const s = S(task);
  let nieuw = null;
  if (!task.zwaar && task.lv === s.niveau) {
    const n = s.hist.length, som = s.hist.reduce((a, b) => a + b, 0), grens = isGrens('lezen');
    if (grens ? (s.instap ? kr.errs === 0 : n >= 10 && som >= 9) : kr.errs <= 1) nieuw = omhoog('lezen');
    else if (kr.errs >= 4) omlaag('lezen', grensOnder('lezen') && !(n >= 8 && s.hist.slice(-8).reduce((a, b) => a + b, 0) <= 3));
    save();
  }
  $('answers').innerHTML = '';
  $('taskText').innerHTML = isRec ? `Nieuw record: <span class="num">${sec}</span> seconden.` : `Je tijd: <span class="num">${sec}</span> seconden. Je record is <span class="num">${rec}</span> seconden.`;
  toast(nieuw ? 'Nieuwe helm!' : isRec ? 'Record!' : 'Klaar!'); sfx.good();
  speak(nieuw ? PHRASES.nh0 : isRec ? PHRASES.p11 : PHRASES.p10);
  goCam('kraanTop');
  await wait(nieuw ? 5 : 3.6);
  kr = null; taskIndex++; renderCones();
  nextTask();
}

/* ---------------- Dieplader: rekenen met hekken en paaltjes (bonus) ---------------- */
const DTYPES = ['sprong', 'tiental', 'tientallen', 'verhaal'];
const pick = (arr) => arr[rand(0, arr.length - 1)];
function choicesD(ans, extra = [], max = 100) {
  const set = new Set([ans]);
  const cands = shuffle([...extra, ans + 1, ans - 1, ans + 2, ans - 2].filter(v => Number.isInteger(v) && v >= 0 && v <= max && v !== ans));
  for (const c of cands) { if (set.size >= 4) break; set.add(c); }
  let k = 3; while (set.size < 4 && k < 60) { if (ans + k <= max) set.add(ans + k); else if (ans - k >= 0) set.add(ans - k); k++; }
  return [...set].sort((a, b) => a - b);
}
const VERHAAL = {
  hek:   { op: '-', text: (a, b) => `De dieplader heeft ${N(a)} hekken. Er gaan er ${N(b)} van de wagen af. Hoeveel hekken zijn er nog?`,
           say: (a, b) => `De dieplader heeft ${a} hekken. | Er gaan er ${b} van de wagen af. | Hoeveel hekken zijn er nog?` },
  paal:  { op: '-', text: (a, b) => `Er staan ${N(a)} paaltjes langs de weg. De graver haalt er ${N(b)} uit de grond. Hoeveel paaltjes staan er nog?`,
           say: (a, b) => `Er staan ${a} paaltjes langs de weg. | De graver haalt er ${b} uit de grond. | Hoeveel paaltjes staan er nog?` },
  pion:  { op: '+', text: (a, b) => `Op de bouwplaats staan ${N(a)} pionnen. De dieplader brengt er nog ${N(b)}. Hoeveel pionnen zijn het nu?`,
           say: (a, b) => `Op de bouwplaats staan ${a} pionnen. | De dieplader brengt er nog ${b}. | Hoeveel pionnen zijn het nu?` },
  bord:  { op: '+', text: (a, b) => `Bram heeft ${N(a)} bordjes. Hij krijgt er nog ${N(b)}. Hoeveel bordjes heeft hij nu?`,
           say: (a, b) => `Bram heeft ${a} bordjes. | Hij krijgt er nog ${b}. | Hoeveel bordjes heeft hij nu?` },
  steen: { op: 'v', text: (a, b) => `De kraan heeft ${N(a)} stenen. De shovel heeft er ${N(b)}. Hoeveel stenen heeft de kraan meer?`,
           say: (a, b) => `De kraan heeft ${a} stenen. | De shovel heeft: ${b}. | Hoeveel stenen heeft de kraan meer?` },
  bundel:{ op: 'x', text: (n) => `In een bundel zitten ${N(10)} hekken. De dieplader heeft ${N(n)} bundels. Hoeveel hekken zijn dat?`,
           say: (n) => `In een bundel zitten tien hekken. | De dieplader heeft ${n} bundels. | Hoeveel hekken zijn dat?` },
};
function makeDlTask(t) {
  const lv = t.lv; t.mode = 'kies';
  if (t.type === 'sprong') {
    const step = lv === 1 ? 2 : lv === 2 ? pick([2, 5, 10]) : pick([2, 5, 10]);
    const back = (lv === 3 && Math.random() < .5) || (lv === 1 && Math.random() < .3);
    let start;
    if (lv === 1) start = rand(0, 10);   // M3: sprongen van 2 vanaf elk getal, tot 20
    else if (lv === 2) start = step === 2 ? 2 * rand(3, 15) : step === 5 ? 5 * rand(0, 5) : 10 * rand(0, 4);
    else start = step === 2 ? 2 * rand(5, 20) : step === 5 ? 5 * rand(2, 12) : rand(1, 9) + 10 * rand(0, 3);
    let values = Array.from({ length: N_POSTS }, (_, i) => start + i * step);
    if (back) values = values.reverse();
    const gap = rand(lv === 1 ? 3 : lv === 2 ? 2 : 1, N_POSTS - 1);
    const ans = values[gap];
    Object.assign(t, { step, back, values, gap, answer: ans,
      text: `Spring ${back ? 'terug ' : ''}in stappen van ${N(step)}. Welk getal hoort op het lege paaltje?`,
      say: `${back ? 'Spring terug in stappen van' : 'Spring in stappen van'}: ${step}. | Welk getal hoort op het lege paaltje?` });
    t.choices = choicesD(ans, [ans + step, ans - step, ans + 1, ans - 1, values[gap - 1] + 1]);
  }
  if (t.type === 'tiental') {
    let a, b;
    if (lv === 1) { b = 10; a = rand(1, 9); }
    else if (lv === 2) { b = 10 * rand(2, 3); a = b - 10 + rand(1, 8); }
    else { b = 10 * rand(4, 9); a = b - 10 + rand(1, 8); }
    const ans = b - a;
    Object.assign(t, { a, b, answer: ans,
      text: `Op de dieplader passen ${N(b)} hekken. Er staan er al ${N(a)} op de wagen. Hoeveel kunnen er nog bij?<br><span class="som">${a} + ? = ${b}</span>`,
      say: `Op de dieplader passen ${b} hekken. | Er staan er al ${a} op de wagen. | Hoeveel kunnen er nog bij?` });
    t.choices = choicesD(ans, [ans + 1, ans - 1, b, a % 10, 10 - ans]);
  }
  if (t.type === 'tientallen') {
    const max = lv === 1 ? 5 : 10;
    const op = lv === 1 ? '+' : pick(['+', '-']);
    let na, nb;
    if (op === '+') { na = rand(1, max - 1); nb = rand(1, max - na); }
    else { na = rand(2, lv === 2 ? 5 : 10); nb = rand(1, na - 1); }
    const a = na * 10, b = nb * 10, ans = op === '+' ? a + b : a - b;
    Object.assign(t, { a, b, op, answer: ans,
      text: `Hoeveel is ${N(a)} ${op === '+' ? '+' : '−'} ${N(b)}?`,
      say: `Hoeveel is ${a} ${op === '+' ? 'plus' : 'min'} ${b}?` });
    t.choices = choicesD(ans, [ans + 10, ans - 10, ans / 10, a + nb, op === '+' ? a - b : a + b]);
  }
  if (t.type === 'verhaal') {
    const kinds = lv === 1 ? ['hek', 'pion', 'bord'] : lv === 2 ? ['hek', 'pion', 'bord', 'paal'] : ['hek', 'pion', 'paal', 'steen', 'bundel', 'bundel'];
    const kind = pick(kinds), V = VERHAAL[kind];
    let a, b, ans;
    if (V.op === '+') { a = lv === 1 ? rand(2, 6) : rand(8, 15); b = rand(1, lv === 1 ? 4 : 5); if (a + b > 20) b = 20 - a; ans = a + b; }
    else if (V.op === '-') { a = lv === 1 ? rand(4, 10) : rand(11, 20); b = rand(1, lv === 1 ? Math.min(4, a - 1) : 8); ans = a - b; }
    else if (V.op === 'v') { a = rand(6, 10); b = rand(2, a - 1); ans = a - b; }
    else { a = rand(2, 9); b = 0; ans = a * 10; }
    Object.assign(t, { kind, a, b, answer: ans, text: V.op === 'x' ? V.text(a) : V.text(a, b), say: V.op === 'x' ? V.say(a) : V.say(a, b) });
    t.choices = V.op === 'x' ? choicesD(ans, [ans + 10, ans - 10, a, a + 10]) : choicesD(ans, [a + b, Math.abs(a - b), a, ans + 1, ans - 1], 20);
  }
  return t;
}

async function startDl(t) {
  if (t.groot) {   // alleen de som; na elk goed antwoord komt er een hek op de wagen
    goCam('dieplader'); clearArcs(); gapMark.visible = false; posts.forEach(p => p.group.visible = false);
    $('taskText').innerHTML = t.text; speak(t.say);
    if (Math.abs(dieplader.group.position.x - DL_HOME) > .05) await driveDl(DL_HOME, .8);
    if (!dl.groot || dieplader.cargo.children.length >= 10) { clearCargo(); dl.ghosts = []; dl.groot = true; }
    busy = false; renderAnswers(); return;
  }
  dl.groot = false;
  $('taskText').innerHTML = t.text;
  speak(t.say);
  if (t.type === 'sprong') await setupSprong(t); else await setupHek(t);
  busy = false;
  renderAnswers();
}
async function setupSprong(t) {
  goCam('paaltjes');
  clearArcs(); gapMark.visible = false;
  if (Math.abs(dieplader.group.position.x - DL_HOME) > .05) await driveDl(DL_HOME, .8);
  clearCargo();
  const lp = makePost(); lp.draw('?', 'q'); lp.group.position.set(-1.9, 0, 0); lp.group.scale.set(.75, .75, .75);
  dieplader.cargo.add(lp.group); dl.loosePost = lp;
  posts.forEach(p => p.group.visible = false);
  const lbl = (t.back ? '−' : '+') + t.step;
  for (let i = 0; i < N_POSTS; i++) {
    if (i === t.gap) { gapMark.visible = true; gapMark.position.set(postX(i), .04, PATH_Z); }
    else {
      const p = posts[i]; p.draw(String(t.values[i])); p.group.visible = true; p.group.scale.set(.01, .01, .01);
      tween(p.group.scale, { x: 1, y: 1, z: 1 }, .35, null, true); sfx.tap();
    }
    if (i > 0 && i !== t.gap && i - 1 !== t.gap) addArc(i - 1, lbl, t.back);
    await wait(.32);
  }
}
async function sprongDone(t) {
  const gx = postX(t.gap), lp = dl.loosePost;
  Object.assign(camGoal, { tx: Math.max(CAMS.paaltjes.tx, gx + 1.2) });
  await driveDl(gx + 1.9, .9);
  scene.attach(lp.group);
  sfx.hydraulic();
  await tween(lp.group.position, { y: 1.4 }, .25);
  await Promise.all([tween(lp.group.position, { x: gx, z: PATH_Z }, .45), tween(lp.group.scale, { x: 1, y: 1, z: 1 }, .45)]);
  await tween(lp.group.position, { y: 0 }, .2);
  sfx.plop(); dust(new THREE.Vector3(gx, .2, PATH_Z), 6);
  scene.remove(lp.group); dl.loosePost = null; gapMark.visible = false;
  const p = posts[t.gap]; p.draw(String(t.answer), 'ok'); p.group.visible = true; p.group.scale.set(1, 1, 1);
  const lbl = (t.back ? '−' : '+') + t.step;
  if (t.gap > 0) addArc(t.gap - 1, lbl, t.back);
  await wait(.25);
  if (t.gap < N_POSTS - 1) addArc(t.gap, lbl, t.back);
  await wait(.6);
}
async function setupHek(t) {
  goCam('dieplader');
  clearArcs(); gapMark.visible = false; posts.forEach(p => p.group.visible = false);
  if (Math.abs(dieplader.group.position.x - DL_HOME) > .05) await driveDl(DL_HOME, .8);
  clearCargo(); dl.ghosts = [];
  const stagger = (i) => .05 + i * .06;
  const H = t.hulp || 'vol';
  if (H === 'geen') { await wait(.6); return; }      // alleen de som: niets op de wagen
  if (H === 'half') {                                  // alleen de beginsituatie, geen spookvakjes of animatie
    if (t.type === 'tiental') { const packs = Math.floor(t.a / 10); for (let i = 0; i < packs; i++) putItem('pak', 10 + i, 'y', stagger(i)); for (let i = 0; i < t.a % 10; i++) putItem('hek', i, null, stagger(packs + i)); }
    else if (t.type === 'tientallen') for (let i = 0; i < t.a / 10; i++) putItem('pak', i, 'y', stagger(i));
    else { const V = VERHAAL[t.kind]; const k = V.op === 'x' ? 'pak' : V.op === 'v' ? 'steen' : t.kind; for (let i = 0; i < t.a; i++) putItem(k, i, V.op === 'x' ? 'y' : V.op === 'v' ? 'g' : null, stagger(i)); }
    await wait(1.2); return;
  }
  if (t.type === 'tiental') {
    const packs = Math.floor(t.a / 10), loose = t.a % 10;
    for (let i = 0; i < packs; i++) putItem('pak', 10 + i, 'y', stagger(i));
    for (let i = 0; i < 10; i++) { const m = putItem(i < loose ? 'hek' : 'ghost', i, null, i < loose ? stagger(packs + i) : -1); if (i >= loose) dl.ghosts.push(m); }
    await wait(1.2);
  }
  if (t.type === 'tientallen') {
    const na = t.a / 10, nb = t.b / 10;
    for (let i = 0; i < na; i++) putItem('pak', i, 'y', stagger(i));
    await wait(2.0);
    if (t.op === '+') { for (let i = 0; i < nb; i++) putItem('pak', na + i, 'o', i * .3); await wait(nb * .3 + .5); }
    else { const ms = dieplader.cargo.children.slice(na - nb); await Promise.all(ms.map((m, i) => flyOff(m, i * .25))); }
  }
  if (t.type === 'verhaal') {
    const V = VERHAAL[t.kind];
    if (V.op === 'x') { for (let i = 0; i < t.a; i++) putItem('pak', i, 'y', stagger(i)); await wait(1.2); }
    else if (V.op === 'v') {
      for (let i = 0; i < t.a; i++) putItem('steen', i, 'g', stagger(i));
      await wait(1.6);
      for (let i = 0; i < t.b; i++) putItem('steen', 10 + i, 'b', stagger(i));
      await wait(1.0);
    } else {
      for (let i = 0; i < t.a; i++) putItem(t.kind, i, null, stagger(i));
      await wait(2.4);
      if (V.op === '+') { for (let i = 0; i < t.b; i++) putItem(t.kind, t.a + i, null, i * .28); await wait(t.b * .28 + .5); }
      else { const ms = dieplader.cargo.children.slice(t.a - t.b); await Promise.all(ms.map((m, i) => flyOff(m, i * .2))); }
    }
  }
}
/* eindsituatie op de wagen zetten (na een goed antwoord bij minder hulp) */
function finalCargo(t) {
  clearCargo(); dl.ghosts = [];
  const st = (i) => i * .05;
  if (t.type === 'tiental') { const packs = Math.floor(t.a / 10), loose = t.a % 10; for (let i = 0; i < packs; i++) putItem('pak', 10 + i, 'y', st(i)); for (let i = 0; i < 10; i++) putItem('hek', i, i < loose ? null : 'ok', st(packs + i)); return; }
  if (t.type === 'tientallen') { const n = (t.op === '+' ? t.a + t.b : t.a - t.b) / 10; for (let i = 0; i < n; i++) putItem('pak', i, i < t.a / 10 ? 'y' : 'o', st(i)); return; }
  const V = VERHAAL[t.kind];
  if (V.op === 'x') { for (let i = 0; i < t.a; i++) putItem('pak', i, 'y', st(i)); return; }
  if (V.op === 'v') { for (let i = 0; i < t.a; i++) putItem('steen', i, 'g', st(i)); for (let i = 0; i < t.b; i++) putItem('steen', 10 + i, 'b', st(i)); return; }
  const n = V.op === '+' ? t.a + t.b : t.a - t.b;
  for (let i = 0; i < n; i++) putItem(t.kind, i, null, st(i));
}
async function hekDone(t) {
  if ((t.hulp || 'vol') !== 'vol') { finalCargo(t); await wait(.5 + 20 * .05); }
  else if (t.type === 'tiental' && dl.ghosts) {
    for (const [k, g] of dl.ghosts.entries()) { dieplader.cargo.remove(g); putItem('hek', g.userData.i, 'ok', k * .12); }
    dl.ghosts = [];
    await wait(.6 + 10 * .05);
  } else {
    dieplader.cargo.children.forEach((m, i) => tween(m.position, { y: .25 }, .15, () => tween(m.position, { y: 0 }, .2), false, i * .03));
    await wait(.9);
  }
  sfx.engine(.6);
  await wait(.4);
}
const dl = { loosePost: null, ghosts: [] };
function lijnSvg(t) {
  const { values, gap, back, step } = t, W = 96, w = W * values.length + 20, h = 170;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" xmlns="http://www.w3.org/2000/svg">`;
  const col = back ? '#E8483B' : '#2F7DD1';
  values.forEach((v, i) => {
    const x = 10 + i * W + W / 2;
    if (i > 0) s += `<g class="kt" style="animation-delay:${i * .45}s"><path d="M${x - W + 14} 70 Q${x - W / 2} 18 ${x - 14} 70" stroke="${col}" stroke-width="5" fill="none"/><path d="M${x - 24} 62l10 8 3-12" stroke="${col}" stroke-width="5" fill="none" stroke-linecap="round"/><text x="${x - W / 2}" y="36" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="24" fill="${col}">${back ? '−' : '+'}${step}</text></g>`;
    s += `<g class="kt" style="animation-delay:${i * .45}s"><rect x="${x - 36}" y="82" width="72" height="54" rx="8" fill="${i === gap ? '#9FDB8A' : '#fff'}" stroke="#1d1d1d" stroke-width="4"/><text x="${x}" y="122" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="34" fill="#1d1d1d">${v}</text><rect x="${x - 5}" y="136" width="10" height="28" fill="#E8483B"/></g>`;
  });
  return s + `<style>.kt{animation:bin .35s both}@keyframes bin{from{opacity:0;transform:translateY(-14px)}}</style></svg>`;
}
function packsSvg(nA, nB, crossB) {
  const n = nA + nB, W = 62, w = Math.max(1, n) * W + 20, h = 96;
  let s = `<svg viewBox="0 0 ${w} ${h}" width="${w}" xmlns="http://www.w3.org/2000/svg">`;
  for (let i = 0; i < n; i++) {
    const x = 10 + i * W, b = i >= nA, col = b && !crossB ? '#FF7A1A' : '#FFC61A';
    s += `<g class="kt" style="animation-delay:${i * .25}s"><rect x="${x + 4}" y="14" width="${W - 10}" height="64" rx="8" fill="#b9bec4" stroke="#1d1d1d" stroke-width="3"/><rect x="${x + 4}" y="38" width="${W - 10}" height="16" fill="${col}"/><circle cx="${x + W / 2 - 1}" cy="46" r="17" fill="#fff" stroke="#1d1d1d" stroke-width="3"/><text x="${x + W / 2 - 1}" y="54" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="20" fill="#1d1d1d">10</text>`;
    if (b && crossB) s += `<path d="M${x + 8} 18L${x + W - 10} 74M${x + W - 10} 18L${x + 8} 74" stroke="#E8483B" stroke-width="6" stroke-linecap="round"/>`;
    s += `</g>`;
  }
  return s + `<style>.kt{animation:bin .35s both}@keyframes bin{from{opacity:0;transform:translateY(-14px)}}</style></svg>`;
}
function uitlegDl(t) {
  const fill2 = (fn) => [0, 1].map(r => Array.from({ length: 10 }, (_, i) => fn(r * 10 + i)));
  const tens = (from, to, stepv) => { const r = []; for (let v = from; stepv > 0 ? v <= to : v >= to; v += stepv) r.push(v); return r; };
  if (t.type === 'sprong') {
    const seq = t.values.slice(0, t.gap + 1);
    return { title: t.back ? 'Terug springen' : 'Springen langs de paaltjes', visual: lijnSvg(t),
      text: `Spring steeds ${t.step} ${t.back ? 'terug' : 'verder'}: ${seq.join(', ')}. Op het lege paaltje hoort ${t.answer}.`,
      say: `${t.back ? 'Je springt steeds terug' : 'Je springt steeds'}: ${t.step}. | We tellen samen: | ${seq.join(', ')}.` };
  }
  if (t.type === 'tiental') {
    const { a, b } = t, ans = b - a, loose = a % 10, seq = Array.from({ length: ans }, (_, i) => a + i + 1);
    const row = Array.from({ length: 10 }, (_, i) => i < loose ? Y : G);
    const nums = Array.from({ length: 10 }, (_, i) => i < loose ? '' : b - 10 + i + 1);
    return { title: 'Vul aan tot een heel tiental',
      visual: (a >= 10 ? packsSvg(Math.floor(a / 10), 0) : '') + dots({ rows: [row], numbers: [nums] }),
      text: `Begin bij ${a}. Tel door tot ${b}: ${seq.join(', ')}. Dat zijn er ${ans}. Dus ${a} + ${ans} = ${b}.`,
      say: `Begin bij: ${a}. Tel door tot: ${b}. | ${seq.join(', ')}. | Dat zijn er: ${ans}. | Dus ${a} plus ${ans} is ${b}.` };
  }
  if (t.type === 'tientallen') {
    const { a, b, op } = t, seqA = tens(10, a, 10);
    if (op === '+') {
      const seqB = tens(a + 10, a + b, 10);
      return { title: 'Tellen met bundels van 10', visual: packsSvg(a / 10, b / 10),
        text: `Tel in tientallen: ${seqA.join(', ')}. Er komen er nog ${b} bij: ${seqB.join(', ')}. Dus ${a} + ${b} = ${a + b}.`,
        say: `Tel in tientallen. | ${seqA.join(', ')}. | Er komen nog bij: ${b}. | ${seqB.join(', ')}. | Dus ${a} plus ${b} is ${a + b}.` };
    }
    const seqB = tens(a - 10, a - b, -10);
    return { title: 'Bundels van 10 eraf', visual: packsSvg(a / 10 - b / 10, b / 10, true),
      text: `Tel in tientallen: ${seqA.join(', ')}. Er gaan er ${b} af. Tel terug: ${seqB.join(', ')}. Dus ${a} − ${b} = ${a - b}.`,
      say: `Tel in tientallen. | ${seqA.join(', ')}. | Er gaan af: ${b}. | Tel terug. | ${seqB.join(', ')}. | Dus ${a} min ${b} is ${a - b}.` };
  }
  if (t.type === 'verhaal') {
    const { a, b, kind } = t, V = VERHAAL[kind];
    if (V.op === '+') {
      const seq = Array.from({ length: b }, (_, i) => a + i + 1);
      return { title: 'Erbij is meer', visual: dots({ rows: fill2(i => i < a ? Y : i < a + b ? O : null).filter((r, k) => k === 0 || a + b > 10), numbers: fill2(i => i >= a && i < a + b ? i + 1 : '') }),
        text: `Begin bij ${a}. Tel verder: ${seq.join(', ')}. Dus ${a} + ${b} = ${a + b}.`,
        say: `Erbij betekent: het worden er meer. Begin bij: ${a}. Tel dan verder. ${seq.join(', ')}. Dus ${a} plus ${b} is ${a + b}.` };
    }
    if (V.op === '-') {
      return { title: 'Eraf is minder', visual: dots({ rows: fill2(i => i < a - b ? Y : i < a ? Y + 'X' : null).filter((r, k) => k === 0 || a > 10) }),
        text: `Er zijn ${a}. Streep er ${b} weg. Tel wat er over is: ${a - b}.`,
        say: `Eraf betekent: het worden er minder. Er zijn er: ${a}. Deze gaan eraf: ${b}. Tel wat er over blijft. Dat zijn er: ${a - b}.` };
    }
    if (V.op === 'v') {
      return { title: 'Wie heeft er meer?', visual: dots({ rows: [Array.from({ length: 10 }, (_, i) => i < b ? Y : i < a ? G : null), Array.from({ length: 10 }, (_, i) => i < b ? O : null)] }),
        text: `Zet ze naast elkaar. De kraan heeft ${a - b} stenen meer: de groene.`,
        say: `Zet ze naast elkaar. | Tel wat de kraan meer heeft. | Dat zijn er: ${a - b}.` };
    }
    const seq = tens(10, a * 10, 10);
    return { title: 'Tellen met bundels van 10', visual: packsSvg(a, 0),
      text: `Tel in tientallen: ${seq.join(', ')}. Dus ${a} bundels zijn ${a * 10} hekken.`,
      say: `Tel in tientallen. | ${seq.join(', ')}. | Dus ${a} bundels zijn ${a * 10} hekken.` };
  }
}

/* ---------------- Werkbon ---------------- */
const WERKBON_LEN = 8;
let werkbon = [], taskIndex = 0, task = null, busy = false, scoopCount = 0;
let werkbonBonus = false;
/* ---------------- Niveaus: omhoog, omlaag en kiezen wat aan de beurt is ---------------- */
const vandaag = () => Math.floor((Date.now() - new Date(2026, 0, 1).getTime()) / 864e5) + 1;
const isGrens = (type) => { const s = stats[type]; return s.niveau >= maxNiv(type) || labelVan(type, s.niveau) !== labelVan(type, s.niveau + 1); };
const grensOnder = (type) => { const s = stats[type]; return s.niveau > 1 && labelVan(type, s.niveau) !== labelVan(type, s.niveau - 1); };
/* geeft het label terug als er voor het eerst een heel Cito-moment gehaald is */
function omhoog(type) {
  const s = stats[type], grens = isGrens(type), li = labelIdx(type, s.niveau);
  let nieuw = null;
  if (grens && !s.geh[li]) { s.geh[li] = vandaag(); nieuw = LABELS[li]; }
  if (s.niveau < maxNiv(type)) { s.niveau++; s.hist = grens ? [] : s.hist.slice(-1); }   // binnen een niveau telt de laatste goede mee else s.klaar = true;
  s.streak = 0; s.errs = 0;
  return nieuw;
}
function omlaag(type, nietOver) {
  const s = stats[type];
  if (s.niveau <= 1 || nietOver || (type === 'tellen' && s.niveau === 2)) return;   // zand scheppen komt niet meer terug
  s.niveau--; s.hist = []; s.klaar = false; s.streak = 0;
}
/* hoeveel goede antwoorden achter elkaar er nodig zijn voor de volgende stap */
function reeksNodig(type) {
  const s = stats[type], kans = type === 'bordjes' || type === 'woorden' ? 1 : 0;   // drie antwoorden: gokken lukt sneller, dus eentje meer
  return isGrens(type) ? (s.instap ? 3 : 4) + kans : s.instap ? 1 : 2;   // foutloos gaat snel, na twee fouten iets meer bewijs
}
/* Alleen de eerste poging telt mee, zonder hulp en alleen op de stap waar hij nu zit. */
function telMee(t, ok, beslis = true) {
  if (!t || t.zwaar || t.geteld) return null;
  t.geteld = true;
  const type = t.type, s = stats[type]; s.dag = vandaag();
  if (t.lv !== s.niveau || (ok && t.hulp1)) return null;
  if (!ok && s.hist.includes(0)) s.instap = false;   // één foutje mag, bij twee stopt het snelle zoeken
  s.hist.push(ok ? 1 : 0); if (s.hist.length > 10) s.hist.shift();
  if (!beslis) return null;
  const h = s.hist, n = h.length, som = h.reduce((a, b) => a + b, 0);
  if (ok && (h.slice(-reeksNodig(type)).every(x => x) && n >= reeksNodig(type) || (isGrens(type) && n >= 10 && som >= 8))) return omhoog(type);
  if (!ok && n >= 5 && h.slice(-5).reduce((a, b) => a + b, 0) <= 2) omlaag(type);   // te snel gegaan: ook vlot weer terug
  return null;
}
/* meestal de stap waar hij zit; soms een stapje terug, zodat het blijft hangen */
function kiesStap(type) {
  const s = stats[type], n = s.niveau;
  if (n < 2 || labelIdx(type, n) < 1 || s.instap) return n;
  const laagst = NIV[type].indexOf('E3') + 1 || 1;
  if (s.klaar && Math.random() < .3) return rand(Math.min(laagst, n - 1), n - 1);
  return Math.random() < .1 ? n - 1 : n;
}
const pct10 = (s) => s.hist.length ? Math.round(100 * s.hist.reduce((a, b) => a + b, 0) / s.hist.length) : null;
/* wat achterblijft of lang niet geoefend is, komt vaker op de werkbon */
function gewicht(type) {
  const s = stats[type], d = labelIdx(type, s.niveau) - doelIdx();
  let w = 1;
  if (d < 0) w += 1.2 * -d; else if (d > 0) w *= .75;
  if (s.hist.length >= 5 && pct10(s) < 70) w += 1;
  if (!s.dag || vandaag() - s.dag > 7) w += 1;
  return w;
}
function trek(lijst, n) {
  const over = [...lijst], uit = [];
  while (uit.length < n && over.length) {
    let r = Math.random() * over.reduce((a, k) => a + gewicht(k), 0), i = 0;
    while (i < over.length - 1 && (r -= gewicht(over[i])) > 0) i++;
    uit.push(over.splice(i, 1)[0]);
  }
  return uit;
}
/* de onderdelen met de laagste stand, voor de groeiklus */
function zwakste(n) {
  const stand = (k) => stats[k].klaar ? 9 : labelIdx(k, stats[k].niveau) + (stats[k].niveau - NIV[k].indexOf(labelVan(k, stats[k].niveau)) - 1) / 10 + (stats[k].hist.length ? pct10(stats[k]) / 1000 : 0);
  return shuffle(REKENEN.concat(['spellen', 'woorden'])).sort((a, b) => stand(a) - stand(b)).slice(0, n);
}
const SHOVEL = ['tellen', 'erbij', 'eraf', 'splitsen', 'tien_en'];
function newWerkbon(bonus = false) {
  const f = settings.focus;
  werkbonBonus = bonus || f === 'dieplader';
  if (werkbonBonus) werkbon = shuffle(['sprong', 'sprong', 'tiental', 'tientallen', 'verhaal', 'verhaal']);
  else if (f === 'groei') { const [a, b] = zwakste(2); werkbon = shuffle([Array(5).fill(a), Array(5).fill(b)]).flat(); }
  else if (f === 'shovel') werkbon = [...trek(SHOVEL, 4), ...trek(SHOVEL, 4)];
  else if (f === 'graver') werkbon = Array(6).fill('spellen');
  else if (f === 'kraan') werkbon = ['lezen', 'lezen'];
  else if (f === 'bordjes') werkbon = Array(4).fill('bordjes');
  else if (f === 'woorden') werkbon = Array(6).fill('woorden');
  else if (f === 'tafel') werkbon = shuffle([...TAFEL, ...TAFEL]);
  else {
    // vijf rekensoorten per werkbon; de drie die het meest nodig hebben krijgen er twee
    const maal = (l, n) => l.map(k => Array(n).fill(k)), eerst = trek(SHOVEL, 2);
    const reken = [...eerst, ...trek(DTYPES, 2), ...trek(TAFEL, 1)].sort((a, b) => gewicht(b) - gewicht(a) || Math.random() - .5);
    werkbon = shuffle([...maal(reken.slice(0, 3), 2), ...maal(reken.slice(3), 1), ['spellen', 'spellen'], ['lezen'], ...maal(trek(['bordjes', 'woorden'], 1), 2)]).flat();
  }
  werkbonZwaar = 0;
  taskIndex = 0; curMachine = null; renderCones();
}
function newWerkbonZwaar(L) {
  werkbonBonus = false; werkbonZwaar = L;
  werkbon = ZWAAR[L - 1].lees ? ['lezen', 'lezen'] : ['spellen', 'spellen', 'spellen', 'spellen', 'lezen'];
  taskIndex = 0; curMachine = null; renderCones();
}
function renderCones() {
  $('stopBtn').classList.toggle('hidden', !werkbonZwaar || taskIndex >= werkbon.length);
  const html = [];
  for (let i = 0; i < werkbon.length; i++) html.push(`<svg class="cone ${i < taskIndex ? 'on' : ''}" viewBox="0 0 22 26"><path class="body" d="M8 2h6l6 20H2z"/><rect x="5" y="9" width="12" height="3" fill="#fff"/><rect x="3" y="15" width="16" height="3" fill="#fff"/><rect x="0" y="22" width="22" height="4" rx="1" fill="#1d1d1d"/></svg>`);
  $('cones').innerHTML = html.join('');
}

let shovelGroot = false;
async function startTask(t) {
  task = t; busy = true; scoopCount = 0;
  $('spots').classList.add('hidden'); $('panel').classList.toggle('lees', !!t.tekst);
  $('answers').innerHTML = '';
  if (t.type === 'spellen') return startSpel(t);
  if (t.type === 'lezen') return startLees(t);
  if (t.type === 'bordjes') return t.tekst ? startTekst(t) : startBord(t);
  if (t.type === 'woorden') return t.bet ? startBet(t) : startWoord(t);
  if (TAFEL.includes(t.type)) return startTafel(t);
  if (DTYPES.includes(t.type)) return startDl(t);
  $('taskText').innerHTML = t.text;
  if (t.groot) {
    // de som staat op het bord; na elk goed antwoord gooit de shovel een schep in de kiepwagen
    if (!shovelGroot || truckA.piles.children.length >= 10) setPiles(truckA, 0);
    if (!shovelGroot) { truckA.ghosts.clear(); setPiles(truckB, 0); truckA.tarp.hide(); truckB.tarp.hide(); signB.group.visible = false; truckB.group.visible = true; }
    shovelGroot = true; sign.draw(t.sign || '?');
    goCam('site'); speak(t.say); busy = false; renderAnswers(); return;
  }
  shovelGroot = false;
  // scène klaarzetten
  setPiles(truckA, 0); truckA.ghosts.clear(); setPiles(truckB, 0);
  truckA.tarp.hide(); truckB.tarp.hide();
  const H = t.hulp || 'vol';
  truckB.group.visible = true; signB.group.visible = false;
  if (t.type === 'tellen' && t.n) sign.draw(String(t.n), 'scheppen');
  else if (t.type === 'erbij' || t.type === 'eraf') {
    const op = t.type === 'erbij' ? '+' : '−';
    sign.draw(H === 'geen' ? `${t.a} ${op} ${t.b}` : H === 'half' ? `${op} ${t.b}` : String(t.a));
    if (H !== 'geen') setPiles(truckA, t.a);
    if (H === 'half') truckA.tarp.show(t.a);
  }
  else if (t.type === 'splitsen') {
    sign.draw(H === 'geen' ? `${t.a} + ? = ${t.n}` : String(t.n), H === 'geen' ? '' : 'moet erin');
    if (H !== 'geen') setPiles(truckA, t.a);
    if (H === 'half') truckA.tarp.show(t.a);
    if (t.ghosts) setGhosts(truckA, t.a, t.n);
  }
  else if (t.type === 'tien_en') {
    if (H !== 'geen') { setPiles(truckB, 10); setPiles(truckA, t.n); }
    if (H === 'half') truckA.tarp.show(t.lv === 2 ? '?' : t.n);
    signB.group.visible = true; signB.draw('10', 'vol');
    sign.draw(t.lv === 2 ? String(10 + t.n) : t.lv === 3 ? `10 + ${t.n}` : '?');
  }
  goCam(t.type === 'tien_en' ? 'wide' : 'site');
  speak(t.say);
  // animatie vóór de vraag
  if (t.type === 'erbij' && H !== 'geen') {
    await wait(1.2);
    scoopFast = true;
    for (let i = 0; i < t.b; i++) await scoopTo(truckA, t.a + i);
    scoopFast = false; goHome();
  }
  if (t.type === 'eraf' && H !== 'geen') { await wait(1.4); await tipOff(truckA, t.b); }
  busy = false;
  renderAnswers();
}

function renderAnswers() {
  const box = $('answers');
  if (task.mode === 'schep') {
    box.innerHTML = `
      <button class="act schep" id="schepBtn">Schep!</button>
      <button class="act terug" id="terugBtn">Eentje eruit</button>
      <button class="act klaar" id="klaarBtn">Klaar</button>`;
    $('schepBtn').onclick = onSchep; $('terugBtn').onclick = onTerug; $('klaarBtn').onclick = onKlaarTellen;
  } else {
    const lang = task.choices.some(c => String(c).length > 4);
    const knoppen = task.choices.map(c => `<button class="ans ${lang ? 'lang' : ''}" data-v="${c}">${c}</button>`).join('');
    box.innerHTML = task.pic ? `<div class="q-wrap"><div class="q-pic">${task.pic}</div><div class="q-opts">${knoppen}</div></div>` : knoppen;
    box.querySelectorAll('.ans').forEach(b => b.onclick = () => onChoice(b));
  }
}

async function onSchep() {
  if (busy || scoopCount >= 10) return;
  busy = true; sfx.tap(); setActs(true);
  await scoopTo(truckA, scoopCount); scoopCount++;
  busy = false; setActs(false);
}
function onTerug() {
  if (busy || scoopCount === 0) return;
  sfx.tap();
  const p = truckA.piles.children[truckA.piles.children.length - 1];
  const wp = new THREE.Vector3(); p.getWorldPosition(wp); dust(wp, 4); sfx.plop();
  truckA.piles.remove(p); scoopCount--;
}
function setActs(dis) { ['schepBtn', 'terugBtn', 'klaarBtn'].forEach(id => { const b = $(id); if (b) b.disabled = dis; }); }
function onKlaarTellen() {
  if (busy) return;
  if (scoopCount === task.n) return correct();
  wrong(scoopCount < task.n ? `Je hebt er nu: ${scoopCount}. Er moeten er meer in.` : `Je hebt er nu: ${scoopCount}. Dat zijn er te veel.`);
}
function onChoice(btn) {
  if (busy || btn.classList.contains('wrong')) return;
  if (btn.dataset.v === String(task.answer)) { btn.classList.add('right'); correct(); }
  else { btn.classList.add('wrong'); wrong(); }
}

const PRAISE = ['Goed zo!', 'Top!', 'Knap gedaan!', 'Super!', 'Prima!', 'Helemaal goed!'];
async function correct() {
  busy = true; sfx.good();
  const s = S(task); s.goed++; s.streak++;
  if (s.streak >= 3) { s.errs = 0; s.streak = 0; }
  const nieuw = telMee(task, task.tries === 0);
  save();
  if (nieuw) { toast('Nieuwe helm!'); speak(PHRASES.nh0); confetti(); }
  else { const p = PRAISE[rand(0, PRAISE.length - 1)]; toast(p); speak(p); }
  taskIndex++; renderCones();
  if (task.tekst || TAFEL.includes(task.type) || task.bet) await wait(1.4);
  else if (task.type === 'bordjes') await bordDone();
  else if (task.groot && DTYPES.includes(task.type)) { putItem('hek', dieplader.cargo.children.length, null, 0); sfx.plop(); await wait(1.3); }
  else if (task.groot) { scoopFast = true; await scoopTo(truckA, truckA.piles.children.length); scoopFast = false; goHome(); }
  else if (DTYPES.includes(task.type)) await (task.type === 'sprong' ? sprongDone(task) : hekDone(task));
  else { await revealShovel(task); await wait(1.1); }
  if (nieuw) await waitSpeech(1);
  if (task.mode === 'schep') goHome();
  nextTask();
}
/* na een goed antwoord: laten zien dat het klopt (zeil eraf of hoopjes verschijnen) */
async function revealShovel(t) {
  const H = t.hulp || 'vol';
  if (H === 'vol' || t.mode === 'schep') return;
  const fin = t.type === 'erbij' ? t.a + t.b : t.type === 'eraf' ? t.a - t.b : t.type === 'splitsen' ? t.n : t.n;
  if (H === 'half') { await liftTarp(truckA.tarp); if (t.type === 'splitsen') { for (let i = t.a; i < t.n; i++) addPile(truckA, i); sfx.plop(); } }
  else {
    setPiles(truckA, fin); if (t.type === 'tien_en') setPiles(truckB, 10);
    for (const tr of [truckA, truckB]) tr.piles.children.forEach((p, i) => { p.scale.set(.01, .01, .01); tween(p.scale, { x: 1, y: .7, z: 1 }, .3, null, false, i * .04); });
    sfx.plop();
  }
  await wait(.5);
}
function wrong(msg) {
  sfx.oops();
  const s = S(task); s.fout++; s.errs++; s.streak = 0; if (!task.tries) netVergeet(task); task.tries++; telMee(task, false, task.type !== 'lezen'); save();
  const th = Number(settings.threshold);
  if (settings.uitleg === 'on' && s.errs >= th) {
    s.errs = 0; s.uitleg++;
    toast('Even uitleg!', true);
    setTimeout(() => openUitleg(task, true), 700);
    return;
  }
  const m = msg || 'Bijna! Kijk nog eens goed.';
  toast('Oeps!', true); speak(m);
  if (task.tekst) return;
  $('taskText').innerHTML = task.text + `<br><small style="font-size:.75em;color:#b4470a">${m}</small>`;
}

let pendingEasier = null;
const MACHINE = (type) => TAFEL.includes(type) ? 'tafel' : type === 'bordjes' ? 'plein' : type === 'woorden' ? 'keet' : type === 'spellen' ? 'graver' : type === 'lezen' ? 'kraan' : DTYPES.includes(type) ? 'dieplader' : 'shovel';
let curMachine = null;
async function nextTask() {
  if (pendingEasier) { const t = pendingEasier; pendingEasier = null; return startTask(t); }
  if (taskIndex >= werkbon.length) return klusKlaar();
  const type = werkbon[taskIndex], m = MACHINE(type), nt = makeTask(type, werkbonZwaar ? undefined : kiesStap(type));
  const intro = nt.tekst ? 'lt0' : nt.bet ? 'wt0' : { shovel: 'p1', graver: 'p2', kraan: 'p3', dieplader: 'p12', plein: 'b0', keet: 'ws0', tafel: 'tf0' }[m];
  if (intro !== curMachine) {
    curMachine = intro; busy = true; task = null; $('panel').classList.remove('lees');
    $('answers').innerHTML = '';
    $('taskText').innerHTML = PHRASES[intro];
    if (nt.tekst) clearBord();
    goCam(m === 'shovel' ? 'site' : m === 'tafel' ? 'keet' : m);
    speak(PHRASES[intro]);
    await waitSpeech(2.4); await wait(.25);
  }
  startTask(nt);
}

/* ---------------- Bordjes: briefje lezen en uitvoeren ---------------- */
const B_ICON = {
  pion: '<svg viewBox="0 0 40 40"><rect x="7" y="33" width="26" height="5" rx="1" fill="#FF7A1A" stroke="#1d1d1d" stroke-width="2"/><path d="M16 5h8l7 28H9z" fill="#FF7A1A" stroke="#1d1d1d" stroke-width="2"/><path d="M13.5 17h13l1.3 5h-15.6z" fill="#fff"/></svg>',
  hek: '<svg viewBox="0 0 40 40"><rect x="4" y="32" width="8" height="5" fill="#c9c9c4" stroke="#1d1d1d" stroke-width="2"/><rect x="28" y="32" width="8" height="5" fill="#c9c9c4" stroke="#1d1d1d" stroke-width="2"/><rect x="6" y="6" width="28" height="26" fill="none" stroke="#5b6168" stroke-width="3"/><path d="M11 7v24M16 7v24M21 7v24M26 7v24M31 7v24" stroke="#5b6168" stroke-width="1.4"/><rect x="13" y="15" width="14" height="6" fill="#FF7A1A"/></svg>',
  ton: '<svg viewBox="0 0 40 40"><rect x="10" y="6" width="20" height="30" rx="4" fill="#FF7A1A" stroke="#1d1d1d" stroke-width="2"/><rect x="10" y="13" width="20" height="4" fill="#fff"/><rect x="10" y="24" width="20" height="4" fill="#fff"/></svg>',
  stop: '<svg viewBox="0 0 40 40"><rect x="18.5" y="22" width="3" height="16" fill="#5b6168"/><path d="M14 3h12l8 8v10l-8 8H14l-8-8V11z" fill="#D7262E" stroke="#1d1d1d" stroke-width="2"/><text x="20" y="20" font-size="8" font-weight="800" fill="#fff" text-anchor="middle" font-family="sans-serif">STOP</text></svg>',
  pijl: '<svg viewBox="0 0 40 40"><rect x="18.5" y="22" width="3" height="16" fill="#5b6168"/><circle cx="20" cy="15" r="12" fill="#1F5FBF" stroke="#1d1d1d" stroke-width="2"/><path d="M12 13h8v-4l7 6-7 6v-4h-8z" fill="#fff"/></svg>',
};
const P_ICON = {
  boom: '<svg viewBox="0 0 40 40"><rect x="17" y="24" width="6" height="13" fill="#B07A45"/><circle cx="20" cy="16" r="12" fill="#3E9B4F"/></svg>',
  vijver: '<svg viewBox="0 0 40 40"><ellipse cx="20" cy="24" rx="17" ry="10" fill="#4FA8DE" stroke="#c9c9c4" stroke-width="3"/><rect x="18" y="16" width="8" height="5" rx="2" fill="#FFD84A"/></svg>',
  bank: '<svg viewBox="0 0 40 40"><rect x="5" y="13" width="30" height="5" fill="#B07A45"/><rect x="5" y="23" width="30" height="5" fill="#B07A45"/><rect x="8" y="28" width="3" height="9" fill="#5b6168"/><rect x="29" y="28" width="3" height="9" fill="#5b6168"/></svg>',
  zandbak: '<svg viewBox="0 0 40 40"><rect x="4" y="18" width="32" height="16" fill="#E9B96E" stroke="#B07A45" stroke-width="4"/><rect x="24" y="12" width="7" height="8" fill="#E8483B"/></svg>',
};
const recentBriefjes = [];
function makeBriefje(lv) {
  const pick = (f) => { for (let k = 0; k < 30; k++) { const z = B_ZIN.filter(f)[rand(0, B_ZIN.filter(f).length - 1)]; if (!recentBriefjes.includes(z.id) || k > 25) return z; } };
  let zinnen;
  if (lv === 1) zinnen = [pick(z => z.f === 'de')];
  else if (lv === 2) zinnen = [Math.random() < .65 ? pick(z => z.f === 'mv') : pick(z => z.f === 'de' && (z.it === 'stop' || z.it === 'pijl'))];
  else {
    const a = pick(z => z.f === 'een' || z.f === 'mv' || (z.f === 'de' && (z.it === 'stop' || z.it === 'pijl')));
    const b = pick(z => z.pl !== a.pl && z.it !== a.it && (z.f === 'een' || z.f === 'mv' || (z.f === 'de' && (z.it === 'stop' || z.it === 'pijl'))));
    zinnen = [a, b];
  }
  for (const z of zinnen) { recentBriefjes.push(z.id); if (recentBriefjes.length > 10) recentBriefjes.shift(); }
  const need = {}; for (const z of zinnen) need[z.pl + ':' + z.it] = (need[z.pl + ':' + z.it] || 0) + z.n;
  return { mode: 'bord', zinnen, need, text: '', say: PHRASES.b4, read: zinnen.map(z => z.s).join('|') };
}
let bord = null;
function startBord(t) {
  goCam('plein');
  clearBord();
  bord = { sel: null, placed: [] };
  $('taskText').innerHTML = `<span class="briefje">${t.zinnen.map(z => `<span class="zin">${z.s}</span>`).join(' ')}</span>`;
  t.text = $('taskText').innerHTML;
  renderBord();
  $('spots').classList.remove('hidden');
  speak(PHRASES.b4);
  busy = false;
}
function clearBord() { while (pleinItems.children.length) pleinItems.remove(pleinItems.children[0]); }
function renderBord() {
  const lab = task.lv < 3;
  $('answers').innerHTML = `<div class="bord-tray">${Object.keys(B_ITEMS).map(k => `<button class="bord-item ${bord.sel === k ? 'sel' : ''}" data-k="${k}" aria-label="${B_ITEMS[k].label}">${B_ICON[k]}${lab ? `<span>${B_ITEMS[k].label}</span>` : ''}</button>`).join('')}
    <button class="act terug" id="bordTerug" ${bord.placed.length ? '' : 'disabled'}>Terug</button>
    <button class="act klaar" id="bordKlaar" ${bord.placed.length ? '' : 'disabled'}>Klaar</button></div>`;
  $('answers').querySelectorAll('.bord-item').forEach(b => b.onclick = () => { if (busy) return; sfx.tap(); bord.sel = b.dataset.k; renderBord(); });
  $('bordTerug').onclick = () => { if (busy) return; const x = bord.placed.pop(); if (x) { sfx.tap(); popBlock(x.obj); } renderBord(); };
  $('bordKlaar').onclick = onBordKlaar;
}
function onSpot(pl) {
  if (busy || !bord || !task || task.type !== 'bordjes') return;
  if (!bord.sel) { toast('Kies eerst een ding', true); sfx.oops(); return; }
  const here = bord.placed.filter(x => x.pl === pl);
  if (here.length >= 4) { toast('Hier is het vol', true); return; }
  const used = new Set(here.map(x => x.k));
  let k = 0; while (used.has(k)) k++;
  const obj = bordItem(bord.sel); const pos = bordSlot(pl, k);
  obj.position.set(pos.x, 1.2, pos.z); obj.rotation.y = (Math.random() - .5) * .3; pleinItems.add(obj);
  tween(obj.position, { y: 0 }, .35, () => { sfx.plop(); dust(dorp.localToWorld(pos.clone().setY(.2)), 3); });
  bord.placed.push({ pl, it: bord.sel, k, obj });
  sfx.tap(); renderBord();
}
function onBordKlaar() {
  if (busy || !bord.placed.length) return;
  const left = { ...task.need }; let allOk = true;
  const keep = [];
  for (const x of bord.placed) { const key = x.pl + ':' + x.it; if (left[key] > 0) { left[key]--; keep.push(x); } else { allOk = false; popBlock(x.obj); } }
  bord.placed = keep;
  if (Object.values(left).some(v => v > 0)) allOk = false;
  renderBord();
  if (allOk) { $('spots').classList.add('hidden'); correct(); } else wrong(PHRASES.b1);
}
async function bordDone() {
  for (const x of bord.placed) tween(x.obj.scale, { x: x.obj.scale.x * 1.25, y: x.obj.scale.y * 1.25, z: x.obj.scale.z * 1.25 }, .25, null, true);
  await wait(1.4);
}
function uitlegBord(t) {
  const vis = `<div class="b-uitleg">${t.zinnen.map(z => `<div class="b-rij"><span class="b-zin">${z.s.replace(B_ITEMS[z.it][z.f === 'mv' ? 'mv' : z.f], m => `<b>${m}</b>`).replace(B_PLACES[z.pl], m => `<b>${m}</b>`)}</span>
    <span class="b-pic">${Array(z.n).fill(B_ICON[z.it]).join('')}</span><span class="b-pijl">→</span><span class="b-pic">${P_ICON[z.pl]}</span></div>`).join('')}</div>`;
  return { title: 'Lees mee', visual: vis,
    text: t.zinnen.length > 1 ? 'Er staan twee dingen op het briefje. Doe eerst het ene, dan het andere. Kijk goed hoeveel het er zijn.' : 'Wat moet je zetten? Hoeveel? En waar? Kies het ding en tik op de plek.',
    say: `${PHRASES.b2}|${t.read}` };
}
// knoppen op de vier plekken: ze volgen de camera
const spotEls = {};
/* ---------------- Teksten lezen en begrijpen (vanaf E3), betekenis van woorden en de tekentafel ---------------- */
const tekstNr = { 4: 0, 5: 0, 6: 0 };   // onthoudt bij welke tekst hij is
function maakTekst(t) {
  const lijst = TEKSTEN[t.lv], x = lijst[tekstNr[t.lv] % lijst.length];
  return Object.assign(t, { mode: 'tekst', tekst: x, qi: 0, opties: x.q.map(q => shuffle([...q[1]])), text: '', say: PHRASES.lt1 });
}
const tekstHtml = (x, geel = -1) => `<span class="lees-titel">${x.t}</span>${x.z.map((z, i) => `<span class="lz ${i === geel ? 'geel' : ''}">${z}</span>`).join(' ')}`;
function startTekst(t) {
  goCam('plein'); clearBord();
  const el = $('taskText'); el.innerHTML = `<span class="lees-tekst">${tekstHtml(t.tekst)}</span>`; el.scrollTop = 0;
  speak(PHRASES.lt1);
  busy = false; renderTekst();
}
function renderTekst() {
  const t = task, q = t.tekst.q[t.qi];
  $('answers').innerHTML = `<div class="lees-vraag"><p class="lees-q"><b>${t.qi + 1}</b>${q[0]}</p>${t.opties[t.qi].map(o => `<button class="opt">${o}</button>`).join('')}</div>`;
  $('answers').querySelectorAll('.opt').forEach(b => b.onclick = () => {
    if (busy || b.classList.contains('wrong')) return;
    if (b.textContent !== q[1][0]) { b.classList.add('wrong'); wrong(); return; }
    b.classList.add('right');
    if (t.qi + 1 >= t.tekst.q.length) { tekstNr[t.lv] = (tekstNr[t.lv] + 1) % TEKSTEN[t.lv].length; correct(); return; }
    // eerste vraag goed: door naar de tweede vraag bij dezelfde tekst
    busy = true; sfx.good();
    const s = stats[t.type]; s.goed++; s.errs = 0;
    const nieuw = telMee(t, t.tries === 0); save();
    toast(nieuw ? 'Nieuwe helm!' : 'Goed zo!'); if (nieuw) { speak(PHRASES.nh0); confetti(); }
    t.qi++; t.tries = 0; t.geteld = false; t.hulp1 = false;
    wait(1.1).then(() => { if (task === t) { busy = false; renderTekst(); } });
  });
}
function uitlegTekst(t) {
  return { title: 'Kijk in de tekst', visual: `<div class="lees-uitleg">${tekstHtml(t.tekst, t.tekst.q[t.qi][2])}</div>`,
    text: t.tekst.q[t.qi][0], say: PHRASES.lt2 };
}
function startBet(t) {
  goCam('keet');
  $('taskText').innerHTML = `<span class="ws-zin">${t.text}</span><span class="bet-q">Wat betekent <b>${t.bet[0]}</b>?</span>`;
  $('answers').innerHTML = `<div class="lees-vraag">${t.choices.map(o => `<button class="opt">${o}</button>`).join('')}</div>`;
  $('answers').querySelectorAll('.opt').forEach(b => b.onclick = () => {
    if (busy || b.classList.contains('wrong')) return;
    if (b.textContent === t.answer) { b.classList.add('right'); correct(); } else { b.classList.add('wrong'); wrong(); }
  });
  t.text = $('taskText').innerHTML; speak(t.say); busy = false;
}
function uitlegBetekenis(t) {
  const x = t.bet;
  return { title: `Wat betekent ${x[0]}?`, visual: `<div class="ws-uitleg"><div class="ws-woord">${x[0]}</div><div class="bet-zin">${x[1]}</div></div>`, text: uitlegBet(x), say: uitlegBet(x) };
}
function startTafel(t) { goCam('keet'); $('taskText').innerHTML = t.text; speak(t.say); busy = false; renderAnswers(); }

{
  const box_ = document.getElementById('spots');
  for (const pl in PLEIN) { const b = document.createElement('button'); b.className = 'spot'; b.setAttribute('aria-label', B_PLACES[pl]); b.innerHTML = '<span>+</span>'; b.onclick = () => onSpot(pl); box_.appendChild(b); spotEls[pl] = b; }
}
const _sv = new THREE.Vector3();
function placeSpots() {
  if ($('spots').classList.contains('hidden')) return;
  for (const pl in PLEIN) {
    _sv.copy(PLEIN[pl]).add(new THREE.Vector3(0, .1, 2.0)); dorp.localToWorld(_sv); _sv.project(camera);
    const el = spotEls[pl]; el.style.left = ((_sv.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - _sv.y) / 2 * innerHeight) + 'px';
  }
}
window.__bord = { get bord() { return bord; }, B_ZIN, onSpot };

/* ---------------- Bouwkeet: woordenschat (zin horen, plaatje kiezen) ---------------- */
const WS = [{"id":"kruiwagen","lv":1,"b":1,"pic":"kruiwagen","zin":"Bram duwt de kruiwagen vol zand.","w":"kruiwagen","u":"Een kruiwagen is een bak met één wiel. Je duwt hem voor je uit.","d":["betonmolen","emmer"]},{"id":"helm","lv":1,"b":1,"pic":"helm","zin":"Op de bouwplaats zet je altijd een helm op.","w":"helm","u":"Een helm is een harde hoed. Hij beschermt je hoofd.","d":["muts","sjaal"]},{"id":"ladder","lv":1,"b":1,"pic":"ladder","zin":"De schilder klimt op de ladder.","w":"ladder","u":"Op een ladder klim je omhoog. Je stapt op de sporten.","d":["steiger","glijbaan"]},{"id":"emmer","lv":1,"b":1,"pic":"emmer","zin":"Doe het water in de emmer.","w":"emmer","u":"Een emmer is een bak met een hengsel. Daar kan water in.","d":["gieter","kruiwagen"]},{"id":"hamer","lv":1,"b":1,"pic":"hamer","zin":"Met de hamer sla je de spijker in het hout.","w":"hamer","u":"Met een hamer sla je ergens hard op, zoals op een spijker.","d":["zaag","schep"]},{"id":"schep","lv":1,"b":1,"pic":"schep","zin":"Met de schep graaf je een kuil.","w":"schep","u":"Een schep heeft een lange steel en een platte, scherpe kant om mee te graven.","d":["hark","bezem"]},{"id":"betonmolen","lv":1,"b":1,"pic":"betonmolen","zin":"De betonmolen draait rond en maakt beton.","w":"betonmolen","u":"Een betonmolen is een ronde trommel die draait. Zo meng je beton.","d":["kruiwagen","emmer"]},{"id":"paraplu","lv":1,"b":0,"pic":"paraplu","zin":"Het regent. Neem je paraplu mee.","w":"paraplu","u":"Onder een paraplu blijf je droog als het regent.","d":["zonnebril","sjaal"]},{"id":"wanten","lv":1,"b":0,"pic":"wanten","zin":"Het is koud. Doe je wanten aan.","w":"wanten","u":"Wanten doe je aan je handen. Alleen je duim zit apart.","d":["sokken","muts"]},{"id":"egel","lv":1,"b":0,"pic":"egel","zin":"Onder de struik slaapt een egel.","w":"egel","u":"Een egel is een klein dier met stekels op zijn rug.","d":["eekhoorn","slak"]},{"id":"slak","lv":1,"b":0,"pic":"slak","zin":"De slak kruipt over het blad.","w":"slak","u":"Een slak kruipt heel langzaam. Hij draagt een huisje op zijn rug.","d":["egel","eekhoorn"]},{"id":"eekhoorn","lv":1,"b":0,"pic":"eekhoorn","zin":"De eekhoorn eet een nootje in de boom.","w":"eekhoorn","u":"Een eekhoorn heeft een dikke staart en klimt in bomen.","d":["egel","slak"]},{"id":"gieter","lv":1,"b":0,"pic":"gieter","zin":"Oma geeft de bloemen water met de gieter.","w":"gieter","u":"Met een gieter geef je planten water. Hij heeft een lange tuit.","d":["emmer","paraplu"]},{"id":"graven","lv":2,"b":1,"pic":"graven","zin":"De kinderen gaan een diep gat graven.","w":"graven","u":"Bij graven haal je zand of aarde weg. Zo maak je een gat.","d":["tillen","duwen"]},{"id":"tillen","lv":2,"b":1,"pic":"tillen","zin":"Samen tillen ze de zware balk op.","w":"tillen","u":"Tillen is iets van de grond omhoog halen.","d":["duwen","trekken"]},{"id":"duwen","lv":2,"b":1,"pic":"duwen","zin":"Ze moet hard duwen tegen de kar.","w":"duwen","u":"Bij duwen zet je je handen ertegen en loop je naar voren.","d":["trekken","tillen"]},{"id":"trekken","lv":2,"b":1,"pic":"trekken","zin":"Hij moet hard aan het touw trekken.","w":"trekken","u":"Bij trekken haal je iets naar je toe.","d":["duwen","tillen"]},{"id":"zwaar","lv":2,"b":1,"pic":"zwaar","zin":"De zak met stenen is heel zwaar.","w":"zwaar","u":"Iets zwaars kun je bijna niet optillen.","d":["licht","hoog"]},{"id":"smal","lv":2,"b":1,"pic":"smal","zin":"Het bruggetje over de sloot is smal.","w":"smal","u":"Smal betekent: niet breed. Er past maar net iemand op.","d":["breed","hoog"]},{"id":"opkist","lv":2,"b":1,"pic":"p_op","zin":"De pion staat op de kist.","w":"op","u":"Op betekent: er bovenop.","d":["p_naast","p_voor"]},{"id":"verdrietig","lv":2,"b":0,"pic":"verdrietig","zin":"Mijn zus is verdrietig, want haar ballon is weg.","w":"verdrietig","u":"Als je verdrietig bent, ben je niet blij. Soms moet je dan huilen.","d":["boos","blij"]},{"id":"boos","lv":2,"b":0,"pic":"boos","zin":"Papa kijkt boos, want de vaas is kapot.","w":"boos","u":"Als je boos bent, frons je en kijk je streng.","d":["verdrietig","bang"]},{"id":"bang","lv":2,"b":0,"pic":"bang","zin":"Tim is bang in het donker.","w":"bang","u":"Als je bang bent, wil je weg of je verstoppen.","d":["boos","blij"]},{"id":"nat","lv":2,"b":0,"pic":"nat","zin":"Na de regen is mijn jas helemaal nat.","w":"nat","u":"Nat betekent: er zit water op.","d":["vies","warm"]},{"id":"fluisteren","lv":2,"b":0,"pic":"fluisteren","zin":"In de bibliotheek mag je alleen fluisteren.","w":"fluisteren","u":"Fluisteren is heel zacht praten in iemands oor.","d":["roepen","gapen"]},{"id":"gapen","lv":2,"b":0,"pic":"gapen","zin":"Ik ben moe en ik moet gapen.","w":"gapen","u":"Bij gapen doe je je mond heel wijd open. Dat doe je als je moe bent.","d":["niezen","fluisteren"]},{"id":"ondertafel","lv":2,"b":0,"pic":"t_onder","zin":"De bal ligt onder de tafel.","w":"onder","u":"Onder betekent: lager dan iets anders. De tafel staat boven de bal.","d":["t_op","t_naast"]},{"id":"steil","lv":3,"b":1,"pic":"steil","zin":"De weg naar boven is steil.","w":"steil","u":"Steil betekent: het gaat heel schuin omhoog.","d":["vlak","smal"]},{"id":"scheef","lv":3,"b":1,"pic":"scheef","zin":"Het verkeersbord staat scheef.","w":"scheef","u":"Scheef betekent: niet recht. Het hangt naar één kant.","d":["recht","omgevallen"]},{"id":"modderig","lv":3,"b":1,"pic":"modderig","zin":"Na de regen is de bouwplaats modderig.","w":"modderig","u":"Modderig betekent: vol natte, zachte aarde.","d":["besneeuwd","zonnig"]},{"id":"meten","lv":3,"b":1,"pic":"meten","zin":"Met de duimstok gaat hij de plank meten.","w":"meten","u":"Bij meten kijk je hoe lang iets is.","d":["zaag","hamer"]},{"id":"voorzichtig","lv":3,"b":1,"pic":"voorzichtig","zin":"Loop voorzichtig over de smalle plank.","w":"voorzichtig","u":"Voorzichtig betekent: rustig lopen en goed opletten.","d":["rennen","springen"]},{"id":"achter","lv":3,"b":1,"pic":"p_achter","zin":"De pion staat achter de kist.","w":"achter","u":"Achter betekent: aan de andere kant. Je ziet de pion bijna niet.","d":["p_voor","p_naast"]},{"id":"tussen","lv":3,"b":1,"pic":"p2_tussen","zin":"De pion staat tussen de twee kisten.","w":"tussen","u":"Tussen betekent: in het midden, met aan elke kant iets.","d":["p2_naast","p2_op"]},{"id":"verbaasd","lv":3,"b":0,"pic":"verbaasd","zin":"Lisa is verbaasd: er staat een olifant in de tuin.","w":"verbaasd","u":"Als je verbaasd bent, had je iets niet verwacht. Je ogen gaan wijd open.","d":["blij","bang"]},{"id":"trots","lv":3,"b":0,"pic":"trots","zin":"Tim is trots op zijn mooie tekening.","w":"trots","u":"Trots ben je als je iets goed hebt gedaan. Je laat het graag zien.","d":["verdrietig","verbaasd"]},{"id":"ruzie","lv":3,"b":0,"pic":"ruzie","zin":"De broertjes hebben ruzie over de bal.","w":"ruzie","u":"Bij ruzie zijn twee mensen boos op elkaar.","d":["samenspelen","fluisteren"]},{"id":"rillen","lv":3,"b":0,"pic":"rillen","zin":"Het is zo koud dat ik sta te rillen.","w":"rillen","u":"Rillen is trillen van de kou.","d":["gapen","warm"]}];
const WS_VZ = new Set(['op', 'onder', 'achter', 'tussen']);
const wsSay = (x) => `${x.zin} Welk plaatje past bij${WS_VZ.has(x.w) ? ' de zin' : ': ' + x.w}?`;
WS.forEach(x => { CLIPS[clipKey(wsSay(x))] = 'ws_' + x.id; CLIPS[clipKey(x.u)] = 'wu_' + x.id; });
/* voorzetsels: zelf getekend, zodat de plek altijd klopt */
function wsPion(cx, bottom, s = 1) {
  const h = 62 * s, w = 40 * s;
  return `<g><rect x="${cx - w / 2 - 6 * s}" y="${bottom - 8 * s}" width="${w + 12 * s}" height="${8 * s}" rx="2" fill="#FF7A1A" stroke="#1d1d1d" stroke-width="3"/>
  <path d="M${cx - 8 * s} ${bottom - h}h${16 * s}l${12 * s} ${h - 8 * s}H${cx - 20 * s}z" fill="#FF7A1A" stroke="#1d1d1d" stroke-width="3" stroke-linejoin="round"/>
  <path d="M${cx - 12.5 * s} ${bottom - h * .55}h${25 * s}l${2.2 * s} ${9 * s}h${-29.4 * s}z" fill="#fff"/></g>`;
}
function wsKist(x, y, w = 76, h = 60) {
  return `<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#D99A4E" stroke="#1d1d1d" stroke-width="3"/>
  <path d="M${x} ${y + h / 3}h${w}M${x} ${y + 2 * h / 3}h${w}" stroke="#9c6630" stroke-width="2.5"/>
  <path d="M${x + 4} ${y + 4}L${x + w - 4} ${y + h - 4}" stroke="#9c6630" stroke-width="4"/></g>`;
}
function wsTafel(x) {
  return `<g><rect x="${x}" y="84" width="130" height="12" rx="3" fill="#B07A45" stroke="#1d1d1d" stroke-width="3"/>
  <rect x="${x + 10}" y="96" width="10" height="78" fill="#B07A45" stroke="#1d1d1d" stroke-width="3"/><rect x="${x + 110}" y="96" width="10" height="78" fill="#B07A45" stroke="#1d1d1d" stroke-width="3"/></g>`;
}
const wsBal = (cx, cy) => `<g><circle cx="${cx}" cy="${cy}" r="17" fill="#E8483B" stroke="#1d1d1d" stroke-width="3"/><path d="M${cx - 17} ${cy}h34M${cx} ${cy - 17}c-9 9-9 25 0 34" stroke="#fff" stroke-width="3" fill="none"/></g>`;
const WS_SVG = {
  p_op:      () => wsKist(62, 114) + wsPion(100, 116),
  p_naast:   () => wsKist(26, 114) + wsPion(150, 174),
  p_voor:    () => wsKist(62, 100) + wsPion(100, 184, 1.05),
  p_achter:  () => wsPion(100, 146, 1.1) + wsKist(58, 120, 84, 54),
  p2_tussen: () => wsKist(10, 114, 62) + wsKist(128, 114, 62) + wsPion(100, 174),
  p2_naast:  () => wsKist(10, 114, 62) + wsKist(76, 114, 62) + wsPion(166, 174),
  p2_op:     () => wsKist(10, 114, 62) + wsKist(128, 114, 62) + wsPion(41, 116, .9),
  t_onder:   () => wsTafel(35) + wsBal(100, 157),
  t_op:      () => wsTafel(35) + wsBal(100, 67),
  t_naast:   () => wsTafel(12) + wsBal(172, 157),
};
function wsPic(id) {
  if (WS_SVG[id]) return `<svg viewBox="4 56 192 138" class="ws-svg"><rect x="0" y="174" width="200" height="20" fill="#cfe8b4"/><path d="M0 174h200" stroke="#7fae5a" stroke-width="3"/>${WS_SVG[id]()}</svg>`;
  return `<img src="woorden/${id}.webp" alt="" draggable="false">`;
}
const recentWs = [];
function makeWoordTask(lv) {
  let pool = WS.filter(x => x.lv === lv && !recentWs.includes(x.id));
  if (!pool.length) pool = WS.filter(x => x.lv === lv);
  const x = pool[rand(0, pool.length - 1)];
  recentWs.push(x.id); if (recentWs.length > 16) recentWs.shift();
  const zin = x.zin.replace(new RegExp(`\\b(${x.w})\\b`), '<b>$1</b>');
  return { mode: 'woord', item: x, pics: shuffle([x.pic, ...x.d]), text: zin, say: wsSay(x) };
}
function startWoord(t) {
  goCam('keet');
  $('taskText').innerHTML = `<span class="ws-zin">${t.text}</span>`;
  $('answers').innerHTML = `<div class="ws-tray">${t.pics.map(p => `<button class="ws-pic" data-p="${p}">${wsPic(p)}</button>`).join('')}</div>`;
  $('answers').querySelectorAll('.ws-pic').forEach(b => b.onclick = () => onWsPic(b));
  speak(t.say);
  busy = false;
}
function onWsPic(btn) {
  if (busy || !task || task.type !== 'woorden' || btn.classList.contains('wrong')) return;
  if (btn.dataset.p === task.item.pic) { btn.classList.add('right'); correct(); }
  else { btn.classList.add('wrong'); wrong(); }
}
function uitlegWoord(t) {
  const x = t.item;
  return { title: WS_VZ.has(x.w) ? 'Kijk waar het staat' : 'Wat betekent ' + x.w + '?',
    visual: `<div class="ws-uitleg"><div class="ws-pic big right">${wsPic(x.pic)}</div><div class="ws-woord">${x.w}</div></div>`,
    text: x.u, say: `${PHRASES.ws2}|${x.u}` };
}
window.__ws = { WS, makeWoordTask, wsSay, wsPic };

/* ---------------- Uitleg ---------------- */
function dots(cfg) {
  // cfg: {cols:10, items:[{c:'#..', x:true}] } -> rekenrek-achtige rij(en) van 5
  const { rows } = cfg; // array van rijen, elke rij een array van kleuren (null = leeg, 'X' = weggestreept)
  const W = 52, gap = 14, H = 64;
  const width = 10 * W + gap + 40, height = rows.length * H + 20;
  let s = `<svg viewBox="0 0 ${width} ${height}" width="${width}" xmlns="http://www.w3.org/2000/svg">`;
  rows.forEach((row, r) => {
    const y = 10 + r * H + H / 2;
    s += `<line x1="10" y1="${y}" x2="${width - 10}" y2="${y}" stroke="#555" stroke-width="4"/>`;
    row.forEach((c, i) => {
      const x = 30 + i * W + (i >= 5 ? gap : 0);
      if (c === null) s += `<circle cx="${x}" cy="${y}" r="20" fill="#fff" stroke="#999" stroke-width="3" stroke-dasharray="5 4"/>`;
      else {
        const col = c.replace('X', '');
        s += `<circle cx="${x}" cy="${y}" r="21" fill="${col}" stroke="#1d1d1d" stroke-width="3" class="bead" style="animation-delay:${(r * 10 + i) * .12}s"/>`;
        if (c.includes('X')) s += `<path d="M${x - 16} ${y - 16}L${x + 16} ${y + 16}M${x + 16} ${y - 16}L${x - 16} ${y + 16}" stroke="#E8483B" stroke-width="6" stroke-linecap="round"/>`;
      }
      if (cfg.numbers && c !== null) s += `<text x="${x}" y="${y + 7}" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="20" fill="#1d1d1d">${cfg.numbers[r]?.[i] ?? ''}</text>`;
    });
  });
  return s + `<style>.bead{animation:bin .3s both}@keyframes bin{from{opacity:0;transform:translateY(-12px)}}</style></svg>`;
}
const Y = '#FFC61A', O = '#FF7A1A', G = '#2FA84F';
function klankSvg(k, word) {
  const W = 84, gap = 12, width = k.length * (W + gap) - gap + 20, height = word ? 200 : 110;
  let s = `<svg viewBox="0 0 ${width} ${height}" width="${width}" xmlns="http://www.w3.org/2000/svg">`;
  k.forEach((x, i) => {
    const X = 10 + i * (W + gap);
    s += `<g class="kt" style="animation-delay:${i * .5}s"><rect x="${X}" y="10" width="${W}" height="${W}" rx="12" fill="${WOOD}" stroke="#1d1d1d" stroke-width="4"/>`
      + `<text x="${X + W / 2}" y="${10 + W / 2 + 15}" text-anchor="middle" font-family="Andika" font-weight="700" font-size="${x.length > 5 ? 20 : x.length > 3 ? 26 : x.length === 3 ? 32 : x.length === 2 ? 42 : 52}" fill="#1d1d1d">${x}</text></g>`;
  });
  if (word) s += `<g class="kt" style="animation-delay:${k.length * .5 + .3}s"><path d="M${width / 2} 112v22m-12-10l12 12 12-12" stroke="#1d1d1d" stroke-width="5" fill="none" stroke-linecap="round"/>`
    + `<text x="${width / 2}" y="186" text-anchor="middle" font-family="Andika" font-weight="700" font-size="50" fill="#1d1d1d">${word}</text></g>`;
  return s + `<style>.kt{animation:bin .35s both}@keyframes bin{from{opacity:0;transform:translateY(-14px)}}</style></svg>`;
}
function uitlegFor(t) {
  if (t.u) return t.u();
  if (t.tekst) return uitlegTekst(t);
  if (t.bet) return uitlegBetekenis(t);
  if (t.type === 'spellen' && t.word.cat) { const r = REGELS[t.word.cat]; return { title: r[0], visual: klankSvg(t.word.k, t.word.w), text: r[1], say: `${r[1]}|${zegSpel(t.word)}` }; }
  if (t.type === 'bordjes') return uitlegBord(t);
  if (t.type === 'woorden') return uitlegWoord(t);
  if (DTYPES.includes(t.type)) return uitlegDl(t);
  if (t.type === 'spellen') {
    const { w, k } = t.word;
    return { title: 'Zo maak je een woord', visual: klankSvg(k),
      text: `Zeg het woord heel langzaam: ${k.join(' – ')}. Je hoort ${k.length} klanken. Voor elke klank leg je één blok.`,
      say: `${PHRASES.p6}|Schrijf het woord: ${w}` };
  }
  if (t.type === 'lezen' && (t.word.sy && t.word.sy.length > 1 || STUKJES[t.word.w])) {
    const w = t.word.w, sy = t.word.sy && t.word.sy.length > 1 ? t.word.sy : STUKJES[w];
    return { title: 'Lees in stukjes', visual: klankSvg(sy, w),
      text: `Lees in stukjes: ${sy.join(' – ')}. Plak de stukjes aan elkaar: ${w}.`,
      say: `${PHRASES.zk11}|Zoek het woord: ${w}` };
  }
  if (t.type === 'lezen') {
    const { w, k } = t.word;
    return { title: 'Zo lees je een woord', visual: klankSvg(k, w),
      text: `Kijk naar elke klank: ${k.join(' – ')}. Plak ze aan elkaar: ${w}.`,
      say: `${PHRASES.p9}|Zoek het woord: ${w}` };
  }
  const fill = (n, col, len = 10) => Array.from({ length: len }, (_, i) => i < n ? col : null);
  if (t.type === 'tellen') {
    const n = t.n;
    return { title: 'Tellen met de schep',
      visual: dots({ rows: [fill(n, Y)], numbers: [Array.from({ length: n }, (_, i) => i + 1)] }),
      text: `Tel elke schep hardop: 1, 2, 3 … Stop bij ${n}. Een rij van 5 is een halve wagen.`,
      say: `Tel elke schep hardop mee. Een, twee, drie. Je stopt bij het getal op het bord. | Kijk: een rij van vijf is een halve kiepwagen.` };
  }
  if (t.type === 'erbij') {
    const { a, b } = t;
    const row = Array.from({ length: 10 }, (_, i) => i < a ? Y : i < a + b ? O : null);
    const nums = Array.from({ length: 10 }, (_, i) => i >= a && i < a + b ? i + 1 : '');
    return { title: 'Erbij is meer',
      visual: dots({ rows: [row], numbers: [nums] }),
      text: `Begin bij ${a}. Tel verder: ${Array.from({ length: b }, (_, i) => a + i + 1).join(', ')}. Dus ${a} + ${b} = ${a + b}.`,
      say: `Erbij betekent: het worden er meer. Begin bij: ${a}. Tel dan verder. ${Array.from({ length: b }, (_, i) => a + i + 1).join(', ')}. Dus ${a} plus ${b} is ${a + b}.` };
  }
  if (t.type === 'eraf') {
    const { a, b } = t;
    const row = Array.from({ length: 10 }, (_, i) => i < a - b ? Y : i < a ? Y + 'X' : null);
    return { title: 'Eraf is minder',
      visual: dots({ rows: [row] }),
      text: `Er zijn ${a}. Streep er ${b} weg. Tel wat er over is: ${a - b}.`,
      say: `Eraf betekent: het worden er minder. Er zijn er: ${a}. Deze gaan eraf: ${b}. Tel wat er over blijft. Dat zijn er: ${a - b}.` };
  }
  if (t.type === 'splitsen') {
    const { n, a } = t;
    const row = Array.from({ length: 10 }, (_, i) => i < a ? Y : i < n ? G : null);
    const nums = Array.from({ length: 10 }, (_, i) => i >= a && i < n ? i + 1 : '');
    return { title: 'Hoeveel moet er nog bij?',
      visual: dots({ rows: [row], numbers: [nums] }),
      text: `Begin bij ${a}. Tel door tot ${n}. Hoeveel groene tel je? ${n - a}. Dus ${n} is ${a} en ${n - a}.`,
      say: `Begin bij: ${a}. Tel door tot: ${n}. Tel de groene. Dat zijn er: ${n - a}. Dus ${n} is ${a} en ${n - a}.` };
  }
  if (t.type === 'tien_en') {
    const n = t.n;
    return { title: 'Een volle wagen is 10',
      visual: dots({ rows: [fill(10, Y), fill(n, O)], numbers: [[], Array.from({ length: n }, (_, i) => 11 + i)] }),
      text: `De volle wagen is 10. Tel verder: ${Array.from({ length: n }, (_, i) => 11 + i).join(', ')}. Dus ${10 + n} is 10 en ${n}.`,
      say: `Een volle kiepwagen is tien. Tel daarna verder. ${Array.from({ length: n }, (_, i) => 11 + i).join(', ')}. Dus ${10 + n} is tien en ${n}.` };
  }
}
let uitlegCtx = null;
function openUitleg(t, afterErrors) {
  const u = uitlegFor(t);
  uitlegCtx = { t, afterErrors, u };
  if (kr) kr.running = false;
  $('uitlegBegin').classList.add('hidden');
  $('uitlegTitle').textContent = u.title;
  $('uitlegVisual').innerHTML = u.visual;
  $('uitlegText').textContent = u.text;
  $('uitleg').classList.remove('hidden');
  speak(u.say);
}
$('uitlegAgain').onclick = () => { if (!uitlegCtx) return; $('uitlegVisual').innerHTML = uitlegCtx.u.visual; speak(uitlegCtx.u.say); sfx.tap(); };
$('uitlegOk').onclick = () => {
  sfx.tap(); $('uitleg').classList.add('hidden');
  stopSpeech();
  const ctx = uitlegCtx; uitlegCtx = null;
  if (ctx && ctx.intro) { busy = false; nextTask(); return; }
  if (ctx && ctx.t.zwaar && ctx.afterErrors && ctx.t.type === 'spellen') {
    // zware klus: hetzelfde woord nog een keer, nu met de uitleg in je hoofd
    const t = makeTask('spellen'); t.word = ctx.t.word; t.say = `Schrijf het woord: ${t.word.w}`; startTask(t); return;
  }
  if (ctx && ctx.t.type === 'lezen') { if (kr) kr.running = true; speak(task.say); return; }
  if (ctx && ctx.t.tekst) { if (ctx.afterErrors) renderTekst(); return; }   // dezelfde vraag nog een keer, nu met de gele zin in je hoofd
  if (ctx && ctx.afterErrors) {
    // makkelijkere opgave van hetzelfde soort, daarna weer verder
    if (ctx.t.lv === stats[ctx.t.type].niveau) omlaag(ctx.t.type, grensOnder(ctx.t.type));
    goHome();
    startTask(makeTask(ctx.t.type, Math.max(ctx.t.type === 'tellen' && ctx.t.lv > 1 ? 2 : 1, ctx.t.lv - 1)));
  } else if (task) speak(task.say);
};
$('helpBtn').onclick = () => { if (!task || busy) return; sfx.tap();
  if (task.type === 'woorden') { toast('Luister nog eens'); speak(task.say); return; }   // hulp zou het antwoord verklappen
  task.hulp1 = true;   // met hulp telt een goed antwoord niet mee voor het niveau
  openUitleg(task, false); };
$('speakBtn').onclick = () => { if (task) { sfx.tap(); speak(task.say); } };

/* ---------------- Printklussen: één blad per klus, op volgorde ---------------- */
const PRINT_ORDER = [
  { id: 'kaart', blad: 3, min: 1, naam: 'De klussenkaart' },
  { id: 'reken', blad: 4, min: 2, naam: 'De rekenkleurplaat' },
  { id: 'lk1', blad: 5, min: 3, naam: 'Lees en kleur: de shovel' },
  { id: 'schrijf', blad: 9, min: 4, naam: 'De schrijfbordjes' },
  { id: 'bord', blad: 8, min: 5, naam: 'De verkeersbordjes' },
  { id: 'paal', blad: 10, min: 6, naam: 'De paaltjes 1 tot 20' },
  { id: 'lk2', blad: 6, min: 7, naam: 'Lees en kleur: de kraan' },
  { id: 'kaarten', blad: 11, min: 8, naam: 'De opdrachtkaarten' },
  { id: 'lk3', blad: 7, min: 9, naam: 'Lees en kleur: de dieplader' },
  { id: 'pas', blad: 2, min: 12, naam: 'Je eigen bouwpas' },
];
const printk = { idx: 0 };
/* geeft de printklus voor deze klus terug (of alleen de stickerherinnering) */
function printKlusVoor(road) {
  $('donePrint').classList.add('hidden');
  if (settings.print !== 'on') return '';
  const it = PRINT_ORDER[printk.idx];
  const kaartZin = road <= 12 ? (printk.idx === 0 && road > 1 ? `Kleur de rondjes 1 tot ${road}.` : `Kleur rondje ${road} op je klussenkaart.`) : '';
  if (it && road >= it.min) {
    printk.idx++; save(); showCodeOnDone();
    $('dpNaam').textContent = it.naam;
    $('dpZin').textContent = kaartZin;
    $('dpOuder').textContent = `Voor papa of mama: print blad ${it.blad} uit de printbladen.`;
    $('dpOpen').href = `printbladen.pdf#page=${it.blad}`; $('dpOpen').textContent = `Open blad ${it.blad}`;
    $('dpOpen').classList.remove('hidden');
    $('donePrint').classList.remove('hidden');
    return PHRASES['pk_' + it.id];
  }
  if (printk.idx > 0 && kaartZin) {
    $('dpNaam').textContent = 'Je klussenkaart'; $('dpZin').textContent = kaartZin; $('dpOuder').textContent = '';
    $('dpOpen').classList.add('hidden');
    $('donePrint').classList.remove('hidden');
    return PHRASES.pk0;
  }
  return '';
}
$('dpSkip').onclick = () => { sfx.tap(); stopSpeech(); $('donePrint').classList.add('hidden'); };
$('dpOpen').onclick = () => { sfx.tap(); };
window.__print = { printk, PRINT_ORDER, printKlusVoor };

/* ---------------- Klus klaar ---------------- */
let dayCount = 0, bonusCount = 0;
async function klusKlaar() {
  busy = true; task = null;
  $('spots').classList.add('hidden');
  $('panel').classList.add('hidden');
  sfx.fanfare(); $('panel').classList.remove('lees');
  naarWijk(werkbonBonus ? Math.floor(bonusCount / LAMP_SPOTS.length) : wijkVan(roadPieces));
  await wait(1.0);
  $('doneBonus').classList.toggle('hidden', werkbonBonus || !!werkbonZwaar || settings.bonus !== 'on');
  $('doneZwaar').classList.toggle('hidden', settings.zwaar !== 'on');
  if (werkbonZwaar) return zwaarKlaar(werkbonZwaar);
  if (werkbonBonus) {
    addLamp(bonusCount); bonusCount++; save(); showCodeOnDone();
    await wait(1.3);
    $('doneText').textContent = 'De dieplader heeft een lantaarnpaal naar je dorp gebracht.'; $('donePrint').classList.add('hidden');
    $('done').classList.remove('hidden');
    speak(PHRASES.p13); confetti();
    return;
  }
  addRoadPiece(roadPieces); roadPieces++; save();
  await wait(1.3);
  dayCount++; save(); showCodeOnDone();
  const rest = 4 - (roadPieces % 4), w = wijkVan(roadPieces - 1), af = roadPieces <= WEG_MAX && roadPieces % WIJK_LEN === 0;
  let tekst, zeg;
  if (roadPieces > WEG_MAX) { tekst = `Jouw stad is helemaal af. Dit was klus ${roadPieces}.`; zeg = PHRASES.af0; }
  else if (af && w) { tekst = `De wijk is af. Er staat nu ${wijkBouw[w]}.${w < WIJK_N - 1 ? ` De volgende klus is in ${wijkNamen[w + 1]}.` : ' Jouw stad is helemaal klaar.'}`; zeg = PHRASES.nb0 + (w < WIJK_N - 1 ? '|' + PHRASES.nw0 : ''); }
  else if (rest === 4) { tekst = 'Er is een stuk weg én een huis bij in je dorp!' + (af ? ` De volgende klus is in ${wijkNamen[w + 1]}.` : ''); zeg = 'Klus geklaard! Er is een stuk weg én een huis bij in je dorp!' + (af ? '|' + PHRASES.nw0 : ''); }
  else { tekst = `Er is een stuk weg bij in ${w ? wijkNamen[w] : 'je dorp'}. Nog ${rest} klus${rest === 1 ? '' : 'sen'} tot een nieuw huis.`; zeg = `Klus geklaard! Er is een stuk weg bij in je dorp. Nog ${['', 'één klus', 'twee klussen', 'drie klussen'][rest]} tot een nieuw huis.`; }
  $('doneText').textContent = tekst;
  const pz = printKlusVoor(roadPieces);
  $('done').classList.remove('hidden');
  speak(zeg + (pz ? '|' + pz : ''));
  confetti();
}
function confetti(id = 'confetti') {
  const c = $(id); c.innerHTML = '';
  const cols = ['#FFC61A', '#FF7A1A', '#2FA84F', '#2F7DD1', '#E8483B', '#ffffff'];
  for (let i = 0; i < 60; i++) {
    const d = document.createElement('div'); d.className = 'conf';
    d.style.left = Math.random() * 100 + 'vw'; d.style.background = cols[i % cols.length];
    d.style.animationDuration = 1.8 + Math.random() * 1.8 + 's'; d.style.animationDelay = Math.random() * .6 + 's';
    c.appendChild(d);
  }
}
$('doneBonus').onclick = () => { sfx.tap(); $('done').classList.add('hidden'); $('panel').classList.remove('hidden'); newWerkbon(true); busy = false; nextTask(); };
$('doneMore').onclick = () => { sfx.tap(); $('done').classList.add('hidden'); $('panel').classList.remove('hidden'); newWerkbon(); busy = false; nextTask(); };
$('doneStop').onclick = () => {
  sfx.tap(); $('done').classList.add('hidden');
  naarWijk(wijkNu());
  $('taskText').innerHTML = 'Mooi dorp, uitvoerder! Morgen komt er een nieuwe werkbon.';
  $('answers').innerHTML = '<button class="act terug" id="beginBtn">Terug naar het begin</button><button class="act terug" id="wijkBtn">Andere wijk</button><button class="act schep" id="againBtn">Toch nog een klus</button>';
  $('panel').classList.remove('hidden');
  $('wijkBtn').classList.toggle('hidden', aantalWijken() < 2);
  $('wijkBtn').onclick = () => { sfx.tap(); naarWijk((wijkBeeld + 1) % aantalWijken()); const nm = wijkNamen[wijkBeeld]; $('taskText').textContent = `Dit is ${nm}.`; };
  $('againBtn').onclick = () => { sfx.tap(); newWerkbon(); busy = false; nextTask(); };
  $('beginBtn').onclick = () => { sfx.tap(); naarBegin(); };
  speak('Mooi dorp, uitvoerder! Morgen komt er een nieuwe werkbon.');
};

function naarBegin() {
  stopSpeech(); busy = false; task = null; mode = 'title';
  clearInterval(krTimer); uitlegCtx = null;
  for (const id of ['hud', 'panel', 'spots', 'done', 'krant', 'zwaarScr', 'uitleg']) $(id).classList.add('hidden');
  if (roadPieces > 0) { const el = $('welkomTerug'); el.textContent = `Goed gewerkt, uitvoerder. Je hebt al ${roadPieces} ${roadPieces === 1 ? 'klus' : 'klussen'} geklaard.`; el.classList.remove('hidden'); }
  $('title').classList.remove('hidden');
  goCam('title'); updateBeacon();
}
// Midden in een klus lopen er nog animaties: bewaren en schoon herladen is dan het veiligst.
$('stopBtn').onclick = () => { sfx.tap(); $('stopVraag').classList.remove('hidden'); };
$('stopNee').onclick = () => { sfx.tap(); $('stopVraag').classList.add('hidden'); };
$('stopJa').onclick = () => { stopSpeech(); save(); location.reload(); };
$('uitlegBegin').onclick = () => { sfx.tap(); naarBegin(); };
$('krBegin').onclick = () => { sfx.tap(); naarBegin(); };
/* ---------------- Zware Klus: kiezen, starten, belonen ---------------- */
const VEH_SVG = [
  '<rect x="6" y="22" width="46" height="22" rx="3" fill="#FFC61A" stroke="#1d1d1d" stroke-width="3"/><rect x="52" y="14" width="22" height="30" rx="3" fill="#FFC61A" stroke="#1d1d1d" stroke-width="3"/><rect x="57" y="19" width="12" height="10" fill="#2b3a4a"/><rect x="82" y="24" width="34" height="18" rx="3" fill="#FFC61A" stroke="#1d1d1d" stroke-width="3"/><path d="M74 38h8" stroke="#1d1d1d" stroke-width="3"/><path d="M10 22q20-12 40 0" fill="#E9B96E" stroke="#1d1d1d" stroke-width="2"/><circle cx="18" cy="48" r="7" fill="#1d1d1d"/><circle cx="62" cy="48" r="7" fill="#1d1d1d"/><circle cx="92" cy="47" r="6" fill="#1d1d1d"/><circle cx="106" cy="47" r="6" fill="#1d1d1d"/>',
  '<circle cx="88" cy="38" r="16" fill="#8d949b" stroke="#1d1d1d" stroke-width="3"/><rect x="28" y="24" width="44" height="20" rx="3" fill="#FFC61A" stroke="#1d1d1d" stroke-width="3"/><path d="M70 30h16" stroke="#1d1d1d" stroke-width="5"/><path d="M38 24V6M62 24V6" stroke="#1d1d1d" stroke-width="3"/><rect x="32" y="3" width="36" height="5" fill="#1d1d1d"/><circle cx="40" cy="46" r="10" fill="#1d1d1d"/><rect x="47" y="-1" width="6" height="5" fill="#FF7A1A"/>',
  '<rect x="6" y="38" width="98" height="6" fill="#5b6168"/><rect x="80" y="16" width="26" height="24" rx="3" fill="#fff" stroke="#1d1d1d" stroke-width="3"/><rect x="86" y="20" width="14" height="9" fill="#2b3a4a"/><ellipse cx="44" cy="25" rx="34" ry="15" fill="#FF7A1A" stroke="#1d1d1d" stroke-width="3"/><path d="M28 12l10 26M48 10l10 28" stroke="#fff" stroke-width="5"/><circle cx="20" cy="48" r="7" fill="#1d1d1d"/><circle cx="36" cy="48" r="7" fill="#1d1d1d"/><circle cx="90" cy="48" r="7" fill="#1d1d1d"/>',
  '<rect x="14" y="20" width="44" height="22" rx="3" fill="#FFC61A" stroke="#1d1d1d" stroke-width="3"/><rect x="58" y="12" width="26" height="30" rx="3" fill="#FF7A1A" stroke="#1d1d1d" stroke-width="3"/><rect x="64" y="17" width="14" height="10" fill="#2b3a4a"/><path d="M96 16l16 32" stroke="#FF7A1A" stroke-width="8" stroke-linecap="round"/><path d="M84 38h12" stroke="#1d1d1d" stroke-width="4"/><circle cx="28" cy="47" r="8" fill="#1d1d1d"/><circle cx="72" cy="47" r="8" fill="#1d1d1d"/><circle cx="20" cy="10" r="4" fill="#fff"/><circle cx="40" cy="6" r="3" fill="#fff"/><circle cx="104" cy="6" r="3" fill="#fff"/>',
  '<rect x="10" y="40" width="64" height="12" rx="6" fill="#1d1d1d"/><rect x="16" y="22" width="48" height="18" rx="3" fill="#FFC61A" stroke="#1d1d1d" stroke-width="3"/><rect x="44" y="8" width="18" height="16" rx="2" fill="#FFC61A" stroke="#1d1d1d" stroke-width="3"/><rect x="48" y="11" width="10" height="8" fill="#2b3a4a"/><path d="M62 26L94 8l16 26" fill="none" stroke="#E0A400" stroke-width="7" stroke-linejoin="round"/><path d="M104 32h12l-4 10h-10z" fill="#8d949b" stroke="#1d1d1d" stroke-width="2"/>',
];
const vehSvg = (i) => `<svg viewBox="0 -4 122 60" class="zk-veh">${VEH_SVG[i]}</svg>`;
function openZwaar() {
  unlockAudio(); loadClips(); loadSfx();
  const next = Math.min(5, zwaar.earned + 1);
  $('zkGrid').innerHTML = ZWAAR.map((z, i) => {
    const L = i + 1, got = L <= zwaar.earned, open = L === next && !got;
    const st = got ? '<span class="zk-st got">Verdiend</span>' : open ? '<span class="zk-st open">Nu te doen</span>' : `<span class="zk-st lock">Eerst klus ${L - 1}</span>`;
    return `<button class="zk-card ${got ? 'got' : open ? 'open' : 'lock'}" data-l="${L}" ${got || open ? '' : 'disabled'}>
      <span class="zk-num">${L}</span>${got || open ? vehSvg(i) : '<svg viewBox="0 -4 122 60" class="zk-veh"><path d="M14 52Q20 10 61 8Q102 10 108 52Z" fill="#3E8E5A" stroke="#1d1d1d" stroke-width="3"/><text x="61" y="42" text-anchor="middle" font-size="28" font-weight="800" fill="#FFC61A">?</text></svg>'}
      <b>${z.kort}</b><small>${z.titel}</small>${st}</button>`;
  }).join('');
  $('zkGrid').querySelectorAll('.zk-card').forEach(b => b.onclick = () => { sfx.tap(); startZwaar(Number(b.dataset.l)); });
  $('zwaarScr').classList.remove('hidden');
  if (mode === 'title') goCam('remise');
  speak(PHRASES.zk0);
}
function startZwaar(L) {
  $('zwaarScr').classList.add('hidden');
  if (mode !== 'play') {
    mode = 'play';
    $('title').classList.add('hidden'); $('hud').classList.remove('hidden');
  }
  $('panel').classList.remove('hidden'); resize();
  newWerkbonZwaar(L);
  busy = true; task = null; $('answers').innerHTML = '';
  goCam('remise');
  const z = ZWAAR[L - 1], vb = parseZ(z.vb);
  $('taskText').innerHTML = `Zware klus ${L}: ${z.titel}`;
  const u = { title: `Zware klus ${L}: ${z.titel}`, visual: klankSvg(L === 5 ? vb.sy : vb.k, vb.w),
    text: `${z.tekst} Klaar? Dan verdien je ${z.naam}.`, say: PHRASES['zi' + L] };
  uitlegCtx = { intro: true, u, t: null };
  $('uitlegTitle').textContent = u.title; $('uitlegVisual').innerHTML = u.visual; $('uitlegText').textContent = u.text;
  $('uitlegBegin').classList.remove('hidden'); $('uitleg').classList.remove('hidden');
  speak(u.say);
}
async function zwaarKlaar(L) {
  goCam('remise');
  await wait(1.0);
  const first = L > zwaar.earned;
  if (first) { zwaar.earned = L; save(); await revealVehicle(L - 1); } else await bounceVehicle(L - 1);
  updateBeacon(); save(); showCodeOnDone();
  const z = ZWAAR[L - 1];
  $('doneText').textContent = first ? `Je hebt ${z.naam} verdiend. ${L === 5 ? 'Nu staan alle vijf de voertuigen in je remise.' : 'Hij staat nu in je remise.'}` : `Weer een zware klus geklaard. ${z.kort} staat klaar in je remise.`;
  $('doneZwaar').textContent = zwaar.earned < 5 ? 'Volgende zware klus' : 'Zware Klus';
  $('done').classList.remove('hidden');
  speak(first ? PHRASES['zr' + L] : PHRASES.zk12); confetti();
}
function updateBeacon() {
  const on = settings.zwaar === 'on';
  keetBeaconG.visible = on && zwaar.earned < 5;
  $('zwaarBtn').classList.toggle('hidden', !on);
  if (!on) $('doneZwaar').classList.add('hidden');
}
$('zwaarBtn').onclick = () => { sfx.tap(); openZwaar(); };
$('zwaarClose').onclick = () => { sfx.tap(); naarBegin(); };
$('doneZwaar').onclick = () => { sfx.tap(); $('done').classList.add('hidden'); openZwaar(); };
window.__zwaar = { zwaar, ZWAAR, ZWORDS, startZwaar, openZwaar, vehicles };

/* ---------------- Toast ---------------- */
let toastT = null;
function toast(msg, oops = false) {
  const t = $('toast'); t.textContent = msg; t.className = 'toast' + (oops ? ' oops' : '');
  void t.offsetWidth; clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), 1100);
}

/* ---------------- Camera ---------------- */
const CAMS = {
  title: { tx: 2.5, ty: .5, tz: -.5, az: -.35, el: .5, dist: 22 },
  site: { tx: 1.8, ty: 1, tz: -.8, az: .12, el: .68, dist: 21 },
  wide: { tx: 3.8, ty: 1, tz: -.8, az: .05, el: .68, dist: 23 },
  dorp: { tx: 14.5, ty: .3, tz: 1.5, az: -.1, el: .85, dist: 17 },
  dieplader: { tx: DA.x + .2, ty: .9, tz: LANE_Z + .3, az: 0, el: .6, dist: 14 },
  paaltjes: { tx: DA.x - 1.1, ty: 1.5, tz: (LANE_Z + PATH_Z) / 2, az: 0, el: .45, dist: 17.5, pwide: 1.4 },
  graver: { tx: GA.x - .3, ty: .6, tz: GA.z + .5, az: 0, el: .8, dist: 13.5 },
  kraan: { tx: KA.x - .8, ty: 5.2, tz: KA.z, az: .2, el: .2, dist: 30, wide: 1.45 },
  keet: { tx: -6.0, ty: .2, tz: -1.6, az: 0, el: .62, dist: 9.5 },
  plein: { tx: 14.55, ty: .9, tz: 9.6, az: 0, el: .72, dist: 15, pwide: .9, pfree: 1 },
  remise: { tx: 1.0, ty: 1.0, tz: RA.z + .6, az: 0, el: .78, dist: 25, pwide: .95, pfree: 1 },
  kraanTop: { tx: KA.x - 1.2, ty: 5.6, tz: KA.z - 1, az: .32, el: .24, dist: 31, wide: 1.45 },
};
let userAz = 0;
function goCam(name) {
  Object.assign(camGoal, { wide: 1, pwide: 1, pfree: 0 }, CAMS[name]);
  const dorpBeeld = name === 'dorp';
  if (dorpBeeld) { camGoal.tx += WIJK_PLEK[wijkBeeld][0]; camGoal.tz += WIJK_PLEK[wijkBeeld][1]; }
  // alleen de wijken in de buurt tekenen, dat houdt het spel vlot op de tablet
  wijken.forEach((g, w) => { g.visible = w === 0 || (dorpBeeld && Math.hypot(WIJK_PLEK[w][0] - WIJK_PLEK[wijkBeeld][0], WIJK_PLEK[w][1] - WIJK_PLEK[wijkBeeld][1]) < 24); });
}
function updateCamera(dt, t) {
  const k = 1 - Math.pow(.02, dt);
  for (const key in camGoal) camState[key] += (camGoal[key] - camState[key]) * k;
  const az = camState.az + userAz + (mode === 'title' ? Math.sin(t * .15) * .4 : 0);
  const { tx, ty, tz, el } = camState;
  const asp = camera.aspect || 1.6, wasp = innerWidth / innerHeight; const dist = camState.dist * (wasp < 1.1 ? Math.min(camState.pfree > .5 ? 3 : 1.9, 1.3 / asp) * (camState.pwide || 1) : (asp < 1.3 ? 1.3 / asp : 1) * (camState.wide || 1));
  camera.position.set(tx + Math.sin(az) * Math.cos(el) * dist, ty + Math.sin(el) * dist, tz + Math.cos(az) * Math.cos(el) * dist);
  camera.lookAt(tx, ty, tz);
  scene.fog.near = Math.max(38, dist * .95); scene.fog.far = Math.max(80, dist * 2.3);
  sun.position.set(tx - 10, 18, tz + 10); sun.target.position.set(tx, 0, tz); sun.target.updateMatrixWorld();
}
// slepen om rond te kijken
let drag = null;
renderer.domElement.addEventListener('pointerdown', e => { drag = { x: e.clientX, az: userAz }; });
window.addEventListener('pointermove', e => { if (drag) userAz = Math.max(-.6, Math.min(.6, drag.az - (e.clientX - drag.x) * .004)); });
window.addEventListener('pointerup', () => { drag = null; });

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h); camera.aspect = w / h;
  // scène boven het paneel centreren
  const panel = $('panel');
  const ph = (panel && !panel.classList.contains('hidden')) ? panel.offsetHeight + 10 : 0;
  const shift = Math.round(ph * .8);
  camera.aspect = w / (h + shift);
  camera.setViewOffset(w, h + shift, 0, shift, w, h);
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe($('panel'));


/* ---------------- Keurmeester: oefentoets in Cito-stijl ----------------
   Net als de echte M3-toets: vooral een getal in een hokje schrijven, soms een bolletje kleuren.
   De vraag wordt voorgelezen, er is geen goed/fout tussendoor; pas aan het eind samen nakijken. */
const KCAT = { reeks: 'Getallen', lijn: 'Getallen', blokjes: 'Getallen', plus: 'Sommen', min: 'Sommen', splits: 'Sommen',
  verhaal: 'Verhaaltjes', groepjes: 'Verhaaltjes', klok: 'Tijd en geld', geld: 'Tijd en geld', meten: 'Meten' };
const KNAAM = { reeks: 'tellen in een rij', lijn: 'getallenlijn', blokjes: 'blokjes tellen', plus: 'plussommen', min: 'minsommen', splits: 'splitsen',
  verhaal: 'verhaaltjessom', groepjes: 'groepjes', klok: 'klokkijken', geld: 'geld', meten: 'langst en kortst' };
Object.assign(KCAT, { tellen: 'Getallen', tien_en: 'Getallen', erbij: 'Sommen', eraf: 'Sommen', splitsen: 'Sommen', tiental: 'Sommen', tientallen: 'Sommen', sprong: 'Sprongen en tafels' });
Object.assign(KNAAM, { tellen: 'getallen', tien_en: 'tientallen en lossen', erbij: 'plussommen', eraf: 'minsommen', splitsen: 'aanvullen', tiental: 'aanvullen tot een tiental', tientallen: 'rekenen met tientallen', sprong: 'sprongen en tafels' });
const BOX = '<span class="hokje" id="kBox"></span>';
const ksvg = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" class="k-svg" role="img">${inner}</svg>`;
function svgBlocks(a, b) {
  const cube = (x, y, c) => `<g transform="translate(${x},${y})"><rect width="26" height="26" rx="3" fill="${c}" stroke="#1d1d1d" stroke-width="2"/><path d="M0 0l6-6h26l-6 6zM26 0l6-6v26l-6 6z" fill="${c}" stroke="#1d1d1d" stroke-width="2" opacity=".85"/></g>`;
  let g = '';
  const draw = (n, x0, c) => { for (let i = 0; i < n; i++) g += cube(x0 + (i % 5) * 30, 70 - Math.floor(i / 5) * 32, c); };
  draw(a, 10, '#FFC61A'); draw(b, 190, '#2F7DD1');
  return ksvg(350, 110, g);
}
function svgLijn(x) {
  let g = '<line x1="20" y1="70" x2="420" y2="70" stroke="#1d1d1d" stroke-width="3"/>';
  for (let i = 0; i <= 20; i++) { const px = 20 + i * 20; g += `<line x1="${px}" y1="${i % 5 ? 62 : 56}" x2="${px}" y2="${i % 5 ? 78 : 84}" stroke="#1d1d1d" stroke-width="${i % 10 ? 2 : 3}"/>`; }
  for (const i of [0, 10, 20]) g += `<text x="${20 + i * 20}" y="108" text-anchor="middle" font-size="22" font-weight="700" fill="#1d1d1d">${i}</text>`;
  const ax = 20 + x * 20;
  g += `<path d="M${ax} 52 l-10 -16 h6 v-22 h8 v22 h6 z" fill="#E8483B" stroke="#1d1d1d" stroke-width="2"/>`;
  return ksvg(440, 116, g);
}
function svgKlok(h) {
  let g = '<circle cx="80" cy="80" r="70" fill="#fff" stroke="#1d1d1d" stroke-width="5"/>';
  for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; g += `<text x="${80 + Math.sin(a) * 52}" y="${80 - Math.cos(a) * 52 + 7}" text-anchor="middle" font-size="18" font-weight="700" fill="#1d1d1d">${i}</text>`; }
  const ah = (h % 12) * Math.PI / 6;
  g += `<line x1="80" y1="80" x2="${80 + Math.sin(ah) * 32}" y2="${80 - Math.cos(ah) * 32}" stroke="#1d1d1d" stroke-width="8" stroke-linecap="round"/>`;
  g += '<line x1="80" y1="80" x2="80" y2="24" stroke="#1d1d1d" stroke-width="4" stroke-linecap="round"/><circle cx="80" cy="80" r="6" fill="#1d1d1d"/>';
  return ksvg(160, 160, g);
}
function svgGeld(coins) {
  let g = '', x = 10;
  for (const c of coins) {
    const r = c === 2 ? 30 : 26;
    g += `<g transform="translate(${x + r},40)"><circle r="${r}" fill="${c === 2 ? '#E9C46A' : '#C9CCD1'}" stroke="#1d1d1d" stroke-width="3"/><circle r="${r - 8}" fill="${c === 2 ? '#C9CCD1' : '#E9C46A'}" stroke="#1d1d1d" stroke-width="1.5"/><text y="6" text-anchor="middle" font-size="22" font-weight="800" fill="#1d1d1d">${c}</text><text y="${r - 2}" text-anchor="middle" font-size="7" font-weight="700" fill="#1d1d1d">EURO</text></g>`;
    x += r * 2 + 12;
  }
  return ksvg(Math.max(200, x), 82, g);
}
function svgPalen(hs) {
  let g = '<line x1="10" y1="150" x2="330" y2="150" stroke="#8a6a3a" stroke-width="4"/>';
  hs.forEach((h, i) => {
    const x = 50 + i * 110;
    g += `<rect x="${x}" y="${150 - h}" width="22" height="${h}" fill="#fff" stroke="#1d1d1d" stroke-width="2.5"/>`;
    for (let y = 150 - h + 8; y < 145; y += 24) g += `<rect x="${x}" y="${y}" width="22" height="10" fill="#E8483B"/>`;
    g += `<text x="${x + 11}" y="176" text-anchor="middle" font-size="22" font-weight="800" fill="#1d1d1d">${'ABC'[i]}</text>`;
  });
  return ksvg(340, 184, g);
}
const ICON = {
  pion: (x, y) => `<g transform="translate(${x},${y})"><path d="M10 0h8l8 30H2z" fill="#FF7A1A" stroke="#1d1d1d" stroke-width="2"/><rect x="5" y="11" width="18" height="5" fill="#fff"/><rect x="-1" y="29" width="30" height="5" fill="#1d1d1d"/></g>`,
  bord: (x, y) => `<g transform="translate(${x},${y})"><rect x="13" y="16" width="3" height="20" fill="#555"/><path d="M14.5 0l14 24h-28z" fill="#fff" stroke="#E8483B" stroke-width="4"/></g>`,
  hek: (x, y) => `<g transform="translate(${x},${y})"><rect x="0" y="2" width="30" height="26" fill="none" stroke="#555" stroke-width="2.5"/><path d="M6 2v26M12 2v26M18 2v26M24 2v26" stroke="#888" stroke-width="1.5"/><rect x="-2" y="28" width="8" height="6" fill="#aaa"/><rect x="24" y="28" width="8" height="6" fill="#aaa"/></g>`,
  paal: (x, y) => `<g transform="translate(${x},${y})"><rect x="9" y="0" width="10" height="34" fill="#fff" stroke="#1d1d1d" stroke-width="2"/><rect x="9" y="6" width="10" height="6" fill="#E8483B"/><rect x="9" y="20" width="10" height="6" fill="#E8483B"/></g>`,
  steen: (x, y, c = '#2FA84F') => `<g transform="translate(${x},${y})"><rect x="2" y="10" width="26" height="18" rx="3" fill="${c}" stroke="#1d1d1d" stroke-width="2"/></g>`,
};
function svgItems(kind, a, b, op) {
  let g = '', x = 6, y = 8;
  const row = (n, f) => { for (let i = 0; i < n; i++) { if (i && i % 5 === 0) x += 10; if (x > 300) { x = 6; y += 44; } g += f(x, y); x += 34; } };
  if (op === 'v') { row(a, (x, y) => ICON.steen(x, y, '#2FA84F')); x = 6; y += 46; row(b, (x, y) => ICON.steen(x, y, '#2F7DD1')); return ksvg(370, y + 42, g); }
  row(a, ICON[kind]);
  if (op === '+') { x += 6; g += `<text x="${x}" y="${y + 26}" font-size="28" font-weight="800" fill="#1d1d1d">+</text>`; x += 28; row(b, ICON[kind]); }
  return ksvg(Math.max(200, Math.min(380, x + 8)), y + 42, g);
}
function svgBakken(n, k) {
  let g = '';
  for (let i = 0; i < n; i++) {
    const x = 8 + i * 92;
    g += `<path d="M${x} 20h80l-8 56h-64z" fill="#FFC61A" stroke="#1d1d1d" stroke-width="2.5"/>`;
    for (let j = 0; j < k; j++) g += `<rect x="${x + 12 + (j % 3) * 20}" y="${6 + Math.floor(j / 3) * 16}" width="17" height="13" rx="2" fill="#2FA84F" stroke="#1d1d1d" stroke-width="1.5"/>`;
  }
  return ksvg(8 + n * 92, 82, g);
}
function uniq4(ans, cands, lo = 0, hi = 99) {
  const set = [ans];
  for (const c of cands) if (set.length < 4 && c >= lo && c <= hi && !set.includes(c)) set.push(c);
  let d = 2; while (set.length < 4) { for (const c of [ans + d, ans - d]) if (set.length < 4 && c >= lo && c <= hi && !set.includes(c)) set.push(c); d++; }
  return set;
}
function makeKItem(type) {
  const it = { type, mode: 'hokje' };
  if (type === 'reeks') {
    const kind = pick(['verder', 'verder', 'terug', 'twee', 'tien']);
    const step = { verder: 1, terug: -1, twee: 2, tien: 10 }[kind];
    const st = kind === 'verder' ? rand(6, 16) : kind === 'terug' ? rand(8, 20) : kind === 'twee' ? 2 * rand(1, 6) : 10 * rand(1, 5);
    const seq = [0, 1, 2, 3].map(i => st + i * step);
    const gap = Math.random() < .7 ? 3 : rand(1, 2);
    it.answer = seq[gap];
    it.pic = `<div class="k-rij">${seq.map((v, i) => i === gap ? BOX : `<span class="k-cel">${v}</span>`).join('')}</div>`;
    it.text = (kind === 'verder' ? 'Tel verder. ' : kind === 'terug' ? 'Tel terug. ' : '') + 'Welk getal komt in het lege hokje?';
    it.say = (kind === 'verder' ? KP(0) + ' | ' : kind === 'terug' ? KP(1) + ' | ' : '') + KP(2);
  }
  if (type === 'plus' || type === 'min') {
    let a, b;
    if (type === 'plus') { a = rand(2, 12); b = rand(1, Math.min(9, 20 - a)); }
    else { a = rand(5, 20); b = rand(1, Math.min(9, a)); }
    it.answer = type === 'plus' ? a + b : a - b;
    it.pic = `<div class="k-rij k-som"><span>${a}</span><span>${type === 'plus' ? '+' : '−'}</span><span>${b}</span><span>=</span>${BOX}</div>`;
    it.text = '';
    it.say = `Hoeveel is ${a} ${type === 'plus' ? 'plus' : 'min'} ${b}?`;
  }
  if (type === 'splits') {
    const n = rand(5, 10), k = rand(1, n - 1), left = Math.random() < .5;
    it.answer = n - k;
    it.pic = `<div class="k-huis"><svg class="k-dak" viewBox="0 0 174 72"><path d="M3 70 L87 4 L171 70Z" fill="#FFC61A" stroke="#1d1d1d" stroke-width="4" stroke-linejoin="round"/><text x="87" y="60" text-anchor="middle" font-size="36" font-weight="800" font-family="Baloo 2, sans-serif" fill="#1d1d1d">${n}</text></svg><div class="k-kamers">${left ? `<span class="k-cel">${k}</span>${BOX}` : `${BOX}<span class="k-cel">${k}</span>`}</div></div>`;
    it.text = 'Splits het getal. Welk getal moet in het lege hokje?';
    it.say = KP(3) + ' | ' + KP(4);
  }
  if (type === 'lijn') {
    let x; do { x = rand(2, 19); } while (x === 10 || x === 5 || x === 15);
    it.mode = 'bol'; it.answer = x;
    it.options = uniq4(x, shuffle([x - 1, x + 1, 20 - x, x + 2]), 0, 20).sort((p, q) => p - q).map(String);
    it.answerLabel = String(x);
    it.pic = svgLijn(x);
    it.text = 'Welk getal hoort bij de pijl?';
    it.say = KP(5) + ' | ' + KP(14);
  }
  if (type === 'blokjes') {
    const a = rand(3, 9), b = rand(2, Math.min(9, 20 - a));
    it.answer = a + b; it.unit = 'blokjes';
    it.pic = svgBlocks(a, b);
    it.text = 'Hoeveel blokjes zijn er samen?';
    it.say = KP(6);
  }
  if (type === 'verhaal') {
    const kind = pick(['pion', 'bord', 'hek', 'paal', 'steen']);
    const V = VERHAAL[kind];
    let a, b;
    if (V.op === '+') { a = rand(4, 12); b = rand(2, Math.min(8, 20 - a)); }
    else if (V.op === '-') { a = rand(8, 18); b = rand(2, 7); }
    else { a = rand(8, 15); b = rand(3, a - 2); }
    it.answer = V.op === '+' ? a + b : a - b;
    it.unit = { pion: 'pionnen', bord: 'bordjes', hek: 'hekken', paal: 'paaltjes', steen: 'stenen' }[kind];
    it.pic = svgItems(kind, a, b, V.op);
    it.text = V.text(a, b).replace(/<[^>]+>/g, '');
    it.say = V.say(a, b);
  }
  if (type === 'groepjes') {
    const n = rand(2, 4), k = rand(2, n === 4 ? 4 : 5);
    it.answer = n * k; it.unit = 'stenen';
    it.pic = svgBakken(n, k);
    it.text = `Kijk naar de bakken. In elke bak zitten ${k} stenen. Hoeveel stenen zijn er samen?`;
    it.say = `${KP(7)} | ${KP(8)} ${k} | stenen. | ${KP(9)}`;
  }
  if (type === 'klok') {
    const h = rand(1, 12), nx = h % 12 + 1;
    it.mode = 'bol'; it.answerLabel = `${h} uur`;
    it.options = shuffle([`${h} uur`, `${nx} uur`, `half ${h}`, `${(h + 5) % 12 + 1} uur`]);
    it.pic = svgKlok(h);
    it.text = 'Hoe laat is het?';
    it.say = KP(10) + ' | ' + KP(14);
  }
  if (type === 'geld') {
    let coins; do { coins = Array.from({ length: rand(2, 4) }, () => pick([1, 2])); } while (coins.reduce((p, q) => p + q) > 9);
    coins.sort((p, q) => q - p);
    const tot = coins.reduce((p, q) => p + q);
    it.mode = 'bol'; it.answerLabel = `${tot} euro`;
    it.options = uniq4(tot, [coins.length, tot + 1, tot - 1], 1, 12).sort((p, q) => p - q).map(v => `${v} euro`);
    it.pic = svgGeld(coins);
    it.text = 'Hoeveel euro is dit samen?';
    it.say = KP(11) + ' | ' + KP(14);
  }
  if (type === 'meten') {
    const hs = shuffle([60, 95, 130]), lang = Math.random() < .5;
    const idx = hs.indexOf(lang ? 130 : 60);
    it.mode = 'bol'; it.answerLabel = 'ABC'[idx];
    it.options = ['A', 'B', 'C'];
    it.pic = svgPalen(hs);
    it.text = lang ? 'Welke paal is het langst?' : 'Welke paal is het kortst?';
    it.say = (lang ? KP(12) : KP(13)) + ' | ' + KP(14);
  }
  if (it.mode === 'bol') it.answer = it.answerLabel;
  return it;
}
/* Na de afname van M3 (half januari tot half februari) gaat de keuring mee omhoog: opgaven van het moment waar Raff nu aan werkt. */
function keurLabel() {
  if (new Date() < new Date(2027, 1, 15)) return 0;
  const l = REKENEN.map(k => labelIdx(k, stats[k].niveau)).sort((a, b) => a - b);
  return Math.max(1, l[Math.floor(l.length / 2)]);
}
function makeKGroot(type, L) {
  let lv = 1; for (let i = 1; i <= maxNiv(type); i++) if (labelIdx(type, i) <= L) lv = i;
  const t = makeTask(type, lv), it = { type, groot: true, say: t.say, text: t.text, pic: t.pic || '', unit: t.unit || '' };
  if (type === 'sprong' && t.values && !t.groot) it.pic = `<div class="k-rij">${t.values.map((v, i) => i === t.gap ? BOX : `<span class="k-cel">${v}</span>`).join('')}</div>`;
  it.text = it.text.replace(/<span class="q-cel leeg">\?<\/span>/, BOX);
  if (typeof t.answer === 'number') { it.mode = 'hokje'; it.answer = t.answer; }
  else { it.mode = 'bol'; it.answer = t.answer; it.options = [...t.choices]; }
  return it;
}
function makeKeuring() {
  const L = keurLabel();
  if (L) return ['tellen', 'tien_en', 'erbij', 'eraf', 'splitsen', 'sprong', 'verhaal', 'klok', 'geld', 'meten'].map(k => makeKGroot(k, L));
  const order = ['reeks', 'blokjes', 'plus', 'min', 'splits', 'lijn', 'verhaal', 'groepjes', pick(['klok', 'geld']), 'meten'];
  return order.map(makeKItem);
}
const keur = { items: [], i: 0, val: '', results: [], review: null, count: 0, last: null };
window.__keur = keur; window.__makeKGroot = makeKGroot;
window.__goCam = (n) => goCam(n);
function kShow(id) { for (const s of ['kVraag', 'kRapport']) $(s).classList.toggle('hidden', s !== id); }
function startKeuring() {
  unlockAudio(); loadClips(); loadSfx();
  keur.items = makeKeuring(); keur.i = 0; keur.results = []; keur.review = null;
  $('title').classList.add('hidden'); $('hud').classList.add('hidden'); $('panel').classList.add('hidden');
  $('keuring').classList.remove('hidden');
  goCam('dorp');
  kShow('kVraag');
  $('kNum').textContent = '';
  $('kPic').innerHTML = '<div class="k-intro">' + KEURMEESTER_SVG + '</div>';
  $('kText').textContent = 'Ik ben de keurmeester. Ik kijk of je alles al kunt, net als bij de toets op school. Luister goed. Schrijf het getal in het hokje of kleur het bolletje.';
  $('kAns').innerHTML = '';
  $('kNext').textContent = 'Beginnen'; $('kNext').disabled = false;
  $('kNext').onclick = () => { sfx.tap(); kItem(); };
  renderKProg();
  speak(`${KP(20)} | ${KP(21)} | ${KP(24)}`);
}
function renderKProg() {
  $('kProg').innerHTML = keur.items.map((_, j) => `<span class="${j < keur.i ? 'done' : j === keur.i && !keur.review ? 'now' : ''}"></span>`).join('');
}
function kItem() {
  const it = keur.items[keur.i];
  keur.val = '';
  $('kNum').textContent = keur.i + 1;
  $('kPic').innerHTML = it.pic + (it.mode === 'hokje' && !it.pic.includes('kBox') ? '' : '');
  $('kText')[it.groot ? 'innerHTML' : 'textContent'] = it.text;
  if (it.mode === 'hokje') {
    const needBox = !(it.pic + it.text).includes('id="kBox"');
    $('kAns').innerHTML = (needBox ? `<div class="k-unit">${BOX}<span>${it.unit || ''}</span></div>` : '') +
      `<div class="numpad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-d="${d}">${d}</button>`).join('')}<button data-d="wis" class="wis" aria-label="Wissen">&#9003;</button><button data-d="0">0</button></div>`;
    $('kAns').querySelectorAll('.numpad button').forEach(b => b.onclick = () => {
      sfx.tap();
      if (b.dataset.d === 'wis') keur.val = keur.val.slice(0, -1);
      else if (keur.val.length < (it.groot ? 3 : 2)) keur.val = (keur.val === '0' ? '' : keur.val) + b.dataset.d;
      $('kBox').textContent = keur.val; $('kNext').disabled = keur.val === '';
    });
  } else {
    $('kAns').innerHTML = `<div class="bol-list">${it.options.map((o, j) => `<button class="bol-opt" data-v="${o}"><span class="bol"></span><b>${'ABCD'[j]}</b><span>${it.type === 'meten' && it.answer.length === 1 ? 'paal ' + o : o}</span></button>`).join('')}</div>`;
    $('kAns').querySelectorAll('.bol-opt').forEach(b => b.onclick = () => {
      sfx.tap(); keur.val = b.dataset.v;
      $('kAns').querySelectorAll('.bol-opt').forEach(x => x.classList.toggle('sel', x === b));
      $('kNext').disabled = false;
    });
  }
  $('kNext').textContent = 'Klaar'; $('kNext').disabled = true;
  $('kNext').onclick = kSubmit;
  renderKProg();
  speak(it.say);
}
function kSubmit() {
  const it = keur.items[keur.i];
  if (keur.val === '') return;
  const given = it.mode === 'hokje' ? Number(keur.val) : keur.val;
  keur.results.push({ type: it.type, given, ok: given === it.answer });
  sfx.tap(); keur.i++;
  if (keur.i < keur.items.length) { speak(KP(15)); setTimeout(kItem, 500); }
  else kRapport();
}
function kRapport() {
  const ok = keur.results.filter(r => r.ok).length, n = keur.results.length;
  keur.count++; save();
  keur.last = { ok, n, mis: [...new Set(keur.results.filter(r => !r.ok).map(r => KNAAM[r.type]))] };
  addKeurBord(keur.count - 1);
  kShow('kRapport');
  $('kNum').textContent = '';
  renderKProg();
  const cats = {};
  keur.results.forEach(r => { const c = KCAT[r.type]; cats[c] = cats[c] || { ok: 0, n: 0 }; cats[c].n++; if (r.ok) cats[c].ok++; });
  $('kScore').textContent = `${ok} van de ${n} goed`;
  $('kCats').innerHTML = Object.entries(cats).map(([c, v]) => `<li><span>${c}</span><span class="k-stars">${'<i class="on"></i>'.repeat(v.ok)}${'<i></i>'.repeat(v.n - v.ok)}</span></li>`).join('');
  const wrong = keur.items.map((it, j) => ({ it, r: keur.results[j] })).filter(x => !x.r.ok);
  $('kReview').classList.toggle('hidden', !wrong.length);
  $('kReview').onclick = () => { sfx.tap(); keur.review = { list: wrong, j: 0 }; kReviewItem(); };
  $('kHome').onclick = () => { sfx.tap(); endKeuring(); };
  sfx.fanfare(); confetti();
  speak(`${KP(22)} | ${KP(16)} ${ok}. | ${ok === n ? KP(23) : KP(19)}`);
}
function kReviewItem() {
  const { list, j } = keur.review;
  if (j >= list.length) { keur.review = null; kRapport2(); return; }
  const { it, r } = list[j];
  kShow('kVraag');
  $('kNum').textContent = keur.items.indexOf(it) + 1;
  $('kPic').innerHTML = it.pic;
  $('kText')[it.groot ? 'innerHTML' : 'textContent'] = it.text;
  if (it.mode === 'hokje') {
    if (!(it.pic + it.text).includes('id="kBox"')) $('kAns').innerHTML = `<div class="k-unit">${BOX}<span>${it.unit || ''}</span></div>`; else $('kAns').innerHTML = '';
    $('kBox').innerHTML = `<s class="k-was">${r.given}</s>${it.answer}`; $('kBox').classList.add('goed');
    $('kAns').insertAdjacentHTML('beforeend', `<p class="k-uitleg">Het goede antwoord is ${it.answer}.</p>`);
    speak(`${KP(17)} ${it.answer}.`);
  } else {
    $('kAns').innerHTML = `<div class="bol-list">${it.options.map((o, q) => `<div class="bol-opt ${o === it.answer ? 'goed' : o === r.given ? 'fout' : ''}"><span class="bol"></span><b>${'ABCD'[q]}</b><span>${it.type === 'meten' && it.answer.length === 1 ? 'paal ' + o : o}</span></div>`).join('')}</div><p class="k-uitleg">Het goede antwoord is ${it.type === 'meten' && it.answer.length === 1 ? 'paal ' + it.answer : it.answer}.</p>`;
    speak(KP(18));
  }
  $('kNext').textContent = j + 1 < list.length ? 'Volgende' : 'Klaar met nakijken'; $('kNext').disabled = false;
  $('kNext').onclick = () => { sfx.tap(); keur.review.j++; kReviewItem(); };
}
function kRapport2() { kShow('kRapport'); $('kReview').classList.add('hidden'); }
function endKeuring() {
  $('keuring').classList.add('hidden');
  stopSpeech();
  if (mode === 'play') { $('hud').classList.remove('hidden'); $('panel').classList.remove('hidden'); }
  else $('title').classList.remove('hidden');
}
const KEURMEESTER_SVG = `<svg viewBox="0 0 120 120" class="keurmeester" aria-label="De keurmeester"><circle cx="60" cy="66" r="34" fill="#F5C9A0" stroke="#1d1d1d" stroke-width="3"/><path d="M24 54a36 32 0 0 1 72 0z" fill="#fff" stroke="#1d1d1d" stroke-width="3"/><rect x="18" y="52" width="84" height="8" rx="4" fill="#fff" stroke="#1d1d1d" stroke-width="3"/><rect x="54" y="26" width="12" height="10" rx="2" fill="#2FA84F"/><circle cx="48" cy="70" r="4" fill="#1d1d1d"/><circle cx="72" cy="70" r="4" fill="#1d1d1d"/><path d="M48 84q12 9 24 0" stroke="#1d1d1d" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="74" y="82" width="34" height="34" rx="3" fill="#c98b4a" stroke="#1d1d1d" stroke-width="3"/><rect x="79" y="88" width="24" height="24" fill="#fff"/><path d="M83 96l4 4 8-8M83 106h16" stroke="#2FA84F" stroke-width="3" fill="none"/></svg>`;
$('keurBtn').onclick = () => { sfx.tap(); startKeuring(); };
$('kSpeak').onclick = () => { sfx.tap(); const it = keur.items[keur.i]; if (keur.review) { const x = keur.review.list[keur.review.j]; if (x) speak(x.it.say); } else if (it && $('kNum').textContent) speak(it.say); };

/* ---------------- Ouderscherm ---------------- */
/* slot voor ouders: een keersom die een kind van 6 nog niet kan */
let gateAns = 0;
function openGate() {
  const a = rand(6, 9), b = rand(6, 9); gateAns = a * b;
  $('gateQ').textContent = `${a} × ${b} =`; $('gateIn').value = ''; $('gateMsg').textContent = '';
  $('gate').classList.remove('hidden'); setTimeout(() => $('gateIn').focus(), 50);
}
function tryGate() {
  if (Number($('gateIn').value.trim()) === gateAns) { $('gate').classList.add('hidden'); openOuder(); }
  else { $('gateMsg').textContent = 'Dat klopt niet. Probeer het nog een keer.'; $('gateIn').value = ''; }
}
$('parentBtn').onclick = () => { sfx.tap(); openGate(); };
$('ouderTitleBtn').onclick = () => { sfx.tap(); openGate(); };
$('gateGo').onclick = tryGate;
$('gateIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') tryGate(); });
$('gateClose').onclick = () => { sfx.tap(); $('gate').classList.add('hidden'); };
function openOuder() {
  document.querySelectorAll('.seg').forEach(seg => {
    const key = seg.dataset.key;
    seg.querySelectorAll('button').forEach(b => {
      b.classList.toggle('sel', settings[key] === b.dataset.v);
      b.onclick = () => { settings[key] = b.dataset.v; save(); updateBeacon(); openOuder(); };
    });
  });
  $('recBody').textContent = (Object.keys(records).length ? 'Kraan-records: ' + Object.entries(records).map(([lv, s]) => `${String(lv)[0] === 'z' ? 'zware klus ' + String(lv).slice(1) : 'niveau ' + lv}: ${s} s`).join(', ') : 'Nog geen kraan-record.') + ' ' +
    `Zware Klus: ${zwaar.earned} van de 5 voertuigen verdiend. ` +
    (keur.last ? `Laatste keuring: ${keur.last.ok} van de ${keur.last.n} goed.` + (keur.last.mis.length ? ` Nog oefenen: ${keur.last.mis.join(', ')}.` : '') : 'Nog geen keuring gedaan.');
  renderNiveau();
  $('codeWis').textContent = 'Voortgang wissen'; wisKlaar = false;
  renderSaveInfo(); renderSlinger();
  $('ouder').classList.remove('hidden');
}
/* ---------------- Niveauoverzicht M3 t/m E4 (alleen voor ouders) ---------------- */
const datum = (d) => new Date(2026, 0, d).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long' });
const wanneer = (d) => { const v = vandaag() - d; return !d ? 'nog niet' : v <= 0 ? 'vandaag' : v === 1 ? 'gisteren' : v < 30 ? `${v} dagen geleden` : datum(d); };
const isNieuw = (k) => { const s = stats[k]; return s.niveau === 1 && !s.dag && !s.goed && !s.fout; };
const TOETS = ['januari 2027', 'juni 2027', 'januari 2028', 'juni 2028'];
const opsom = (l) => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1];
function ladder(k) {
  const s = stats[k], cur = s.klaar ? 4 : labelIdx(k, s.niveau);
  return LABELS.map((L, i) => {
    const stappen = NIV[k].map((l, j) => l === L ? j + 1 : 0).filter(Boolean);
    if (!stappen.length) return `<span class="lad nvt" title="${L}: hoort hier niet bij">${L}</span>`;
    if (i < cur) return `<span class="lad ok" title="${L} gehaald${s.geh[i] ? ' op ' + datum(s.geh[i]) : ''}">${L}</span>`;
    if (i > cur) return `<span class="lad ${s.geh[i] ? 'eerder' : ''}">${L}</span>`;
    const binnen = stappen.indexOf(s.niveau), deel = isNieuw(k) ? 0 : (binnen + Math.min(.9, s.hist.reduce((a, b) => a + b, 0) / 10)) / stappen.length;
    return `<span class="lad bezig" style="--p:${Math.round(deel * 100)}%">${L}</span>`;
  }).join('');
}
function niveauStatus(k) {
  if (isNieuw(k)) return ['leeg', 'nog niet geoefend'];
  const s = stats[k], d = (s.klaar ? 4 : labelIdx(k, s.niveau)) - doelIdx();
  return d > 0 ? ['hoger', 'verder dan het doel'] : d === 0 ? ['op', 'werkt aan het doel'] : ['onder', 'nog onder het doel'];
}
function volgende(k) {
  const h = stats[k].hist, i = h.lastIndexOf(0), over = Math.max(1, reeksNodig(k) - (h.length - 1 - i));
  return `nog ${over === 1 ? '1 goed antwoord' : over + ' goede antwoorden achter elkaar'} tot ${isGrens(k) ? 'het volgende niveau' : 'de volgende stap'}`;
}
function renderNiveau() {
  const doel = doelIdx(), groep = (f) => Object.keys(TYPES).filter(f).map(k => TYPES[k].naam.toLowerCase());
  const st = Object.fromEntries(Object.keys(TYPES).map(k => [k, niveauStatus(k)[0]]));
  const zwak = Object.keys(TYPES).filter(k => stats[k].hist.length >= 5 && pct10(stats[k]) < 70);
  const zin = [`Doel nu: <b>${LABELS[doel]}</b>, de toets van ${TOETS[doel]}.${doel < 3 ? ` Daarna werkt het spel toe naar ${opsom(LABELS.slice(doel + 1))}.` : ''}`];
  const h = groep(k => st[k] === 'hoger'), o = groep(k => st[k] === 'op'), l = groep(k => st[k] === 'onder'), n = groep(k => st[k] === 'leeg');
  if (h.length) zin.push(`<b>Verder dan ${LABELS[doel]}:</b> ${opsom(h)}.`);
  if (o.length) zin.push(`<b>Werkt aan ${LABELS[doel]}:</b> ${opsom(o)}.`);
  if (l.length) zin.push(`<b>Nog onder ${LABELS[doel]}:</b> ${opsom(l)}. Dit komt vaker op de werkbon.`);
  if (zwak.length) zin.push(`<b>Extra aandacht:</b> ${opsom(zwak.map(k => TYPES[k].naam.toLowerCase()))} (minder dan 70% goed).`);
  if (n.length) zin.push(`<b>Nog niet geoefend:</b> ${opsom(n)}.`);
  const rij = (k) => {
    const s = stats[k], [cls, tekst] = niveauStatus(k), p = pct10(s), lab = labelVan(k, s.niveau);
    const zelfde = (i) => { const L = NIV[k][i], alle = NIV[k].filter(x => x === L).length; return alle > 1 ? `${L} (${NIV[k].slice(0, i + 1).filter(x => x === L).length}/${alle})` : L; };
    return `<div class="niv-rij"><div class="niv-naam"><b>${TYPES[k].naam}</b><small>${s.klaar ? 'E4 gehaald, blijft herhalen' : 'nu: ' + WAT[k][lab]}</small></div>
      <div class="niv-lad">${ladder(k)}</div>
      <div class="niv-info"><span class="niv-st ${cls}">${tekst}</span><small>${p === null ? 'nieuwe stap, nog geen score' : `laatste ${s.hist.length}: ${p}% goed${s.hist.length < 5 ? ' (voorlopig)' : ''}`}${isNieuw(k) ? "" : ` · ${s.goed} goed, ${s.fout} fout · ${wanneer(s.dag)}`}</small>${s.klaar || k === 'lezen' || isNieuw(k) ? '' : `<small>${volgende(k)}</small>`}</div>
      <label class="niv-kies">Oefent op <select data-k="${k}">${NIV[k].map((L, i) => `<option value="${i + 1}" ${i + 1 === s.niveau ? 'selected' : ''}>${zelfde(i)}</option>`).join('')}</select></label></div>`;
  };
  $('nivBox').innerHTML = `<div class="niv-sam">${zin.map(z => `<p>${z}</p>`).join('')}</div><h3>Rekenen</h3>${REKENEN.map(rij).join('')}<h3>Taal en lezen</h3>${TAAL.map(rij).join('')}`;
  $('nivBox').querySelectorAll('select').forEach(sel => sel.onchange = () => {
    const s = stats[sel.dataset.k]; s.niveau = Number(sel.value); s.hist = []; s.instap = true; s.klaar = false; s.streak = 0; s.errs = 0; save(); renderNiveau(); renderSaveInfo();
  });
}
let wisKlaar = false;
function renderSlinger() {
  $('slinger').innerHTML = SLINGER.map(r => `<div class="sl-rij"><span class="sl-touw"></span>${r.k.map(k => `<button class="sl-kaart ${slingerUit.has(k) ? 'uit' : ''}" data-k="${k}" style="--bg:${r.bg}" aria-pressed="${!slingerUit.has(k)}"><i></i><span>${k}</span></button>`).join('')}</div>`).join('');
  $('slinger').querySelectorAll('.sl-kaart').forEach(b => b.onclick = () => {
    const k = b.dataset.k; if (slingerUit.has(k)) slingerUit.delete(k); else slingerUit.add(k); renderSlinger(); save();
  });
  const alle = [1, 2, 3].flatMap(l => WORDS[l]); const n = alle.filter(magWoord).length;
  $('slingerNote').textContent = slingerUit.size === 0 ? `Alle klanken staan aan. Op M3 kiezen de minigraver en de kraan uit ${alle.length} woorden.`
    : `Uit: ${[...slingerUit].join(', ')}. Er blijven ${n} van de ${alle.length} woorden over.` + (n < 8 ? ' Dat is weinig: dan komen er toch ook andere woorden langs.' : '');
}
$('slingerAll').onclick = () => { slingerUit.clear(); renderSlinger(); };
window.__slinger = { slingerUit, magWoord, pickWords };
$('ouderClose').onclick = () => { save(); $('ouder').classList.add('hidden'); };
$('codeWis').onclick = () => {
  if (!wisKlaar) { wisKlaar = true; $('codeWis').textContent = 'Zeker weten? Tik nog een keer'; return; }   // eerst de code opschrijven kan dan nog
  saveReady = false; writeCookie('', 0); location.reload();
};
$('soundBtn').onclick = () => { settings.sound = !settings.sound; $('soundOff').classList.toggle('hidden', settings.sound); sfxOut(); if (settings.sound) sfx.tap(); };

/* ---------------- Voortgang bewaren ----------------
   1) op het apparaat (als de browser dat toestaat)
   2) altijd ook als korte code, voor als het niet bewaard kan worden of voor een ander apparaat */
const CODE_TYPES = ['tellen', 'erbij', 'eraf', 'splitsen', 'tien_en', 'spellen', 'lezen', 'sprong', 'tiental', 'tientallen', 'verhaal'];
const CODE_ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
// De gehoste versie mag niets op het apparaat opslaan: de voortgang loopt via de code.
const canStore = false;
/* voortgang bewaren: één functionele cookie op dit apparaat met de voortgangscode en de instellingen */
const COOKIE = 'bouwplaats';
let saveReady = false;
function cookiePath() { const p = location.pathname; return p.slice(0, p.lastIndexOf('/') + 1) || '/'; }
function writeCookie(val, maxAge) {
  try { document.cookie = `${COOKIE}=${encodeURIComponent(val)}; max-age=${maxAge}; path=${cookiePath()}; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`; } catch (e) {}
}
function readCookie() {
  try { const m = document.cookie.split('; ').find(c => c.startsWith(COOKIE + '=')); return m ? JSON.parse(decodeURIComponent(m.slice(COOKIE.length + 1))) : null; } catch (e) { return null; }
}
const SAVE_KEYS = ['uitleg', 'threshold', 'voice', 'focus', 'bonus', 'hulp', 'zwaar', 'print'];
function save() {
  if (!saveReady) return;
  const inst = {}; for (const k of SAVE_KEYS) inst[k] = settings[k];
  writeCookie(JSON.stringify({ c: makeCode(), s: inst, u: [...slingerUit], n: pakStats(), h: NAAM_ORDE.map(k => (net[k] || []).join('')).join('_'), p: [4, 5, 6].map(l => tekstNr[l]).join('.'), r: Object.entries(records).map(([k, v]) => k + '-' + v).join('_'), k: keur.last ? [keur.last.ok, keur.last.n] : undefined }), 60 * 60 * 24 * 400);
}
/* alle onderdelen kort opgeschreven: stap-goed-fout-laatste tien-dag-gehaald-vlag-uitleg */
const NAAM_ORDE = [...CODE_TYPES, 'bordjes', 'woorden', 'klok', 'geld', 'meten'];
const b36 = (n) => Math.max(0, n | 0).toString(36), uit36 = (x) => parseInt(x, 36) || 0;
const pakStats = () => NAAM_ORDE.map(k => { const s = stats[k]; return [s.niveau, b36(s.goed), b36(s.fout), parseInt('1' + s.hist.join(''), 2).toString(36), b36(s.dag), s.geh.map(b36).join('.'), (s.instap ? 1 : 0) + (s.klaar ? 2 : 0), b36(s.uitleg)].join('-'); }).join('_');
function leesStats(str) {
  String(str).split('_').forEach((r, i) => {
    const k = NAAM_ORDE[i], f = r.split('-'); if (!k || f.length < 8) return;
    const s = stats[k];
    s.niveau = Math.max(1, Math.min(maxNiv(k), Number(f[0]) || 1)); s.goed = uit36(f[1]); s.fout = uit36(f[2]);
    s.hist = uit36(f[3]).toString(2).slice(1).split('').filter(Boolean).map(Number); s.dag = uit36(f[4]);
    s.geh = [0, 1, 2, 3].map(j => uit36(f[5].split('.')[j] || '0')); s.instap = !!(f[6] & 1); s.klaar = !!(f[6] & 2); s.uitleg = uit36(f[7]);
  });
}
function loadSaved() {
  const d = readCookie();
  if (d && d.s) for (const k of SAVE_KEYS) if (d.s[k] != null) settings[k] = d.s[k];
  if (d && Array.isArray(d.u)) d.u.forEach(k => slingerUit.add(k));
  let ok = false;
  if (d && d.c) ok = applyCode(d.c);
  if (d && d.w > 1) stats.woorden.niveau = Math.min(3, d.w);   // bewaard met een oudere versie
  if (d && d.n) leesStats(d.n);
  if (d && d.h) d.h.split('_').forEach((r, i) => { if (NAAM_ORDE[i]) net[NAAM_ORDE[i]] = r.match(/../g) || []; });
  else if (d) for (const k in stats) if (!stats[k].klaar) stats[k].instap = true;   // eerste keer met deze versie: opnieuw snel zijn eigen stap zoeken, niets gaat terug
  if (d && d.p) d.p.split('.').forEach((v, i) => { tekstNr[i + 4] = Number(v) || 0; });
  if (d && d.r) d.r.split('_').forEach(x => { const [k, v] = x.split('-'); if (Number(v)) records[k] = Number(v); });
  if (d && d.k) keur.last = { ok: d.k[0], n: d.k[1], mis: [] };
  saveReady = true;
  if (ok && roadPieces > 0) { const el = $('welkomTerug'); el.textContent = `Welkom terug, uitvoerder. Je hebt al ${roadPieces} ${roadPieces === 1 ? 'klus' : 'klussen'} geklaard.`; el.classList.remove('hidden'); }
  save();
}
function rebuildDorp(road, lamps) {
  for (let i = roadPieces; i < road; i++) addRoadPiece(i, false);
  for (let i = bonusCount; i < lamps; i++) addLamp(i, false);
  roadPieces = Math.max(roadPieces, road); bonusCount = Math.max(bonusCount, lamps);
}
/* De code heeft 20 tekens in groepjes van 4. Oude codes van 8 tot 10 tekens blijven werken. */
const CODE_VELDEN = [['road', 1024], ['lamps', 256], ['zw', 6], ['kr', 256], ['keurN', 128], ['pr', 16]];
const codeChk = (body) => { let a = 7, b = 3; [...body].forEach((c, i) => { const v = CODE_ABC.indexOf(c); a = (a * 5 + v + i) % 32; b = (b * 3 + v * (i + 2)) % 31; }); return CODE_ABC[a] + CODE_ABC[b]; };
function makeCode() {
  let n = 0n;
  for (const k of NAAM_ORDE) n = n * 7n + BigInt(stats[k].niveau - 1);
  const v = { road: roadPieces, lamps: bonusCount, zw: zwaar.earned, kr: krant.gelezen, keurN: keur.count, pr: printk.idx };
  for (const [k, m] of CODE_VELDEN) n = n * BigInt(m) + BigInt(Math.min(m - 1, v[k]));
  let out = '';
  for (let i = 0; i < 18; i++) { out = CODE_ABC[Number(n % 32n)] + out; n /= 32n; }
  return (out + codeChk(out)).match(/.{4}/g).join('-');
}
function leesNieuweCode(c) {
  const body = c.slice(0, 18); if (codeChk(body) !== c.slice(18)) return null;
  let n = 0n; for (const ch of body) n = n * 32n + BigInt(CODE_ABC.indexOf(ch));
  const d = {};
  for (const [k, m] of [...CODE_VELDEN].reverse()) { d[k] = Number(n % BigInt(m)); n /= BigInt(m); }
  d.niv = {};
  for (const k of [...NAAM_ORDE].reverse()) { d.niv[k] = Number(n % 7n) + 1; n /= 7n; if (d.niv[k] > maxNiv(k)) return null; }
  return n === 0n ? d : null;
}
function readCode(str) {
  const c = String(str).toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/I/g, '1');
  if (c.length === 20 && ![...c].some(ch => CODE_ABC.indexOf(ch) < 0)) return leesNieuweCode(c);
  // oudere codes: 9 tekens, 8 tekens (met zware klus) of 7 tekens (oude code)
  if ((c.length < 7 || c.length > 10) || [...c].some(ch => CODE_ABC.indexOf(ch) < 0)) return null;
  const body = c.slice(0, -1);
  const chk = [...body].reduce((a, ch, i) => a + CODE_ABC.indexOf(ch) * (i + 1), 0) % 32;
  if (CODE_ABC[chk] !== c[c.length - 1]) return null;
  let n = 0; for (const ch of body) n = n * 32 + CODE_ABC.indexOf(ch);
  let keurN = 0, kr = 0, bo = 1, pr = 0;
  if (c.length === 10) { pr = n % 16; n = Math.floor(n / 16); }
  if (c.length >= 9) { keurN = n % 7; n = Math.floor(n / 7); kr = n % 16; n = Math.floor(n / 16); bo = n % 3 + 1; n = Math.floor(n / 3); }
  let zw = 0; if (c.length >= 8) { zw = n % 6; n = Math.floor(n / 6); }
  const lamps = n % 32; n = Math.floor(n / 32);
  const road = n % 64; n = Math.floor(n / 64);
  const lv = [];
  for (let i = CODE_TYPES.length - 1; i >= 0; i--) { lv[i] = n % 3 + 1; n = Math.floor(n / 3); }
  if (n !== 0) return null;
  return { lv, road, lamps, zw, bo, kr, keurN, pr };
}
function applyCode(str) {
  const d = readCode(str); if (!d) return false;
  const zet = (k, n) => { const s = stats[k]; s.niveau = n; s.hist = []; s.streak = 0; s.klaar = false; s.instap = true; };   // instap: hij vindt snel zijn eigen stap
  if (d.niv) for (const k in d.niv) zet(k, d.niv[k]);
  else CODE_TYPES.forEach((k, i) => zet(k, k === 'tellen' && d.lv[i] === 3 ? 4 : d.lv[i]));   // zandscheppen tellen kan hij al
  rebuildDorp(d.road, d.lamps);
  zwaar.earned = Math.max(zwaar.earned, d.zw); showVehicles(zwaar.earned); updateBeacon();
  if (d.bo > 1) zet('bordjes', d.bo);
  krant.gelezen = Math.max(krant.gelezen, d.kr);
  printk.idx = Math.max(printk.idx, d.pr);
  while (keur.count < d.keurN) { addKeurBord(keur.count); keur.count++; }
  save(); return true;
}
function renderSaveInfo() {
  $('saveNote').textContent = 'De voortgang wordt na elke opdracht vanzelf bewaard op dit apparaat. Speelt Raff op een ander apparaat of in een andere browser, vul dan deze code daar in. Schrijf hem voor de zekerheid op, bijvoorbeeld op de bouwpas.';
  $('codeOut').textContent = makeCode();
  $('codeMsg').textContent = '';
}
$('codeGo').onclick = () => {
  const ok = applyCode($('codeIn').value);
  $('codeMsg').textContent = ok ? 'Gelukt: Raff gaat verder waar hij was.' : 'Deze code klopt niet. Kijk hem nog even na.';
  if (ok) { $('codeIn').value = ''; openOuder(); $('codeMsg').textContent = 'Gelukt: Raff gaat verder waar hij was.'; }
};
function showCodeOnDone() {
  save();
  const el = $('doneCode'); if (!el) return;
  el.classList.toggle('hidden', canStore);
  el.innerHTML = `Code voor de volgende keer (voor papa of mama): <b style="white-space:nowrap">${makeCode()}</b>`;
}
const hadSave = false;
window.__stats = stats;
window.__save = { canStore: () => canStore, makeCode, readCode, applyCode, hadSave, save };

/* ---------------- Bouwkrant: voorlezen en voortgang ---------------- */
const VERHALEN = [
  { t: 'Hoog in de kraan', z: 'Bram zit hoog in de kraan. Hij tilt een blok op. Het blok is zwaar. Het gaat naar de top van de flat. Raff kijkt mee. Hij zwaait naar Bram. Bram zwaait terug.' },
  { t: 'Zand in de bak', z: 'De shovel schept zand. Een schep, nog een schep. De bak van de kiepwagen is vol. De kiepwagen rijdt weg. Hij brengt het zand naar de weg. Daar komt een nieuw pad.' },
  { t: 'Een gat in de weg', z: 'Er zit een gat in de weg. Een fiets kan er niet langs. Raff zet een hek om het gat. Hij zet er een pion bij. Nu ziet iedereen het gat. De minigraver vult het gat met zand.' },
  { t: 'Regen', z: 'Het regent op de bouwplaats. De grond is nat en zacht. De shovel zakt weg in de modder. Bram zegt: we gaan even in de keet. Daar is het droog en warm. Ze drinken thee. Na de regen gaan ze weer aan het werk.' },
  { t: 'De lange dieplader', z: 'De dieplader is lang. Hij heeft heel veel wielen. Op de dieplader staat een graver. De dieplader rijdt langzaam. Hij moet een bocht maken. Dat is lastig. Raff wijst de weg. Het lukt.' },
  { t: 'Een huis erbij', z: 'In het dorp komt een huis. Eerst komt de vloer. Dan komen de muren. De kraan tilt het dak op. Het dak is rood. Er komt een deur in en een raam. Wie gaat er in het huis wonen?' },
  { t: 'Sneeuw', z: 'Er ligt sneeuw op de weg. Alles is wit. De sneeuwschuiver rijdt voorop. Hij duwt de sneeuw aan de kant. Raff maakt een sneeuwman bij de keet. De sneeuwman krijgt een helm op zijn hoofd.' },
  { t: 'Warm in de keet', z: 'In de keet staat een kleine boom. Er hangt een slinger aan de muur. Bram zet een lamp in het raam. Raff krijgt warme chocomel. Buiten is het koud en donker. Binnen is het fijn.' },
  { t: 'De keurmeester', z: 'Vandaag komt de keurmeester. Hij kijkt of alles goed is. Staan de hekken recht? Is de weg mooi glad? Doet de lamp het? Hij zet een vink op zijn lijst. Alles is goed. Raff krijgt een stempel.' },
  { t: 'Raff is de baas', z: 'Bram is ziek. Wie is nu de baas? Raff! Hij pakt de werkbon. Hij leest wat er moet. Eerst de weg, dan de lamp, dan het hek. Aan het eind van de dag is alles klaar. Bram is trots op Raff.' },
];
VERHALEN.push(...VERHALEN2);
const krant = { gelezen: 0, open: null };
function krantNieuws() {
  const road = roadPieces, wn = wijkNu(), huis = Math.floor(Math.min(road, WEG_MAX) / 4) - Math.max(0, Math.floor(Math.min(road, WEG_MAX) / WIJK_LEN) - 1), lamp = bonusCount, veh = zwaar.earned;
  if (!road) return { kop: 'Raff is de nieuwe uitvoerder', z: 'Raff is de nieuwe uitvoerder. Hij heeft een helm en een werkbon. Het dorp is nog leeg. Er ligt nog geen weg. Raff gaat aan de slag.' };
  const zin = [`Het dorp van Raff groeit.`];
  zin.push(road === 1 ? 'Er ligt nu 1 stuk weg.' : `Er liggen nu ${Math.min(road, WEG_MAX)} stukken weg.`);
  if (huis) zin.push(huis === 1 ? 'Er staat al 1 huis.' : `Er staan al ${huis} huizen.`);
  else zin.push(`Nog ${4 - road} klus${4 - road === 1 ? '' : 'sen'}, dan komt er een huis.`);
  if (wn) zin.push(`Raff bouwt nu aan ${wijkNamen[wn]}.`);
  const klaar = Math.min(WIJK_N, Math.floor(road / WIJK_LEN)); if (klaar > 1) zin.push(`Er staat ook ${wijkBouw[klaar - 1]}.`);
  if (lamp) zin.push(lamp === 1 ? 'Langs de weg staat een lamp.' : `Langs de weg staan ${lamp} lampen.`);
  if (veh) zin.push(veh === 1 ? 'In de remise staat een nieuw voertuig.' : `In de remise staan ${veh} voertuigen.`);
  if (keur.count) zin.push(keur.count === 1 ? 'De keurmeester was er al een keer.' : `De keurmeester was er al ${keur.count} keer.`);
  const kop = huis ? `Raff bouwt een dorp` : `Raff legt een weg aan`;
  return { kop, z: zin.join(' ') };
}
const woorden = (t) => t.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
const helm = (on) => `<svg viewBox="0 0 40 32" class="kr-helm ${on ? 'on' : ''}"><path d="M4 24a16 16 0 0 1 32 0z"/><rect x="2" y="23" width="36" height="5" rx="2"/></svg>`;
const helmen = (ks) => Math.max(1, Math.round(6 * ks.reduce((a, k) => a + stats[k].niveau / maxNiv(k), 0) / ks.length));   // zes helmen, zonder niveauletters
function renderKrantSide() {
  const klus = roadPieces, w = roadPieces < WEG_MAX ? wijkVan(roadPieces) : WIJK_N - 1, van = w * WIJK_LEN;
  $('krKaart').innerHTML = `<div class="kr-kaart-kop">Klussenkaart: ${klus} ${klus === 1 ? 'klus' : 'klussen'} geklaard${w ? `<small>Nu: ${wijkNamen[w]}</small>` : ''}</div><div class="kr-vakjes">${Array.from({ length: WIJK_LEN }, (_, j) => van + j).map(i => `<span class="kr-vak ${i < klus ? 'vol' : ''}">${i < klus ? '✓' : i + 1}</span>`).join('')}</div>`;
  const recs = Object.entries(records).filter(([k]) => String(k)[0] !== 'z').map(([, v]) => v);
  const rows = [
    ['Shovel', 'sommen maken', helmen(SHOVEL)],
    ['Tekentafel', 'klok, geld en meten', helmen(TAFEL)],
    ['Minigraver', 'woorden schrijven', helmen(['spellen'])],
    ['Kraan', 'woorden lezen' + (recs.length ? `, record ${Math.min(...recs)} s` : ''), helmen(['lezen'])],
    ['Plein', 'lezen en begrijpen', helmen(['bordjes'])],
    ['Bouwkeet', 'woorden begrijpen', helmen(['woorden'])],
  ];
  if (settings.bonus === 'on' || bonusCount) rows.push(['Dieplader', `sprongen en verhaaltjes, ${bonusCount} ${bonusCount === 1 ? 'lamp' : 'lampen'}`, helmen(DTYPES)]);
  let html = rows.map(([m, w, lv]) => `<div class="kr-rij"><div><b>${m}</b><small>${w}</small></div><div class="kr-helmen">${[1, 2, 3, 4, 5, 6].map(i => helm(i <= lv)).join('')}</div></div>`).join('');
  if (settings.zwaar === 'on' || zwaar.earned) html += `<div class="kr-rij"><div><b>Zware Klus</b><small>voertuigen in de remise</small></div><div class="kr-getal">${zwaar.earned} van 5</div></div>`;
  html += `<div class="kr-rij"><div><b>Keurmeester</b><small>${keur.last ? `laatste keuring ${keur.last.ok} van ${keur.last.n} goed` : 'nog geen keuring'}</small></div><div class="kr-getal">${keur.count}x</div></div>`;
  html += `<div class="kr-rij"><div><b>Bouwkrant</b><small>voorgelezen</small></div><div class="kr-getal">${krant.gelezen}x</div></div>`;
  $('krMach').innerHTML = html;
}
let krTimer = null;
function openKrant() {
  stopSpeech();
  const nr = krant.gelezen + 1, v = VERHALEN[krant.gelezen % VERHALEN.length], n = krantNieuws();
  krant.open = { nr, t0: 0, done: false };
  $('krNr').textContent = `Nummer ${nr}`;
  $('krKop').textContent = n.kop; $('krNieuws').innerHTML = woorden(n.z);
  $('krTitel').textContent = v.t; $('krVerhaal').innerHTML = woorden(v.z);
  $('krant').querySelectorAll('.kr-lees .w').forEach(w => w.onclick = () => { w.classList.toggle('lastig'); sfx.tap(); });
  $('krStart').textContent = 'Start voorlezen'; $('krStart').classList.remove('hidden'); $('krTijd').textContent = ''; $('krUit').classList.add('hidden');
  renderKrantSide();
  $('krant').classList.remove('hidden'); $('krant').querySelector('.krant').scrollTop = 0;
  speak(PHRASES.kr0);
}
$('krStart').onclick = () => {
  const k = krant.open; if (!k || k.done) return; sfx.tap();
  if (!k.t0) {
    stopSpeech(); k.t0 = performance.now(); $('krStart').textContent = 'Klaar met voorlezen';
    clearInterval(krTimer); krTimer = setInterval(() => { $('krTijd').textContent = `${Math.floor((performance.now() - k.t0) / 1000)} tellen`; }, 250);
    return;
  }
  clearInterval(krTimer); k.done = true;
  const sec = Math.round((performance.now() - k.t0) / 1000);
  const last = [...$('krant').querySelectorAll('.kr-lees .w.lastig')].map(w => w.textContent.replace(/[.,?!:]/g, ''));
  const n = $('krant').querySelectorAll('.kr-lees .w').length;
  krant.gelezen++; save(); showCodeOnDone();
  $('krStart').classList.add('hidden'); $('krTijd').textContent = '';
  $('krUit').innerHTML = `<span class="kr-stempel">Goed voorgelezen</span> ${n} woorden in ${sec} tellen. ${last.length ? `Nog lastig: ${[...new Set(last)].join(', ')}.` : 'Geen lastige woorden.'} De volgende krant heeft een nieuw verhaal.`;
  $('krUit').classList.remove('hidden');
  renderKrantSide(); sfx.fanfare(); confetti('krConfetti');
};
$('krClose').onclick = () => { sfx.tap(); clearInterval(krTimer); stopSpeech(); $('krant').classList.add('hidden'); };
$('krantBtn').onclick = () => { sfx.tap(); openKrant(); };
$('doneKrant').onclick = () => { sfx.tap(); openKrant(); };
window.__krant = { krant, openKrant, krantNieuws, VERHALEN };

/* ---------------- Start ---------------- */
let mode = 'title';
goCam('title');
updateBeacon();
$('startBtn').onclick = () => {
  unlockAudio(); loadClips(); loadSfx().then(() => sfx.good());
  mode = 'play';
  $('title').classList.add('hidden'); $('hud').classList.remove('hidden'); $('panel').classList.remove('hidden');
  resize();
  newWerkbon();
  $('taskText').innerHTML = PHRASES.p0;
  speak(PHRASES.p0);
  waitSpeech(2.5).then(() => wait(.3)).then(() => nextTask());
};

/* ---------------- Loop ---------------- */
const clock = new THREE.Clock();
let fpsAcc = 0, fpsN = 0, fps = 0;
const debug = new URLSearchParams(location.search).has('debug');
if (debug) $('debug').classList.remove('hidden');
if (debug) window.__hits = () => {
  // nauwkeurig: punten in elk shoveldeel, getoetst in de lokale ruimte van elke wand
  const hits = []; const v = new THREE.Vector3(), inv = new THREE.Matrix4();
  loader.group.updateMatrixWorld(true);
  const parts = []; loader.bucket.traverse(o => { if (o.isMesh && o !== loader.load) parts.push(o); }); loader.arm.children.forEach(o => o.isMesh && parts.push(o));
  for (const tr of [truckA, truckB]) {
    tr.group.updateMatrixWorld(true);
    for (const w of tr.bed.children.filter(m => m.isMesh && m.geometry.parameters && m.geometry.parameters.height >= .7)) {
      inv.copy(w.matrixWorld).invert(); const W = w.geometry.parameters;
      for (const pm of parts) { const P = pm.geometry.parameters; if (!P || P.width === undefined) continue; let n = 0;
        for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) for (let k = 0; k <= 4; k++) {
          v.set((i/4-.5)*P.width, (j/4-.5)*P.height, (k/4-.5)*P.depth).applyMatrix4(pm.matrixWorld).applyMatrix4(inv);
          if (Math.abs(v.x) < W.width/2 && Math.abs(v.y) < W.height/2 && Math.abs(v.z) < W.depth/2) n++; }
        if (n) hits.push({part:(pm.parent===loader.arm?'arm':'bak'), n, dx:+(loader.group.position.x-tr.group.position.x).toFixed(2), dz:+(loader.group.position.z-tr.group.position.z).toFixed(2), arm:+loader.arm.rotation.z.toFixed(2), bak:+loader.bucket.rotation.z.toFixed(2), wall:[W.width,W.depth,w.position.x,w.position.z]});
      }
    }
  }
  return hits;
};
function step(dt) {
  const t = clock.elapsedTime;
  updateTweens(dt);
  if (wheelSpin > 0) { wheelSpin -= dt; loader.wheels.forEach(w => w.rotation.z -= dt * 6); }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.life -= dt;
    p.v.y -= 4 * dt; p.m.position.addScaledVector(p.v, dt); if (p.m.position.y < .05) { p.m.position.y = .05; p.v.multiplyScalar(.5); }
    p.m.material.opacity = Math.max(0, p.life);
    if (p.life <= 0) { scene.remove(p.m); p.m.geometry.dispose(); particles.splice(i, 1); }
  }
  truckA.light.rotation.y += dt * 4; truckB.light.rotation.y += dt * 4;
  dieplader.light.rotation.y += dt * 4;
  keetBeacon.rotation.y += dt * 5;
  vehicles.forEach((v, i) => { if (!v.group.visible) return; if (v.spin) v.spin.rotation.y += dt * 5; if (v.mixer) v.mixer.rotation.z += dt * 1.2; if (v.upper) v.upper.rotation.y = Math.sin(t * .35) * .5; });
  { const dx = dieplader.group.position.x - dieplader.lastX; dieplader.lastX = dieplader.group.position.x; if (dx) dieplader.wheels.forEach(w => w.rotation.z -= dx / .4); }
  applyGraver(); applyKraan();
  if (kr && kr.running && $('uitleg').classList.contains('hidden')) { const before = Math.floor(kr.time); kr.time += dt; if (Math.floor(kr.time) !== before) { const el = $('kTime'); if (el) el.textContent = `Tijd ${Math.floor(kr.time)} s`; } }
  updateCamera(dt, t);
  placeSpots();
}
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), .1);
  step(dt);
  renderer.render(scene, camera);
  if (debug) { fpsAcc += dt; fpsN++; if (fpsAcc > .5) { fps = Math.round(fpsN / fpsAcc); fpsAcc = 0; fpsN = 0; $('debug').textContent = `${fps} fps · ${renderer.info.render.calls} calls`; } }
}
resize(); loop();

/* ---------------- Testhaken ---------------- */
window.advanceTime = (ms) => { const n = Math.ceil(ms / 16); for (let i = 0; i < n; i++) step(.016); renderer.render(scene, camera); };
window.render_game_to_text = () => JSON.stringify({
  mode, busy, taskIndex, werkbonLen: werkbon.length, roadPieces,
  werkbon, curMachine,
  bord: bord && task && task.type === 'bordjes' ? { zinnen: task.zinnen.map(z => z.s), need: task.need, placed: bord.placed.map(x => x.pl + ':' + x.it), sel: bord.sel } : null,
  task: task && { type: task.type, lv: task.lv, answer: task.answer, choices: task.choices, mode: task.mode, word: task.word && task.word.w, klanken: task.word && task.word.k },
  spel: spel && task && task.type === 'spellen' ? { placed: spel.placed.map(p => p === null ? null : spel.tiles[p].txt), locked: spel.locked, tiles: spel.tiles.map(t => t.txt + (t.used ? '*' : '')) } : null,
  kraan: kr && { i: kr.i, time: +kr.time.toFixed(1), running: kr.running, errs: kr.errs }, building: buildingBlocks.length, records,
  scoopCount, pilesA: truckA.piles.children.length, pilesB: truckB.piles.children.length,
  uitlegOpen: !$('uitleg').classList.contains('hidden'), werkbonBonus, bonusCount,
  dl: { x: +dieplader.group.position.x.toFixed(2), cargo: dieplader.cargo.children.map(m => m.userData.kind || 'post'), posts: posts.map(p => p.group.visible), values: task && task.values, a: task && task.a, b: task && task.b, kind: task && task.kind },
  stats: Object.fromEntries(Object.entries(stats).map(([k, s]) => [k, { g: s.goed, f: s.fout, u: s.uitleg, n: s.niveau, e: s.errs }])),
});
loadSaved();
// testhaakjes
window.__t = { settings, stats, newWerkbon, addRoadPiece, setDorp: (r, l) => rebuildDorp(r, l), goCam, get werkbon() { return werkbon; }, get task() { return task; }, CAMS, naarWijk, makeTask, bouwTask, net, zwakste, reeksNodig, startTask, omhoog, telMee, kiesStap, renderNiveau, openOuder, tekstNr, records, keur, pakStats, leesStats, vandaag, get roadPieces() { return roadPieces; }, get spel() { return spel; }, get speechEnd() { return speechEnd; } };
