/* =========================================================
   Raffs Bouwplaats — taalstof E3, M4 en E4 (stap 4, 5 en 6)
   ========================================================= */

/* ---------------- Spellen (minigraver) ----------------
   woord-in-blokken | extra blokken | regel | zin
   De regels volgen de spellingcategorieën van groep 3 en 4. */
const SPEL = {
  4: `b.a.l.k|u,p|tussen|De balk ligt op de muur.
m.e.l.k|u,g|tussen|Raff drinkt een glas melk.
b.e.r.g|u,ch|tussen|Er ligt een hoge berg zand.
s.t.o.r.m|u,n|tussen|Door de storm waait het hek om.
w.o.r.s.t|u,d|rij|De hond eet een stuk worst.
h.e.r.f.s.t|v,u|rij|In de herfst vallen de blaadjes.
s.t.r.aa.l|a,d|rij|Er komt een straal water uit de slang.
s.p.r.o.ng|nk,b|rij|De kat maakt een grote sprong.
s.t.r.oo.p|o,b|rij|Ik doe stroop op mijn pannenkoek.
sch.aa.t.s|z,g|sch|Ik glij op één schaats over het ijs.
sch.ui.f|v,s|sch|Doe de schuif op de deur.
schr.i.f.t|sch,v|sch|Schrijf het woord in je schrift.
t.o.ng|nk,m|ngnk|De hond hijgt met zijn tong uit zijn bek.
v.o.nk|ng,f|ngnk|Er springt een vonk uit het vuur.
d.r.a.nk|ng,g|ngnk|In het glas zit koude drank.
s.t.a.ng|nk,e|ngnk|Een ijzeren stang is heel zwaar.
v.ee.g|f,ch|fvsz|Ik veeg de stoep schoon.
z.aa.g|s,ch|fvsz|Met een zaag maak je de plank korter.
z.ee.f|v,s|fvsz|Doe het zand door een zeef.
v.l.oe.r|f,o|fvsz|De vloer van de keet is nat.
b.oo.m.p.je|ju,d|je|Oma plant een klein boompje.
b.oo.t.je|ju,d|je|Het bootje vaart op de vijver.
h.ui.s.je|ju,z|je|De slak heeft een huisje.
t.ui.n.t.je|ju,d|je|Achter het huis ligt een tuintje.`,
  5: `t.r.ei.n|ij,m|eiij|De trein stopt op het station.
k.l.ei.n|ij,g|eiij|Een mier is heel klein.
d.w.ei.l|ij,b|eiij|Ik maak de vloer schoon met een dweil.
p.r.ij.s|ei,z|eiij|Hij wint de eerste prijs.
s.l.ij.m|ei,n|eiij|De slak laat een spoor van slijm achter.
h.o.n.d|t,b|d|De hond blaft tegen de graver.
s.t.r.a.n.d|t,m|d|Op het strand ligt heel veel zand.
b.r.oo.d|t,o|d|Bram eet een boterham van bruin brood.
b.o.r.d|t,p|d|Op het bord staat een pijl.
w.i.n.d|t,m|d|De wind blaast mijn pet weg.
z.aai.t|aa,j|aai|De boer zaait het gras.
s.t.r.ooi|oo,j|aai|Het paard slaapt op een laag strooi.
b.l.oei|oe,j|aai|De boom staat in bloei.
s.p.oor|o,eur|eer|De trein rijdt over het spoor.
s.p.eer|oor,ee|eer|De jager gooit zijn speer.
sch.eur|eer,uu|eer|Er zit een scheur in mijn broek.
z.a.n.d.b.a.k|t,p|samen|De kleuters spelen in de zandbak.
v.oe.t.b.a.l|d,p|samen|Hij schopt de voetbal in het doel.
d.eu.r.b.e.l|t,p|samen|Druk maar op de deurbel.
ge.b.ou.w|gu,au|voor|In dat hoge gebouw werken veel mensen.
be.z.oe.k|bu,s|voor|Morgen krijgen we bezoek van oma.
ver.h.aa.l|vur,f|voor|Papa leest een spannend verhaal voor.
w.o.r.t.el|ul,d|achter|De wortel van de boom zit onder de grond.
w.i.n.t.er|ur,d|achter|In de winter is het koud.
l.a.m.p.en|un,b|achter|In het dorp branden de lampen.
k.a.s.t.en|un,d|achter|In de keet staan twee kasten.`,
  6: `b.o.m.e.n|oo,mm|open|Langs de weg staan hoge bomen.
m.u.r.e.n|uu,rr|open|De muren van het huis zijn wit.
s.p.e.l.e.n|ee,ll|open|De kinderen spelen buiten.
sch.a.p.e.n|aa,pp|open|In de wei staan tien schapen.
z.a.g.e.n|aa,gg|open|Wij zagen de plank in twee stukken.
h.a.m.er|aa,mm|open|Sla met de hamer op de spijker.
b.r.u.gg.e.n|g,uu|dicht|Over de rivier liggen twee bruggen.
h.e.kk.e.n|k,ee|dicht|Om het gat staan hekken.
e.mm.er|m,ee|dicht|De emmer zit vol water.
l.a.dd.er|d,aa|dicht|De ladder staat tegen de muur.
t.a.kk.e.n|k,aa|dicht|De takken vallen uit de boom.
b.a.kk.er|k,aa|dicht|De bakker bakt vers brood.
g.ou.d|au,t|auou|De ring is van goud.
h.ou.t|au,d|auou|De kist is gemaakt van hout.
t.ou.w|au,uw|auou|Trek hard aan het touw.
s.au.s|ou,z|auou|Er zit te veel saus op mijn patat.
p.au.w|ou,b|auou|De pauw zet zijn veren op.
k.r.a.ch.t|g,d|cht|De shovel heeft heel veel kracht.
l.u.ch.t|g,d|cht|Er hangt een ballon in de lucht.
b.o.ch.t|g,d|cht|De vrachtwagen rijdt door de bocht.
schr.eeuw|eew,ieuw|eeuw|Ik hoor een harde schreeuw.
n.ieuw.s|iew,eeuw|eeuw|Opa leest het nieuws in de krant.
sch.a.d.uw|uuw,ieuw|eeuw|In de schaduw is het koel.
s.l.a|aa,o|aou|Op mijn brood zit kaas en sla.
au.t.o|ou,oo|aou|De auto staat voor de deur.
f.o.t.o|oo,v|aou|Op de foto staat onze hele klas.
p.a.r.a.p.l.u|uu,aa|aou|Pak je paraplu, want het regent.`,
};
export const SPELW = {};
for (const lv in SPEL) SPELW[lv] = SPEL[lv].split('\n').map(r => { const [k, d, cat, zin] = r.split('|'); return { w: k.replace(/\./g, ''), k: k.split('.'), d: d.split(','), cat, zin }; });
/* regel per categorie: titel, tekst (wordt ook uitgesproken) */
export const REGELS = {
  tussen: ['Een klank die je niet schrijft', 'Soms hoor je een klank die je niet schrijft. Bij melk lijkt het of je melluk zegt. Zeg het woord snel, dan is die klank weg.'],
  rij: ['Veel medeklinkers op een rij', 'In dit woord staan veel medeklinkers naast elkaar. Zeg het woord heel langzaam. Voor elke klank leg je een blok.'],
  sch: ['Woorden met sch en schr', 'Hoor je vooraan de klank van schip? Dan pak je het blok met sch. Hoor je de klank van schroef? Dan pak je het blok met schr.'],
  ngnk: ['De bank en de ring', 'Luister goed naar het einde. Klinkt het net als bij ring? Of hoor je nog een k, zoals bij bank?'],
  fvsz: ['f of v, s of z', 'Zeg de eerste klank heel lang. De v van vis en de z van zon brommen in je keel. De f van fiets en de s van sok brommen niet.'],
  je: ['Een klein ding', 'Bij een klein ding hoor je aan het eind: juh. Dat schrijf je met de j en de e.'],
  eiij: ['ei of ij', 'Ei en ij klinken precies hetzelfde. Je kunt het verschil niet horen. Kijk goed naar het woord en onthoud hoe het eruitziet.'],
  d: ['Je hoort een t, je schrijft een d', 'Je hoort een t aan het eind. Maak het woord langer. Eén hond, twee honden. Nu hoor je een d. Dan schrijf je ook een d.'],
  aai: ['aai, ooi en oei', 'Je hoort aan het eind een j, maar je schrijft een i. Pak het hele blok: aai, ooi of oei.'],
  eer: ['eer, oor en eur', 'Door de r klinkt de klank ervoor anders. Pak het hele blok: eer, oor of eur.'],
  samen: ['Twee woorden aan elkaar', 'Dit zijn twee woorden aan elkaar. Schrijf eerst het ene woord. Schrijf dan het andere woord.'],
  voor: ['Een stukje vooraan', 'Vooraan hoor je guh, buh of vur. Dat schrijf je als ge, be of ver.'],
  achter: ['Een stukje achteraan', 'Achteraan hoor je ul, ur of un. Dat schrijf je met een e: el, er of en.'],
  open: ['Lange klank, één letter', 'Klap het woord in stukjes. Bo, men. Hoor je aan het eind van een stukje een lange klank? Dan schrijf je maar één letter.'],
  dicht: ['Korte klank, twee dezelfde', 'Klap het woord in stukjes. Brug, gen. Hoor je een korte klank? Dan schrijf je daarna twee dezelfde letters.'],
  auou: ['au of ou', 'Au en ou klinken precies hetzelfde. Kijk goed naar het woord en onthoud hoe het eruitziet.'],
  cht: ['Korte klank met cht', 'Hoor je na een korte klank: gt? Dan schrijf je bijna altijd ch en een t.'],
  eeuw: ['De u voor de w', 'Hoor je de klank van leeuw, nieuw of duw? Vergeet dan de u niet. Die staat altijd voor de w.'],
  aou: ['Lange klank aan het eind', 'Hoor je aan het eind van een stukje een lange a, o of u? Dan schrijf je maar één letter.'],
};

/* ---------------- Lezen (kraan): goed woord, dan twee woorden die erop lijken ---------------- */
const LEES = {
  4: 'boomhut:boomhoed:boomhak zandzak:zandbak:zandzee tuinhek:tuinhok:tuinhak buurman:buurmeid:muurman voetpad:voetbad:voetpak regenjas:regenpak:regentas bouwplaats:bouwplaat:bouwplas fietspad:fietspomp:fietsbad strandbal:standbeeld:strandtas vrachtschip:vrachtschop:vruchtschip sneeuwpop:sneeuwpret:sneeuwtop kruiwagen:kruidwagen:kruimachine lantaarn:lampenkap:lantaarns trekker:trekken:stekker springtouw:sprintjes:springtoren schoenveter:schoenleper:schouderveter werkbank:werktang:wekbank spijkerbroek:spijkerboek:spekkoek',
  5: 'gebouwd:gebogen:gebruikt verkeersbord:verkeerslicht:verjaardag wielklem:wielrem:wielkern bezoeker:bezemer:bezoekje verhuizen:verhuisd:verhalen vrachtwagen:vrachtwagens:krachtwagen betonmolen:betonnen:betonmuren gereedschap:geredschip:gereedstaan steigers:stijgers:stegen modderpoel:modderpoot:moddervoet hijskabel:hijskabels:hijgkabel afgesloten:afgeschoten:opgesloten belangrijk:belachelijk:belangeloos metselaar:metselen:wetselaar tegelvloer:tegelvloed:vogelvloer afvalbak:afvalzak:opvalbak ziekenauto:ziekenhuis:zakkenauto brandweerman:brandweerwagen:brandweerpak',
  6: 'machinist:machines:magazijn heftruckchauffeur:heftruckcursus:vrachtchauffeur technisch:tekening:technicus veiligheidshelm:veiligheidsbril:veiligheidsspeld gemeentehuis:gemeenteplein:gemeenschap graafmachine:grasmachine:graafmolen elektricien:elektriciteit:elektrisch rioolbuizen:rioolbuis:roestbuizen fundering:fundament:vondeling omleidingsbord:onleesbaar:omleidingsweg architect:archief:artiest ventilator:ventilatie:verlengsnoer materialen:materiaal:maritiem hoogspanning:hoogspringen:hoogzomer asfaltmachine:asfaltmolens:afvalmachine nieuwsgierig:nieuwsgaring:nauwelijks waarschuwing:waarschijnlijk:waarschuwen tentoonstelling:tentoonstellen:teleurstelling',
};
export const LEESW = {};
for (const lv in LEES) LEESW[lv] = LEES[lv].split(' ').map(s => { const [w, ...d] = s.split(':'); return { w, k: [w], d }; });
/* stukjes voor de uitleg bij lange woorden */
export const STUKJES = Object.fromEntries('boom-hut zand-zak tuin-hek buur-man voet-pad re-gen-jas bouw-plaats fiets-pad strand-bal vracht-schip sneeuw-pop krui-wa-gen lan-taarn trek-ker spring-touw schoen-ve-ter werk-bank spij-ker-broek ge-bouwd ver-keers-bord wiel-klem be-zoe-ker ver-hui-zen vracht-wa-gen be-ton-mo-len ge-reed-schap stei-gers mod-der-poel hijs-ka-bel af-ge-slo-ten be-lang-rijk met-se-laar te-gel-vloer af-val-bak zie-ken-au-to brand-weer-man ma-chi-nist hef-truck-chauf-feur tech-nisch vei-lig-heids-helm ge-meen-te-huis graaf-ma-chi-ne e-lek-tri-cien ri-ool-bui-zen fun-de-ring om-lei-dings-bord ar-chi-tect ven-ti-la-tor ma-te-ri-a-len hoog-span-ning as-falt-ma-chi-ne nieuws-gie-rig waar-schu-wing ten-toon-stel-ling'.split(' ').map(s => [s.replace(/-/g, ''), s.split('-')]));

/* ---------------- Woordenschat: zin en betekenis (het eerste antwoord is goed) ---------------- */
export const WBET = {
  4: [
    ['glibberig', 'Pas op, de plank is glibberig.', ['zo glad dat je uitglijdt', 'heel erg zwaar', 'mooi geverfd']],
    ['voorzichtig', 'Raff zet het raam voorzichtig neer.', ['rustig en goed opletten', 'heel hard en snel', 'met veel lawaai']],
    ['slopen', 'De kraan gaat het oude huis slopen.', ['afbreken tot het weg is', 'mooi versieren', 'groter maken']],
    ['verdwaald', 'De hond is verdwaald in het bos.', ['hij weet de weg niet meer', 'hij heeft veel gegeten', 'hij is heel erg blij']],
    ['stevig', 'Het hek staat stevig in de grond.', ['het valt niet snel om', 'het is bijna stuk', 'het is met verf besmeurd']],
    ['kantelen', 'De bak van de wagen gaat kantelen.', ['schuin gaan en omvallen of leeglopen', 'heel stil blijven staan', 'een andere kleur krijgen']],
    ['ondiep', 'Het water in de vijver is ondiep.', ['de bodem is dichtbij', 'er zitten veel vissen in', 'het is heel erg koud']],
    ['uitrusten', 'Na het werk gaat Bram uitrusten.', ['even niets doen omdat je moe bent', 'nog harder gaan werken', 'nieuwe kleren kopen']],
    ['bochtig', 'De weg door het bos is bochtig.', ['hij gaat steeds naar links en rechts', 'hij is helemaal recht', 'hij is met sneeuw bedekt']],
    ['besluiten', 'Ze besluiten om eerst de weg te maken.', ['ze kiezen wat ze gaan doen', 'ze vergeten het', 'ze doen de deur dicht']],
    ['modder', 'De laarzen zitten vol modder.', ['natte, zachte grond', 'droge blaadjes', 'witte verf']],
    ['schuilen', 'Als het onweert, gaan we schuilen.', ['een veilige, droge plek zoeken', 'hard naar buiten rennen', 'naar de lucht zwaaien']],
  ],
  5: [
    ['geduld', 'Je moet geduld hebben tot het beton hard is.', ['rustig kunnen wachten', 'heel erg boos worden', 'iets snel afmaken']],
    ['bouwvallig', 'Het oude schuurtje is bouwvallig.', ['het kan zo in elkaar zakken', 'het is net nieuw', 'het is heel hoog']],
    ['ongeveer', 'Het duurt ongeveer een uur.', ['bijna precies, iets meer of minder', 'nooit', 'helemaal niet lang']],
    ['doorweekt', 'Na de bui was zijn jas doorweekt.', ['helemaal nat', 'een beetje vies', 'veel te klein']],
    ['omweg', 'De weg is dicht. We maken een omweg.', ['een langere weg langs een andere kant', 'een nieuw gat in de grond', 'een pauze langs de kant']],
    ['verzamelen', 'We verzamelen al het afval in één bak.', ['bij elkaar brengen', 'overal neergooien', 'verkopen aan iemand']],
    ['gammel', 'De oude stoel is gammel.', ['hij wiebelt en gaat bijna stuk', 'hij zit heel zacht', 'hij is erg duur']],
    ['hijsen', 'De kraan gaat de balk naar boven hijsen.', ['met een touw of kabel omhoog trekken', 'in stukken zagen', 'over de grond rollen']],
    ['afval', 'Het afval gaat in de container.', ['spullen die je weggooit', 'eten dat je bewaart', 'speelgoed dat nieuw is']],
    ['ervaren', 'Bram is een ervaren machinist.', ['hij doet dit werk al heel lang', 'hij is vandaag begonnen', 'hij heeft nooit zin']],
    ['smal', 'Het pad is te smal voor de vrachtwagen.', ['de zijkanten zijn dicht bij elkaar', 'het gaat steil omhoog', 'er liggen stenen op']],
    ['uitstellen', 'Het regent. We moeten het feest uitstellen.', ['op een latere dag doen', 'extra lang laten duren', 'binnen versieren']],
  ],
  6: [
    ['bereikbaar', 'Door de sneeuw is het dorp niet bereikbaar.', ['je kunt er niet komen', 'je kunt het niet mooi vinden', 'er wonen geen mensen']],
    ['fundering', 'Onder het huis zit een sterke fundering.', ['een laag in de grond waar het huis op steunt', 'een kelder om in te spelen', 'een dak tegen de regen']],
    ['noodzakelijk', 'Een helm is hier noodzakelijk.', ['je kunt echt niet zonder', 'het mag, maar het hoeft niet', 'het is verboden']],
    ['voorraad', 'Er ligt een grote voorraad stenen klaar.', ['spullen die je bewaart om later te gebruiken', 'spullen die kapot zijn', 'een kaart met namen erop']],
    ['nauwkeurig', 'De metselaar werkt heel nauwkeurig.', ['precies en zonder fouten', 'snel en slordig', 'alleen als het licht is']],
    ['vertraging', 'De trein heeft een half uur vertraging.', ['hij komt later dan gepland', 'hij rijdt extra snel', 'hij is helemaal vol']],
    ['doorzichtig', 'Het zeil is doorzichtig.', ['je kunt erdoorheen kijken', 'er zit een gat in', 'het is waterdicht']],
    ['herstellen', 'De monteur gaat de motor herstellen.', ['weer goed maken', 'weggooien', 'schoon poetsen']],
    ['oever', 'De graver staat op de oever van de rivier.', ['de rand van het land langs het water', 'het diepste stuk van het water', 'de brug over het water']],
    ['aarzelen', 'Ze staat hoog op de duikplank en aarzelt.', ['ze twijfelt of ze het zal doen', 'ze springt meteen', 'ze moet heel hard lachen']],
    ['tijdelijk', 'Dit is een tijdelijke brug.', ['hij blijft er maar even', 'hij blijft er voor altijd', 'hij is alleen voor treinen']],
    ['overtollig', 'Het overtollige zand gaat terug naar de zandput.', ['het zand dat je te veel hebt', 'het zand dat nat is', 'het zand dat je zoekt']],
  ],
};

/* ---------------- Teksten met vragen (plein) ----------------
   z: zinnen. q: [vraag, [antwoorden, het eerste is goed], nummer van de zin met het bewijs] */
export const TEKSTEN = {
  4: [
    { t: 'De nieuwe helm', z: ['Raff heeft een nieuwe helm.', 'De helm is geel.', 'Hij zet hem op zijn hoofd.', 'De helm is te groot en zakt voor zijn ogen.', 'Bram draait aan een knop.', 'Nu zit de helm goed vast.'],
      q: [['Waarom ziet Raff eerst niets?', ['De helm zakt voor zijn ogen.', 'Het is donker buiten.', 'Hij doet zijn ogen dicht.'], 3], ['Hoe gaat de helm goed zitten?', ['Bram draait aan een knop.', 'Raff krijgt een andere helm.', 'Bram doet er een touw om.'], 4]] },
    { t: 'Een hut in de tuin', z: ['Raff bouwt een hut in de tuin.', 'Hij pakt eerst vier lange takken.', 'Die zet hij schuin tegen de boom.', 'Dan legt hij een oud laken over de takken.', 'Het laken waait weg.', 'Raff legt stenen op de rand.', 'Nu blijft het laken liggen.'],
      q: [['Wat pakt Raff het eerst?', ['vier takken', 'een laken', 'een paar stenen'], 1], ['Waarom legt hij stenen op het laken?', ['Dan waait het niet weg.', 'Dan is het mooier.', 'Dan wordt het warm in de hut.'], 6]] },
    { t: 'De slak', z: ['Op het pad zit een slak.', 'De shovel komt eraan.', 'Raff steekt zijn hand op.', 'De shovel stopt.', 'Raff pakt de slak en zet hem in het gras.', 'Nu kan de shovel weer rijden.'],
      q: [['Waarom steekt Raff zijn hand op?', ['De shovel moet stoppen.', 'Hij wil iets vragen.', 'Hij zwaait naar Bram.'], 3], ['Waar zit de slak aan het eind?', ['in het gras', 'op het pad', 'in de shovel'], 4]] },
    { t: 'Brood in de keet', z: ['Het is twaalf uur.', 'Alle bouwers gaan naar de keet.', 'Bram maakt zijn trommel open.', 'De trommel is leeg.', 'Zijn brood ligt nog thuis op de tafel.', 'Raff geeft hem de helft van zijn brood.', 'Bram is blij.'],
      q: [['Wat is Bram vergeten?', ['zijn brood', 'zijn helm', 'zijn trommel'], 4], ['Wat doet Raff?', ['Hij deelt zijn brood met Bram.', 'Hij haalt brood in de winkel.', 'Hij eet alles zelf op.'], 5]] },
    { t: 'Verf op de muur', z: ['Raff verft een muur van de schuur.', 'Hij begint bovenaan.', 'De verf is blauw.', 'Dan komt de kat langs.', 'De kat loopt met zijn staart langs de muur.', 'Nu heeft de kat een blauwe staart.'],
      q: [['Hoe komt de staart blauw?', ['De kat liep langs de natte verf.', 'Raff verfde de kat.', 'De kat viel in een pot.'], 4], ['Waar begint Raff met verven?', ['bovenaan', 'onderaan', 'bij de deur'], 1]] },
    { t: 'Op de step', z: ['Lien gaat op de step naar oma.', 'Bij de brug is de weg dicht.', 'Er staat een hek en er ligt een grote buis.', 'Een man wijst naar een klein pad.', 'Lien rijdt om de brug heen.', 'Zo komt ze toch bij oma.'],
      q: [['Waarom kan Lien niet over de brug?', ['De weg is dicht.', 'Haar step is stuk.', 'Oma is niet thuis.'], 1], ['Wie helpt Lien?', ['een man bij de weg', 'haar oma', 'een meisje op een step'], 3]] },
    { t: 'De diepe kuil', z: ['De minigraver maakt een diepe kuil.', 'In de nacht regent het hard.', 'De kuil staat nu vol water.', 'Bram pakt een pomp en een slang.', 'De pomp zuigt het water weg.', 'Na een uur is de kuil weer leeg.'],
      q: [['Hoe komt er water in de kuil?', ['Het heeft hard geregend.', 'Er is een buis stuk.', 'Bram doet er water in.'], 1], ['Wat doet de pomp?', ['Hij haalt het water weg.', 'Hij maakt de kuil dieper.', 'Hij maakt het water warm.'], 4]] },
    { t: 'Bladeren rapen', z: ['Het is herfst.', 'De stoep ligt vol met bladeren.', 'Als het regent, wordt de stoep heel glad.', 'Raff en Tess vegen de bladeren op een hoop.', 'Dan nemen ze een aanloop.', 'Ze springen er samen in.'],
      q: [['Waarom is het goed om de stoep te vegen?', ['Natte bladeren zijn glad.', 'Bladeren zijn lekker.', 'De bladeren zijn van Tess.'], 2], ['Wat doen Raff en Tess op het eind?', ['Ze springen in de hoop.', 'Ze gaan naar binnen.', 'Ze gooien de bladeren weg.'], 5]] },
    { t: 'De kleine trein', z: ['Raff krijgt een trein van hout.', 'Er zijn tien stukken rails bij.', 'Hij maakt er een rondje van.', 'Er is één stuk te weinig.', 'De trein rijdt van de rails.', 'Onder de bank ligt het laatste stuk.', 'Nu rijdt de trein rond en rond.'],
      q: [['Waarom rijdt de trein eerst van de rails?', ['Er mist een stuk.', 'De trein gaat te hard.', 'De trein is stuk.'], 3], ['Waar ligt het laatste stuk?', ['onder de bank', 'in de doos', 'op de tafel'], 5]] },
    { t: 'Het nest', z: ['Op de kraan zit een nest.', 'In het nest liggen drie eitjes.', 'Bram laat de kraan stilstaan.', 'Hij pakt een andere kraan voor het werk.', 'Na een paar weken vliegen de jonge vogels weg.', 'Dan mag de kraan weer draaien.'],
      q: [['Waarom laat Bram de kraan stilstaan?', ['Er zit een nest met eitjes op.', 'De kraan is stuk.', 'Het is te laat om te werken.'], 1], ['Wanneer mag de kraan weer draaien?', ['als de vogels weg zijn', 'als het donker is', 'als er een nest bij komt'], 4]] },
  ],
  5: [
    { t: 'De verdwenen sleutel', z: ['Het is maandagochtend en iedereen staat klaar bij de graafmachine.', 'Alleen de sleutel is nergens te vinden.', 'Bram kijkt in zijn zakken en onder de stoel.', 'Raff denkt goed na.', 'Vrijdag had Bram zijn oranje jas aan en vandaag draagt hij een blauwe.', 'Samen lopen ze naar de kapstok in de keet.', 'Daar hangt de oranje jas, met de sleutel in de zak.'],
      q: [['Hoe weet Raff waar hij moet zoeken?', ['Hij merkt dat Bram een andere jas draagt.', 'Hij ziet de sleutel liggen.', 'Hij vraagt het aan de baas.'], 4], ['Waar lag de sleutel?', ['in de zak van de oranje jas', 'onder de stoel van de graafmachine', 'in de blauwe jas'], 6]] },
    { t: 'Een brug over de sloot', z: ['Achter de school loopt een brede sloot.', 'De kinderen willen graag naar het veld aan de overkant.', 'De juf vraagt of de bouwers kunnen helpen.', 'Zij leggen twee dikke balken over het water.', 'Daarop timmeren ze plank na plank.', 'Aan beide kanten komt een leuning, zodat niemand in het water valt.', 'De juf mag er als eerste overheen lopen.'],
      q: [['Waarom willen de kinderen een brug?', ['Ze willen naar het veld aan de overkant.', 'Ze willen vissen in de sloot.', 'De oude brug is kapot.'], 1], ['Waar is de leuning voor?', ['Dan valt er niemand in het water.', 'Dan is de brug mooier.', 'Dan kan er een auto over.'], 5]] },
    { t: 'Zo maak je beton', z: ['Beton lijkt op steen, maar mensen maken het zelf.', 'Je hebt er zand, kiezels, cement en water voor nodig.', 'De betonmolen draait alles goed door elkaar.', 'Eerst is beton zacht en nat, net als dikke pap.', 'Je kunt het dan in een vorm gieten.', 'Na een dag is het hard.', 'Pas na een paar weken is het op zijn sterkst.'],
      q: [['Wat heb je niet nodig voor beton?', ['hout', 'zand', 'water'], 1], ['Wanneer kun je beton in een vorm gieten?', ['als het nog zacht en nat is', 'als het een dag oud is', 'als het op zijn sterkst is'], 3]] },
    { t: 'De vlieger', z: ['Op zaterdag maakt Raff een vlieger met zijn opa.', 'Ze gebruiken twee dunne latjes, papier en een lang touw.', 'Buiten valt de vlieger steeds op de grond.', 'Opa bindt er een staart van stof aan.', 'Door de staart blijft de vlieger recht in de wind hangen.', 'Nu gaat hij zo hoog dat Raff hem bijna niet meer ziet.'],
      q: [['Waarom krijgt de vlieger een staart?', ['Dan blijft hij recht hangen.', 'Dan is hij zwaarder dan opa.', 'Dan heeft hij een mooie kleur.'], 4], ['Hoe hoog gaat de vlieger op het eind?', ['heel hoog', 'net boven de grond', 'even hoog als opa'], 5]] },
    { t: 'De weg is dicht', z: ['In de Dorpsstraat wordt een nieuwe buis gelegd.', 'Daarom is de straat twee weken dicht voor auto\'s.', 'Fietsers mogen er wel langs, maar ze moeten afstappen.', 'De bakker en de slager blijven gewoon open.', 'De bus stopt zolang bij de kerk.', 'Volg voor de omweg de gele borden.'],
      q: [['Wat moeten fietsers doen?', ['afstappen en lopen', 'de gele borden volgen', 'wachten bij de kerk'], 2], ['Waar kun je twee weken op de bus stappen?', ['bij de kerk', 'bij de bakker', 'in de Dorpsstraat'], 4]] },
    { t: 'De mol', z: ['Een mol is een klein dier met een zwarte vacht.', 'Hij leeft bijna altijd onder de grond.', 'Met zijn brede voorpoten graaft hij lange gangen.', 'De losse aarde duwt hij omhoog, en zo ontstaat een molshoop.', 'Een mol ziet heel slecht.', 'Dat is niet erg, want onder de grond is het toch donker.', 'Hij ruikt en voelt juist heel goed.'],
      q: [['Hoe ontstaat een molshoop?', ['De mol duwt losse aarde omhoog.', 'De mol verzamelt blaadjes.', 'Mensen gooien daar zand neer.'], 3], ['Waarom is het niet erg dat een mol slecht ziet?', ['Onder de grond is het donker.', 'Hij slaapt de hele dag.', 'Hij heeft een bril.'], 5]] },
    { t: 'De eerste dag', z: ['Vandaag begint Noor bij de brandweer.', 'Ze is een beetje zenuwachtig.', 'Eerst past ze een pak en zware laarzen.', 'Dan laat Kees zien hoe de slang werkt.', 'Opeens gaat het alarm.', 'Noor schrikt, maar Kees lacht.', 'Er is geen brand, het is alleen een oefening.'],
      q: [['Hoe voelt Noor zich aan het begin?', ['een beetje zenuwachtig', 'heel boos', 'erg moe'], 1], ['Waarom lacht Kees als het alarm gaat?', ['Hij weet dat het een oefening is.', 'Noor valt over de slang.', 'Hij is blij dat er brand is.'], 6]] },
    { t: 'Sterke bruggen van papier', z: ['Een blad papier is slap.', 'Leg het maar eens tussen twee stapels boeken.', 'Als je er een autootje op zet, zakt het meteen door.', 'Vouw het papier nu heen en weer, als een harmonica.', 'Leg het weer tussen de boeken.', 'Door de vouwen is het papier ineens veel sterker.', 'Nu kan het autootje er wel op staan.'],
      q: [['Waardoor wordt het papier sterker?', ['door de vouwen', 'door het autootje', 'door de boeken'], 5], ['Wat gebeurt er als je het papier niet vouwt?', ['Het zakt door.', 'Het scheurt altijd.', 'Het blijft goed liggen.'], 2]] },
    { t: 'De kleine kraan', z: ['Op de bouwplaats staan een grote en een kleine kraan.', 'De grote kraan tilt de zware balken.', 'De kleine kraan mag alleen emmers en planken tillen.', 'Dat vindt hij saai.', 'Dan valt er een schroef in een smalle gang tussen twee muren.', 'De grote kraan past daar niet tussen.', 'De kleine kraan steekt zijn arm in de gang en pakt de schroef op.', 'Iedereen klapt voor hem.'],
      q: [['Waarom kan de grote kraan niet helpen?', ['Hij is te breed voor de smalle gang.', 'Hij is kapot.', 'Hij heeft geen zin.'], 5], ['Hoe voelt de kleine kraan zich op het eind, denk je?', ['trots', 'saai', 'bang'], 7]] },
    { t: 'Koekjes bakken', z: ['Tess en haar vader bakken koekjes.', 'Ze kneden bloem, boter en suiker tot een bal deeg.', 'Het deeg moet eerst een half uur in de koelkast.', 'Dan rolt Tess het plat en steekt ze er sterren uit.', 'De koekjes gaan tien minuten in de oven.', 'Tess wil er meteen één pakken, maar vader houdt haar tegen.', 'De koekjes zijn nog veel te heet.'],
      q: [['Wat gebeurt er meteen na het kneden?', ['Het deeg gaat in de koelkast.', 'De koekjes gaan in de oven.', 'Tess maakt sterren.'], 2], ['Waarom houdt vader Tess tegen?', ['De koekjes zijn te heet.', 'De koekjes zijn op.', 'De koekjes zijn voor oma.'], 6]] },
  ],
  6: [
    { t: 'Een huis in de fabriek', z: ['Vroeger werd een huis steen voor steen op de bouwplaats gebouwd.', 'Tegenwoordig komen sommige huizen bijna helemaal uit een fabriek.', 'Daar maken machines de muren, met de ramen er al in.', 'In de fabriek is het droog, dus het werk gaat ook door als het regent.', 'Vrachtwagens brengen de muren daarna naar de juiste plek.', 'Een grote kraan zet ze als puzzelstukken in elkaar.', 'Zo kan een huis soms al in één dag overeind staan.'],
      q: [['Wat is handig aan een fabriek?', ['Je kunt ook bij regen doorwerken.', 'De muren hoeven niet vervoerd te worden.', 'Er zijn geen machines nodig.'], 3], ['Waarom worden de muren vergeleken met puzzelstukken?', ['Ze passen precies in elkaar.', 'Ze zijn klein en van karton.', 'Er staat een plaatje op.'], 5]] },
    { t: 'Raff en de regenton', z: ['Al drie weken heeft het niet geregend en de planten van oma hangen slap.', 'De regenton achter de schuur is bijna leeg.', 'Raff bedenkt een plan.', 'Hij maakt een lange goot van oude dakpijpen, van het dak naar de ton.', 'Oma vindt het knap, maar ze kijkt ook naar de blauwe lucht en zucht.', 'Die nacht wordt Raff wakker van een roffelend geluid op het raam.', 'Hij rent op zijn sokken naar buiten en juicht.', 'De ton loopt al bijna over.'],
      q: [['Wat hoort Raff in de nacht?', ['de regen tegen het raam', 'iemand die klopt', 'de ton die omvalt'], 5], ['Waarom zucht oma als ze naar de lucht kijkt?', ['Ze denkt dat het nog niet gaat regenen.', 'Ze vindt het plan van Raff dom.', 'Ze heeft last van de zon.'], 4]] },
    { t: 'Waarom draagt de weg strepen?', z: ['Midden op veel wegen zie je witte strepen.', 'Ze helpen automobilisten om aan hun eigen kant te blijven.', 'Is de streep onderbroken, dan mag je een andere auto inhalen.', 'Bij een lange, dichte streep mag dat niet, omdat je daar niet ver genoeg kunt kijken.', 'In de verf zitten piepkleine glazen bolletjes.', 'Die kaatsen het licht van de koplampen terug.', 'Daardoor zie je de strepen ook in het donker.'],
      q: [['Waardoor kun je de strepen in het donker zien?', ['Door de glazen bolletjes in de verf.', 'Omdat er lampjes in de weg zitten.', 'Omdat de maan erop schijnt.'], 5], ['Wat betekent een dichte streep?', ['Je mag hier niet inhalen.', 'Je moet hier stoppen.', 'Je mag hier parkeren.'], 3]] },
    { t: 'De geheime tunnel', z: ['Bij het graven van een kelder stoot de graafmachine op iets hards.', 'De machinist zet de motor uit en klimt naar beneden.', 'Onder het zand ziet hij een boog van oude, rode stenen.', 'Meteen belt hij iemand die veel van vroeger weet.', 'Die vertelt dat het een tunnel is van een kasteel van vijfhonderd jaar oud.', 'De bouwers moeten een paar weken wachten met hun werk.', 'Dat vinden ze niet erg, want nu mogen ze elke dag komen kijken wat er gevonden wordt.'],
      q: [['Waarom zet de machinist de motor uit?', ['Hij wil kijken wat er in de grond zit.', 'De machine is kapot gegaan.', 'Het is tijd voor pauze.'], 1], ['Wat vinden de bouwers van het wachten?', ['Ze vinden het niet erg.', 'Ze zijn er boos over.', 'Ze gaan liever ergens anders werken.'], 6]] },
    { t: 'De bever als bouwer', z: ['De bever is misschien wel de beste bouwer onder de dieren.', 'Met zijn scherpe tanden knaagt hij hele bomen om.', 'Van de takken en van modder maakt hij een dam in het water.', 'Achter de dam wordt het water dieper.', 'Dat is precies wat de bever wil, want zo blijft de ingang van zijn burcht onder water.', 'Een vos of een wolf kan er dan niet naar binnen.', 'Soms loopt door zo\'n dam een weiland onder, en daar is de boer niet blij mee.'],
      q: [['Waarom wil de bever diep water?', ['Dan kunnen vijanden niet in zijn burcht.', 'Dan kan hij beter vissen vangen.', 'Dan groeien de bomen sneller.'], 5], ['Waarom is een boer soms niet blij met een bever?', ['Zijn weiland komt onder water te staan.', 'De bever eet zijn koeien op.', 'De bever maakt te veel lawaai.'], 6]] },
    { t: 'De wedstrijd', z: ['Elk jaar bouwen de kinderen van het dorp een zeepkist om mee van de dijk te racen.', 'Mees heeft een glimmende kist met een scherpe punt en bliksems op de zijkant.', 'De kist van Raff is gemaakt van een oude kruiwagen en ziet er een beetje raar uit.', 'Mees lacht erom.', 'Bij de start schiet Mees als een pijl vooruit, maar in de bocht vliegt zijn wiel eraf.', 'Raff rijdt langzaam en rustig langs hem heen.', 'Vlak voor de finish remt hij, draait om en helpt Mees overeind.', 'Samen duwen ze de twee kisten over de streep.'],
      q: [['Waarom wint Mees de race niet?', ['Zijn wiel vliegt eraf in de bocht.', 'Zijn kist is te zwaar.', 'Hij gaat te laat van start.'], 4], ['Wat voor jongen is Raff in dit verhaal?', ['Hij helpt graag, ook als iemand hem uitlacht.', 'Hij wil altijd de eerste zijn.', 'Hij is bang om hard te rijden.'], 6]] },
    { t: 'Asfalt', z: ['Asfalt is een mengsel van steentjes, zand en een zwart, plakkerig spul dat bitumen heet.', 'In de fabriek wordt het heel heet gemaakt, wel honderdzestig graden.', 'Vrachtwagens brengen het onder een zeil naar de weg, zodat het warm blijft.', 'De asfaltmachine legt er een gladde laag van neer.', 'Daarna rijdt de wals eroverheen om alles stevig aan te drukken.', 'Dat moet snel gebeuren, want koud asfalt kun je niet meer glad krijgen.', 'Een paar uur later rijden de eerste auto\'s er alweer over.'],
      q: [['Waarom ligt er een zeil over het asfalt?', ['Dan blijft het warm.', 'Dan wordt het niet vies.', 'Dan ruik je het niet.'], 2], ['Waarom moet de wals snel zijn?', ['Koud asfalt wordt niet meer glad.', 'De auto\'s staan al te wachten.', 'De wals is anders te zwaar.'], 5]] },
    { t: 'Een brief van de buren', z: ['Beste buurtbewoners, volgende week beginnen wij met het bouwen van een nieuwe speeltuin.', 'Van maandag tot en met donderdag rijden er vrachtwagens door de straat.', 'Dat geeft lawaai, en daar bieden we onze excuses voor aan.', 'Wij werken niet voor zeven uur in de ochtend.', 'Wilt u uw auto die dagen op het plein bij de sporthal zetten?', 'Vrijdag om drie uur is de speeltuin klaar en trakteren we alle kinderen op limonade.', 'Met vriendelijke groet, de bouwers.'],
      q: [['Wat vragen de bouwers aan de buren?', ['om de auto ergens anders neer te zetten', 'om te helpen met bouwen', 'om limonade mee te brengen'], 4], ['Waarom zeggen de bouwers sorry?', ['Omdat het werk veel lawaai geeft.', 'Omdat de speeltuin te laat klaar is.', 'Omdat ze een auto hebben geraakt.'], 2]] },
    { t: 'Hoogtevrees', z: ['Sam mag vandaag voor het eerst mee naar boven in de torenkraan.', 'Hij heeft er weken over opgeschept in de klas.', 'Onderaan de ladder voelen zijn benen ineens als slappe spaghetti.', 'De machinist ziet het, maar ze zegt er niets van.', 'Ze vertelt dat zij de eerste keer halverwege weer naar beneden is geklommen.', 'Sam haalt diep adem en zet zijn voet op de eerste trede.', 'Tien minuten later zwaait hij van boven naar de piepkleine mensen op de grond.'],
      q: [['Wat betekent het dat zijn benen voelen als slappe spaghetti?', ['Hij is bang.', 'Hij heeft honger.', 'Hij is moe van het fietsen.'], 2], ['Waarom vertelt de machinist over haar eerste keer?', ['Ze wil Sam op zijn gemak stellen.', 'Ze wil opscheppen.', 'Ze wil dat Sam naar huis gaat.'], 4]] },
    { t: 'Waar blijft het regenwater?', z: ['Als het regent, stroomt het water van de daken en de straten weg.', 'Het verdwijnt in putten langs de stoep en komt in het riool.', 'Bij een heel zware bui kan het riool al dat water niet aan.', 'Dan komen de straten onder water te staan.', 'Daarom halen steeds meer mensen de tegels uit hun tuin en zetten ze er planten neer.', 'In gewone grond zakt het water vanzelf weg.', 'De planten hebben er ook nog wat aan.'],
      q: [['Waarom halen mensen tegels uit hun tuin?', ['Dan kan het water in de grond zakken.', 'Dan hoeven ze niet te vegen.', 'Dan is er plaats voor een auto.'], 5], ['Wanneer komen straten onder water?', ['als het riool te veel water krijgt', 'als er te veel planten staan', 'als de putten nieuw zijn'], 2]] },
  ],
};

/* ---------------- Extra verhalen voor de Bouwkrant ---------------- */
export const VERHALEN2 = [
  { t: 'De brug van stenen', z: 'Raff wil naar de overkant van de beek. Er is geen brug. Hij zoekt platte stenen en legt ze op een rij in het water. De eerste steen wiebelt. Raff legt er een klein steentje onder. Nu ligt hij stevig. Stap voor stap komt Raff aan de overkant. Zijn schoenen zijn nog helemaal droog.' },
  { t: 'Nachtwerk', z: 'Het is al donker, maar op de snelweg branden felle lampen. Overdag rijden hier te veel auto’s. Daarom werken de bouwers in de nacht. De wals rijdt langzaam heen en weer over het warme asfalt. Er komt damp vanaf. Om zes uur in de ochtend ruimen ze de pionnen op. De eerste auto’s rijden al over de gladde weg.' },
  { t: 'De eigenwijze ezel', z: 'Boer Teun heeft een ezel die nooit doet wat hij zegt. Vandaag staat de ezel midden op de nieuwe weg. De vrachtwagens kunnen er niet langs. Teun trekt aan het touw, maar de ezel blijft staan. Raff heeft een idee. Hij pakt een wortel uit zijn trommel en loopt voor de ezel uit. Nu loopt de ezel vanzelf mee.' },
  { t: 'Een boomhut met een lift', z: 'De boomhut van Tess zit heel hoog. Elke keer moet ze alle spullen naar boven dragen. Raff bindt een touw aan een emmer en gooit het over een dikke tak. Als je aan het touw trekt, gaat de emmer omhoog. Zo gaan de boeken, de limonade en de koekjes naar boven. Alleen de poes wil niet in de lift.' },
  { t: 'De oude molen', z: 'Aan de rand van het dorp staat een oude molen. Al jaren draaien de wieken niet meer. De molenaar vraagt of Bram wil helpen. Samen maken ze nieuwe planken voor de wieken. Dan is het wachten op de wind. Na drie dagen begint het te waaien. De wieken kraken en draaien langzaam rond. Het hele dorp komt kijken.' },
  { t: 'Een vreemd geluid', z: 'In de keet klinkt een vreemd geluid. Het piept en het krabbelt. Bram kijkt achter de kast, maar daar is niets. Raff legt zijn oor tegen de muur. Het geluid komt uit een laars. Voorzichtig kijkt hij erin. Er zit een klein muisje in, dat er niet meer uit kan. Raff legt de laars buiten op zijn kant en even later is het muisje weg.' },
  { t: 'De tunnel onder de weg', z: 'Elk jaar in het voorjaar willen de padden naar de vijver. Ze moeten dan de drukke weg oversteken, en dat gaat niet altijd goed. Daarom maken de bouwers een tunnel onder de weg. Hij is niet groter dan een emmer, maar voor een pad is dat ruim genoeg. Langs de weg komt een laag hek, zodat de padden vanzelf bij de tunnel uitkomen.' },
  { t: 'De nieuwe machinist', z: 'Op de bouwplaats is iedereen nieuwsgierig. Vandaag komt er een nieuwe machinist voor de grote kraan. Om acht uur stapt er een kleine vrouw met grijs haar uit de auto. Raff kijkt verbaasd, want zij lijkt wel een oma. Ze klimt snel de ladder op en zet een balk precies op zijn plaats. Dit doe ik al veertig jaar, zegt ze lachend. Raff wil alles van haar weten.' },
  { t: 'Het raadsel van de voetstappen', z: 'Het beton van de nieuwe stoep is nog zacht. De volgende ochtend staan er voetstappen in. Ze zijn klein en ze hebben vier teentjes. Een mens kan het dus niet zijn. Raff volgt het spoor tot aan de heg. Daar ligt een dikke, grijze kat te slapen, met beton aan zijn poten. Bram besluit dat de voetstappen mogen blijven. Zo is de stoep echt van dit dorp.' },
  { t: 'Een speeltuin van oude spullen', z: 'De gemeente wil een oude loods slopen. Raff vindt dat zonde van al die spullen. Hij maakt een tekening en stuurt die naar de burgemeester. Van de buizen wordt een kruiptunnel gemaakt en van de banden een schommel. De dikke balken worden een evenwichtsbalk. Een paar maanden later knipt Raff het lint door. Op het bord bij de ingang staat zijn naam.' },
];
