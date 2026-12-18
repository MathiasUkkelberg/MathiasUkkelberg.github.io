// Nettsiden: én GSAP-tidslinje med ett merke per kapittel i dreieboken (PLAN-animasjon.md).
// Tidslinjen tweener tallene i S, og apply() setter båten, enheten og kameraet fra S,
// så siden kan hoppe fram og tilbake (?kap=N, kapittelknapper, framdriftslinjen).
import * as THREE from 'three';
import { gsap } from 'gsap';
import { createViewer } from './scene.js';
import { createUnit } from './unit.js';
import { createBoat, shroudLoads, windwardSide, mastRake } from './boat.js';
import { createApp } from './app.js';
import { t, num, kN, mm, Nm, onLangChange, translateDom, createLangSwitch } from './i18n.js';

const MOBILE = matchMedia('(max-width: 700px)').matches;
const query = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);

// Figurer til rapporten (scripts/report_figures.py): ?figur=snitt eller ?figur=eksplodert.
// Kameravinklene er de samme som i scripts/figures.py (asimut, høyde, zoom).
const FIGURES = {
  snitt: { view: [-20, 12, 1.15], apply: (unit) => unit.setHousing('snitt') },
  eksplodert: { view: [-65, 20, 0.8], apply: (unit) => unit.setExploded(1) },
};

// Kapitlene i dreieboken; titler og tekst står i i18n.js (samme rekkefølge).
// key: sekunder inn i kapittelet der det viktigste synes (?kap=N).
const CHAPTERS = [{ key: 2 }, { key: 10 }, { key: 9 }, { key: 13 }, { key: 4 }, { key: 6 }, { key: 5 }, { key: 4 }];

// Kameravinkler: [asimut, høyde, zoom] som i scripts/figures.py
const VIEW_HOME = [40, 25, 1];
const VIEW_GEARS = [40, 25, 1.4];
const VIEW_EXPLODED = [-65, 20, 0.85];
const VIEW_BELOW = [40, -8, 0.8];
const HOUSING_OPACITY = 0.15;
const SPEED = 1.6;               // hele tidslinjen går så mye raskere enn sekundene under
const MIN_CHAPTER_S = 4;         // hver tekstboks står minst så lenge i sanntid

// Ikoner som SVG, så de ser like ut på alle plattformer
const ICON_PLAY = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 2.5v11l9.5-5.5z" fill="currentColor"/></svg>';
const ICON_PAUSE = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" rx="1" fill="currentColor"/><rect x="9.5" y="2.5" width="3" height="11" rx="1" fill="currentColor"/></svg>';

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

async function main() {
  translateDom();
  createLangSwitch($('lang'));
  if (!hasWebGL() || query.has('utenwebgl')) {
    $('fallback').hidden = false;
    document.body.classList.add('ready');
    return;
  }
  const P = await (await fetch('params.json')).json();
  const viewer = await createViewer($('viewer'), { mobile: MOBILE });
  const unit = createUnit(viewer, P);
  window.viewer = viewer;
  window.unit = unit;

  const figure = FIGURES[query.get('figur')];
  if (figure) {
    document.body.classList.add('figure-mode');
    viewer.scene.background = new THREE.Color(0xffffff);
    viewer.floor.visible = false;
    figure.apply(unit);
    unit.setLabels(true);
    viewer.setView(...figure.view, viewer.currentCenter());
    document.body.classList.add('ready');
    return;
  }

  const boat = createBoat($('boat-view'), P, { mobile: MOBILE });
  const app = createApp($('app'), P);
  viewer.controls.enabled = false;

  // Bildet flyttes bort fra tekstboksen: til høyre på laptop, ned på mobil
  // På mobil løftes bildet mens appstripen nederst synes.
  let appShown = 0;
  function frameShift() {
    const dx = MOBILE ? 0 : Math.min(190, window.innerWidth * 0.13);
    const dy = MOBILE ? 70 - 110 * appShown : 0;
    viewer.setFrameShift(dx, dy);
    boat.setFrameShift(dx, dy);
    // gløden i bakgrunnen står bak modellen
    document.documentElement.style.setProperty('--glow-x', `calc(50% + ${dx}px)`);
    document.documentElement.style.setProperty('--glow-y', `calc(50% + ${dy}px)`);
  }
  frameShift();
  window.addEventListener('resize', frameShift);

  // Tannkransens midte, som kameraet zoomer inn på i kapittel 3
  const gearCenter = new THREE.Box3().setFromObject(viewer.parts.gear_ring).getCenter(new THREE.Vector3());
  // Midten av den eksploderte visningen, som kameraet følger når delene glir ut
  unit.setExploded(1);
  const explodedShift = viewer.currentCenter().sub(viewer.center);
  unit.setExploded(0);

  // Forstaget kortes inn og slippes ut over hele slaget (±STROKE_TOTAL/2) i kapittelet om mastetrim
  const TRIM_MM = P.STROKE_TOTAL * 1000 / 2;

  // Last i levantet etter slaget, og hvordan den øker når vantet strammes
  const leeLoad = shroudLoads(P, P.animation.DEMO_HEEL)[1];
  const complianceMm = P.loads.WIRE_COMPLIANCE * 1000;      // mm per kN

  // Nøkkeltall fra params.json
  const kf = P.keyfigures;
  function renderKeyfigures() {
    const k = t().keyfigures;
    const keyfigures = [
      [k.stroke, `±${mm(P.STROKE_TOTAL * 1000 / 2, 0)}`],
      [k.perTurn, mm(P.LEAD_PER_REV * 1000, 3)],
      [k.sailLoad, kN(P.loads.F_CAP_SAILING, 0)],
      [k.adjustMax, kN(P.loads.F_ADJUST_MAX, 0)],
      [k.torque, Nm(kf.T_DESIGN)],
      [k.gearmotor, Nm(kf.GEARMOTOR_TORQUE_REQ)],
      [k.rated, kN(kf.F_ULTIMATE, 0)],
      [k.winch, k.perStroke(num(P.HANDLE_ARC_FREE))],
    ];
    $('keyfigures').innerHTML = keyfigures.map(([key, v]) => `<div><dt>${key}</dt><dd>${v}</dd></div>`).join('');
  }
  renderKeyfigures();

  // ------------------------------------------------------------------
  // Tilstanden som tidslinjen tweener
  const S = {
    boat: 0, tack: 0,                       // båtscenen synes (0..1), slaget (0..1)
    az: VIEW_HOME[0], el: VIEW_HOME[1], zoom: VIEW_HOME[2], focus: 0,   // focus: 0 = hele enheten, 1 = tannhjulene
    housing: 0, loadPath: 0, explode: 0, labels: 0, manual: 0, lengthMm: 0,   // ikke «length»: da ser GSAP S som en liste
    counters: 0, keyfig: 0, drive: 0, app: 0,   // app: appen på mobilen synes (0..1)
    trim: 0, slacken: 0, trimMm: 0,         // havnescenen (0/1), akterstaget slakket (0..1), forstagets lengdeendring
    // (ikke «ease»: det er et ord GSAP bruker selv)
  };
  const target = new THREE.Vector3();

  function apply() {
    // Båten ligger bak enheten; enheten tones ut når båten skal synes
    $('viewer').style.opacity = 1 - S.boat;
    boat.setRunning(S.boat > 0);
    if (S.trim > 0.5) boat.setHarbour(true);
    else {
      boat.setHarbour(false);
      boat.setTack(S.tack);
    }
    boat.setRake(mastRake(P, S.trimMm));
    boat.setStayLoads(...stayLoads());

    if (S.housing <= 0) unit.setHousing('lukket');
    else unit.setHousing('gjennomsiktig', Math.round(THREE.MathUtils.lerp(1, HOUSING_OPACITY, S.housing) * 100) / 100);
    unit.highlightLoadPath(S.loadPath > 0.5);
    unit.highlightDrive(S.drive > 0.5);
    unit.setExploded(S.explode);
    unit.setManual(S.manual, S.lengthMm);     // setter også lengden
    unit.setLabels(S.labels > 0.5);
    target.copy(viewer.center).lerp(gearCenter, S.focus).addScaledVector(explodedShift, S.explode);
    viewer.setView(S.az, S.el, S.zoom, target);

    $('counters').hidden = S.counters < 0.5;
    $('count-length').textContent = mm(S.lengthMm);
    $('count-load').textContent = kN(leeLoad - S.lengthMm / complianceMm);
    $('keyfigures').hidden = S.keyfig < 0.5;
    applyApp();
  }

  // Last i forstaget og akterstaget i havn (kN). Når akterstaget slakkes til BACKSTAY_EASE,
  // følger forstaget med (horisontal likevekt i mastetoppen, se params.py).
  function stayLoads() {
    const k = 1 - S.slacken * (1 - P.rig.BACKSTAY_EASE);
    return [P.rig.FORESTAY_PRETENSION * k, P.rig.BACKSTAY_PRETENSION * k];
  }

  // Appen: samme krengning og laster som båten, og samme lengde og last som tellerne.
  // Enheten som justeres sitter på vantet i le; lasten der stiger med WIRE_COMPLIANCE.
  function applyApp() {
    app.setOpacity(S.app);
    if (MOBILE && S.app !== appShown) {
      appShown = S.app;
      frameShift();
    }
    if (S.app <= 0) return;
    if (S.trim > 0.5) {
      // I havn: båten står rett, yttervantene har forspenningen, forstaget justeres
      const shroud = { kN: P.loads.PRETENSION, mm: 0, status: 'ok' };
      const forestayStatus = Math.abs(S.trimMm) < 1e-3 ? 'ok'
        : S.trimMm >= TRIM_MM - 1e-3 ? 'adjusted' : 'adjusting';
      app.update(0, {
        port: shroud, starboard: shroud,
        forestay: { kN: stayLoads()[0], mm: S.trimMm, status: forestayStatus },
      }, mastRake(P, S.trimMm));
      return;
    }
    const heel = boat.state.heel;
    const [windKN, leeKN] = shroudLoads(P, heel);
    const windward = windwardSide(heel);
    const leeward = windward === 'port' ? 'starboard' : 'port';
    const adjusting = S.lengthMm < 0;
    const done = S.lengthMm <= -P.animation.ADJUST_DEMO_MM + 1e-3;
    const status = (load, length) => (length < 0 ? (done ? 'adjusted' : 'adjusting')
      : load < P.loads.PRETENSION - 0.05 ? 'slack' : 'ok');
    const lee = { kN: leeKN - S.lengthMm / complianceMm, mm: adjusting ? S.lengthMm : 0 };
    app.update(heel, {
      [windward]: { kN: windKN, mm: 0, status: status(windKN, 0) },
      [leeward]: { ...lee, status: status(lee.kN, lee.mm) },
    });
  }

  // ------------------------------------------------------------------
  // Tidslinjen (sekunder). Hvert kapittel starter på merket «kapN».
  const tl = gsap.timeline({ paused: true, onUpdate: update, onComplete: () => setPlaying(false) });
  const at = (time, vars, duration = 0.01, ease = 'power1.inOut') => tl.to(S, { ...vars, duration, ease }, time);
  const view = ([az, el, zoom]) => ({ az, el, zoom });
  // Kapitlenes start og slutt i tidslinjens sekunder. Med SPEED blir hvert kapittel
  // minst MIN_CHAPTER_S sekunder i sanntid (kapittel 1 og 8 er forlenget for det).
  const K = [0, 7, 21, 33, 47, 55, 65, 75, 82];
  K.forEach((k, i) => i < CHAPTERS.length && tl.addLabel(`kap${i + 1}`, k));

  // 1 Produktet: enheten roterer sakte, huset er lukket
  at(K[0], { az: VIEW_HOME[0] + 70 }, 6, 'none');

  // 2 Problemet: båten seiler, krenger, går gjennom et slag; levantet blir slakt
  at(K[1], { boat: 1 }, 1);
  at(K[1] + 1, { ...view(VIEW_GEARS), focus: 1 });   // kameraet stilles mens båten synes
  at(K[1] + 1, { app: 1 }, 0.6);
  at(K[1] + 3.5, { tack: 1 }, 5, 'none');

  // 3 Justeringen: tilbake til enheten, huset blir gjennomsiktig, drivverket lyser, vantet strammes
  at(K[2], { boat: 0 }, 1);
  at(K[2] + 1, { housing: 1 }, 1);
  at(K[2] + 1, { counters: 1, drive: 1 });
  at(K[2] + 1, { az: VIEW_GEARS[0] + 15 }, 10, 'none');
  at(K[2] + 2, { lengthMm: -P.animation.ADJUST_DEMO_MM }, 8);

  // 4 Mastetrim: båten i havn med seilene nede, sett fra siden. Akterstaget slakkes, og enheten
  // på forstaget kortes inn og slippes ut over hele slaget, så masten tilter fram og tilbake.
  // Ekte mål: mastetoppen flytter seg MASTTOP_PER_MM mm per mm, vist i lupen med skygge og målepil.
  at(K[3], { counters: 0, drive: 0, trim: 1 });   // havnescenen settes opp mens enheten dekker båten
  at(K[3], { boat: 1 }, 1);
  at(K[3] + 1, { ...view(VIEW_HOME), focus: 0 });  // enheten stilles klar til lastveien bak båten
  at(K[3] + 1.5, { slacken: 1 }, 1);
  at(K[3] + 3, { trimMm: -TRIM_MM }, 3);
  at(K[3] + 6.5, { trimMm: TRIM_MM }, 5);

  // 5 Lastveien: hele enheten, lastveien lyser, resten er grå
  at(K[4], { boat: 0 }, 1);
  at(K[4], { app: 0 }, 0.6);
  at(K[4] + 1, { trim: 0, slacken: 0, trimMm: 0 });   // båten tilbake til seilscenen mens den er skjult
  at(K[4] + 1, { loadPath: 1 });

  // 6 Innmaten: eksplodert visning med nummererte etiketter
  at(K[5], { loadPath: 0 });
  at(K[5], { housing: 0 }, 1);
  at(K[5], view(VIEW_EXPLODED), 3);
  at(K[5] + 1, { explode: 1 }, 3);
  at(K[5] + 4, { labels: 1 });

  // 7 Manuell reserve: lokket av, knotten ut, vinsjhåndtaket dreier løpet
  at(K[6], { labels: 0 });
  at(K[6], { explode: 0 }, 2);
  at(K[6], view(VIEW_BELOW), 2);
  at(K[6] + 2, { manual: 1 }, 7, 'none');

  // 8 Nøkkeltall, så «Utforsk selv»
  at(K[7], view(VIEW_HOME), 2);
  at(K[7], { manual: 0 });                  // håndtaket tas ut og lokket settes på
  at(K[7] + 0.5, { keyfig: 1 });
  tl.to({}, { duration: K[8] - K[7] - 1 }, K[7] + 1);   // tid til å lese tallene

  tl.timeScale(SPEED);
  for (let i = 0; i < CHAPTERS.length; i++) {
    const real = (K[i + 1] - K[i]) / SPEED;
    if (real < MIN_CHAPTER_S) console.warn(`Kapittel ${i + 1} står bare ${real.toFixed(1)} s`);
  }

  // ------------------------------------------------------------------
  // Tekst, kapittelknapper og framdrift
  const starts = CHAPTERS.map((_, i) => tl.labels[`kap${i + 1}`]);
  const chapterAt = (time) => starts.findLastIndex((s) => time >= s - 1e-6);
  function renderChapters() {
    $('chapters').innerHTML = t().chapters.map((c, i) =>
      `<button data-i="${i}" aria-label="${i + 1} ${c.title}"><span class="long">${i + 1} ${c.title}</span><span class="short">${i + 1}</span></button>`).join('');
    markChapter(shownChapter);
  }
  function markChapter(i) {
    document.querySelectorAll('#chapters button').forEach((b, j) => {
      b.classList.toggle('active', j === i);
      b.toggleAttribute('aria-current', j === i);
    });
  }
  let shownChapter = -1;
  let exploring = false;
  renderChapters();
  // Teksten tones rolig ut og inn når kapittelet skifter (ikke første gang, og ikke med redusert bevegelse)
  const CAPTION_FADE_MS = 180;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let captionTimer = 0;
  // now: skriv teksten med en gang (ved bytte av språk)
  function showCaption(i, now = false) {
    if (i === shownChapter && !now) return;
    const first = shownChapter === -1;
    shownChapter = i;
    const c = i >= 0 ? t().chapters[i] : t().explore;
    const write = () => {
      document.querySelector('#caption .chapter-no').textContent = i >= 0 ? t().chapterOf(i + 1, CHAPTERS.length) : '';
      document.querySelector('#caption h1').textContent = c.title;
      document.querySelector('#caption .text').textContent = c.text;
      $('caption').classList.remove('fading');
    };
    markChapter(i);
    clearTimeout(captionTimer);
    if (first || now || calm.matches) return write();
    $('caption').classList.add('fading');
    captionTimer = setTimeout(write, CAPTION_FADE_MS);
  }
  function update() {
    if (exploring) return;
    apply();
    showCaption(chapterAt(tl.time()));
    $('progress-bar').style.width = `${tl.progress() * 100}%`;
  }

  function setPlaying(on) {
    if (on) {
      leaveExplore();
      if (tl.progress() >= 1) tl.seek(0);
      tl.play();
    } else {
      tl.pause();
    }
    $('play').innerHTML = on ? ICON_PAUSE : ICON_PLAY;
    labelPlay();
  }
  const labelPlay = () => $('play').setAttribute('aria-label', tl.paused() || tl.progress() >= 1 ? t().controls.play : t().controls.pause);
  $('play').onclick = () => setPlaying(tl.paused() || tl.progress() >= 1);
  $('chapters').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    leaveExplore();
    tl.seek(`kap${+b.dataset.i + 1}`);
    update();
    setPlaying(true);
  };
  $('progress').onclick = (e) => {
    const r = $('progress').getBoundingClientRect();
    leaveExplore();
    tl.progress((e.clientX - r.left) / r.width);
    update();
  };

  // ------------------------------------------------------------------
  // Utforsk selv: pause, OrbitControls og glidebrytere
  function enterExplore() {
    setPlaying(false);
    exploring = true;
    document.body.classList.add('exploring');
    $('explore').hidden = false;
    $('counters').hidden = true;
    $('keyfigures').hidden = true;
    app.setOpacity(0);
    appShown = 0;
    frameShift();
    $('viewer').style.opacity = 1;
    boat.setRunning(false);
    unit.highlightLoadPath(false);
    unit.highlightDrive(false);
    viewer.controls.enabled = true;
    viewer.setView(VIEW_HOME[0], VIEW_HOME[1], 0.8);   // hele enheten, også eksplodert
    $('ex-length').value = unit.state.lengthMm;
    $('ex-explode').value = unit.state.explodeT;
    $('ex-section').checked = unit.state.housing === 'snitt';
    $('ex-transparent').checked = unit.state.housing === 'gjennomsiktig';
    exploreInput();
    showCaption(-1);
  }
  function leaveExplore() {
    if (!exploring) return;
    exploring = false;
    document.body.classList.remove('exploring');
    $('explore').hidden = true;
    viewer.controls.enabled = false;
    shownChapter = -2;
    update();
  }
  function exploreInput(e) {
    unit.setManual(0, +$('ex-length').value);
    $('ex-length').nextElementSibling.textContent = mm(unit.state.lengthMm);
    const t = +$('ex-explode').value;
    unit.setExploded(t);
    unit.setLabels(t > 0.5);
    if (e?.target === $('ex-section') && $('ex-section').checked) $('ex-transparent').checked = false;
    if (e?.target === $('ex-transparent') && $('ex-transparent').checked) $('ex-section').checked = false;
    unit.setHousing($('ex-section').checked ? 'snitt' : $('ex-transparent').checked ? 'gjennomsiktig' : 'lukket');
  }
  $('explore').oninput = exploreInput;
  $('explore-btn').onclick = () => (exploring ? setPlaying(true) : enterExplore());

  // ------------------------------------------------------------------
  // Bytte av språk: all tekst skrives på nytt uten å starte animasjonen på nytt
  // (det statiske i index.html fyller i18n.js selv)
  onLangChange(() => {
    renderChapters();
    renderKeyfigures();
    labelPlay();
    if (exploring) exploreInput();
    else apply();
    showCaption(exploring ? -1 : shownChapter, true);
  });

  // ------------------------------------------------------------------
  // Start: ?kap=N hopper til kapittel N og pauser (til skjermbilder), ellers spilles alt av
  window.tl = tl;
  window.S = S;
  const kap = +query.get('kap');
  if (kap >= 1 && kap <= CHAPTERS.length) {
    tl.seek(starts[kap - 1] + CHAPTERS[kap - 1].key);
    update();
    setPlaying(false);
  } else {
    update();
    setPlaying(true);
  }
  document.body.classList.add('ready');
}

main();
