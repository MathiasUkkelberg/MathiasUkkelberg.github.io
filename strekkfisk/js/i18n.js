// All synlig tekst på nettsiden, på norsk (no) og engelsk (en). Ingen synlig tekst skal ligge
// hardkodet i index.html eller de andre JS-filene. Ved enhver tekstendring: oppdater begge språk.
// Engelsk er skrevet naturlig og like kort som norsk, ikke ordrett oversatt.
// index.html peker hit med data-i18n="sti" (tekst) og data-i18n-attr="attributt:sti; ...".

// Teksten på språkknappene er lik på begge språk
export const LANG_LABELS = { no: 'NO', en: 'EN' };

export const STRINGS = {
  no: {
    locale: 'nb-NO',
    htmlLang: 'nb',
    title: 'Selvjusterende strekkfisk',
    description: 'Animasjon av en motorisert strekkfisk som justerer vantet selv og måler lengde og last.',
    language: 'Språk',
    loading: { title: 'Selvjusterende strekkfisk', text: 'Laster 3D-modellen …' },
    chapterOf: (i, n) => `Kapittel ${i} av ${n}`,
    // Kapittelteksten i dreieboken (PLAN-animasjon.md), maks ca. 20 ord
    chapters: [
      { title: 'Produktet', text: 'En strekkfisk som strammer riggen selv.' },
      { title: 'Problemet', text: 'I dag trimmes riggen mest på synsing, og justeringen er tungvint manuelt arbeid med fastnøkkel på hver strekkfisk.' },
      { title: 'Justeringen', text: 'Motoren skrur løpet via to tannhjul. Enheten måler både lengde og last.' },
      { title: 'Mastetrim', text: 'Med enhet på forstaget justeres mastens trim fra appen, målt og ikke på synsing.' },
      { title: 'Lastveien', text: 'Kreftene går bare gjennom metallet i midten. Gjengene låser seg selv om strømmen går.' },
      { title: 'Innmaten', text: '' },
      { title: 'Manuell reserve', text: 'Svikter motoren, brukes et vanlig vinsjhåndtak.' },
      { title: 'Nøkkeltall', text: '' },
    ],
    explore: {
      title: 'Utforsk selv',
      text: 'Dra for å rotere, rull eller knip for å zoome. Bruk bryterne for lengde, snitt og eksplodert visning.',
      button: 'Utforsk selv',
      length: 'Lengde',
      exploded: 'Eksplodert',
      section: 'Snitt',
      transparent: 'Gjennomsiktig hus',
    },
    counters: { length: 'Lengdeendring', load: 'Last i vantet' },
    keyfigures: {
      stroke: 'Justering',
      perTurn: 'Per omdreining',
      sailLoad: 'Last under seil',
      adjustMax: 'Justerer opp til',
      torque: 'Dreiemoment, løp',
      gearmotor: 'Girmotor',
      rated: 'Dimensjonert for',
      winch: 'Vinsjhåndtak',
      perStroke: (deg) => `${deg}° per tak`,
    },
    controls: { play: 'Spill av', pause: 'Pause', chapters: 'Kapitler', progress: 'Framdrift' },
    app: {
      aria: 'Appen på mobilen viser det enheten måler',
      name: 'Riggstatus',
      connected: 'Tilkoblet',
      heel: 'Krengning',
      heelTo: (deg, side) => `${deg}° mot ${side}`,
      sideLower: { port: 'babord', starboard: 'styrbord' },
      sides: { port: 'Babord', starboard: 'Styrbord', forestay: 'Forstag' },
      pretension: 'Forspenning',
      trim: 'Mastetrim',
      rake: (deg) => `rake ${deg}°`,
      status: { ok: 'OK', slack: 'Slakt', adjusting: 'Justerer …', adjusted: 'Justert' },
    },
    loupe: { title: 'Mastetoppen', aft: 'akterover', forward: 'forover' },
    // Delene med samme nummer som figur 3 i rapporten (LABELS i params.py)
    parts: {
      1: 'Løp', 2: 'Nedre stamme', 3: 'Splittbolt', 4: 'Tannkrans', 5: 'Tannhjul', 6: 'Girmotor',
      7: 'Hus (to skall)', 8: 'Kretskort', 9: 'Enkoderring', 10: 'Strekklapper', 11: 'LED-vindu',
      12: 'Drivaksel', 13: 'Stjernefeste', 14: 'Lokk', 15: 'Frikoblingshylse', 16: 'Frikoblingsknott',
    },
    footer: 'Konseptanimasjon, TIØ4252 Teknologiledelse, NTNU',
    back: '← Prosjektsiden',
    fallback: {
      title: 'Selvjusterende strekkfisk',
      text: 'Nettleseren din støtter ikke WebGL, så animasjonen kan ikke vises. Her er figurene i stedet.',
      figures: [
        { alt: 'Enheten med lukket hus', caption: 'Enheten' },
        { alt: 'Snitt gjennom enheten med nummererte deler', caption: 'Snitt' },
        { alt: 'Eksplodert visning med nummererte deler', caption: 'Innmaten' },
        { alt: 'Enheten montert på røsttjernet', caption: 'Montert på dekk' },
        { alt: 'Manuell drift med vinsjhåndtak', caption: 'Manuell reserve' },
      ],
    },
  },

  en: {
    locale: 'en-GB',
    htmlLang: 'en',
    title: 'Self-adjusting turnbuckle',
    description: 'Animation of a motorised turnbuckle that adjusts the shroud by itself and measures length and load.',
    language: 'Language',
    loading: { title: 'Self-adjusting turnbuckle', text: 'Loading the 3D model …' },
    chapterOf: (i, n) => `Chapter ${i} of ${n}`,
    chapters: [
      { title: 'The product', text: 'A turnbuckle that tensions the rig by itself.' },
      { title: 'The problem', text: 'Today, rig tuning is mostly guesswork, and adjusting it means tedious manual work with a wrench on every turnbuckle.' },
      { title: 'Adjusting', text: 'The motor turns the barrel through two gears. The unit measures both length and load.' },
      { title: 'Mast rake', text: 'With a unit on the forestay, mast rake is set from the app, measured rather than guessed.' },
      { title: 'Load path', text: 'Loads pass only through the metal core. The threads self-lock if the power fails.' },
      { title: 'Inside', text: '' },
      { title: 'Manual backup', text: 'If the motor fails, a standard winch handle takes over.' },
      { title: 'Key figures', text: '' },
    ],
    explore: {
      title: 'Explore',
      text: 'Drag to rotate, scroll or pinch to zoom. Use the controls for length, section and exploded view.',
      button: 'Explore',
      length: 'Length',
      exploded: 'Exploded',
      section: 'Section',
      transparent: 'Clear housing',
    },
    counters: { length: 'Length change', load: 'Shroud load' },
    keyfigures: {
      stroke: 'Adjustment',
      perTurn: 'Per turn',
      sailLoad: 'Load under sail',
      adjustMax: 'Adjusts up to',
      torque: 'Torque, barrel',
      gearmotor: 'Gearmotor',
      rated: 'Ultimate load',
      winch: 'Winch handle',
      perStroke: (deg) => `${deg}° per stroke`,
    },
    controls: { play: 'Play', pause: 'Pause', chapters: 'Chapters', progress: 'Progress' },
    app: {
      aria: 'The phone app shows what the unit measures',
      name: 'Rig status',
      connected: 'Connected',
      heel: 'Heel',
      heelTo: (deg, side) => `${deg}° to ${side}`,
      sideLower: { port: 'port', starboard: 'starboard' },
      sides: { port: 'Port', starboard: 'Starboard', forestay: 'Forestay' },
      pretension: 'Pretension',
      trim: 'Mast rake',
      rake: (deg) => `${deg}°`,
      status: { ok: 'OK', slack: 'Slack', adjusting: 'Adjusting …', adjusted: 'Adjusted' },
    },
    loupe: { title: 'Masthead', aft: 'aft', forward: 'forward' },
    parts: {
      1: 'Barrel', 2: 'Lower stud', 3: 'Clevis pin', 4: 'Ring gear', 5: 'Pinion', 6: 'Gearmotor',
      7: 'Housing (two shells)', 8: 'Circuit board', 9: 'Encoder ring', 10: 'Strain gauges', 11: 'LED window',
      12: 'Drive shaft', 13: 'Winch socket', 14: 'Cap', 15: 'Clutch sleeve', 16: 'Clutch knob',
    },
    footer: 'Concept animation, TIØ4252 Technology Management, NTNU',
    back: '← Project page',
    fallback: {
      title: 'Self-adjusting turnbuckle',
      text: 'Your browser does not support WebGL, so the animation cannot be shown. Here are the figures instead.',
      figures: [
        { alt: 'The unit with the housing closed', caption: 'The unit' },
        { alt: 'Section through the unit with numbered parts', caption: 'Section' },
        { alt: 'Exploded view with numbered parts', caption: 'Inside' },
        { alt: 'The unit mounted on the chainplate', caption: 'Mounted on deck' },
        { alt: 'Manual drive with a winch handle', caption: 'Manual backup' },
      ],
    },
  },
};

// Språket ved start: ?lang=no|en, ellers norsk for figurene til rapporten (?figur=),
// ellers engelsk.
function initialLang() {
  const query = new URLSearchParams(location.search);
  const asked = query.get('lang');
  if (asked in STRINGS) return asked;
  if (query.has('figur')) return 'no';
  return 'en';
}

let current = initialLang();
const listeners = new Set();

export const lang = () => current;
// Teksten på gjeldende språk
export const t = () => STRINGS[current];
// fn(lang) kalles når språket byttes
export const onLangChange = (fn) => listeners.add(fn);

export function setLang(next) {
  if (!(next in STRINGS) || next === current) return;
  current = next;
  translateDom();
  for (const fn of listeners) fn(next);
}

// Tall etter språk: 37,7 kN på norsk, 37.7 kN på engelsk
const formatters = new Map();
export function num(value, digits = 0) {
  const key = `${current}:${digits}`;
  if (!formatters.has(key)) {
    formatters.set(key, new Intl.NumberFormat(t().locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }));
  }
  return formatters.get(key).format(value);
}
export const kN = (value, digits = 1) => `${num(value, digits)} kN`;
export const mm = (value, digits = 1) => `${num(value, digits)} mm`;
export const Nm = (value, digits = 0) => `${num(value, digits)} Nm`;

const lookup = (path) => path.split('.').reduce((o, k) => o?.[k], t());

// Fyller inn data-i18n og data-i18n-attr i dokumentet, <title>, meta-beskrivelsen og <html lang>
export function translateDom(root = document) {
  document.documentElement.lang = t().htmlLang;
  document.title = t().title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', t().description);
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = lookup(el.dataset.i18n);
  for (const el of root.querySelectorAll('[data-i18n-attr]')) {
    for (const pair of el.dataset.i18nAttr.split(';')) {
      const [attr, path] = pair.split(':').map((s) => s.trim());
      el.setAttribute(attr, lookup(path));
    }
  }
}

// Språkvelgeren «NO | EN»: knappene får aria-pressed, og ?lang= i adressen følger valget
export function createLangSwitch(el) {
  el.innerHTML = Object.entries(LANG_LABELS)
    .map(([code, label]) => `<button type="button" data-lang="${code}" lang="${STRINGS[code].htmlLang}">${label}</button>`).join('');
  const mark = () => el.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === current));
  el.onclick = (e) => {
    const code = e.target.closest('button')?.dataset.lang;
    if (!code) return;
    setLang(code);
    const url = new URL(location.href);
    url.searchParams.set('lang', code);
    history.replaceState(null, '', url);
  };
  onLangChange(mark);
  mark();
}
