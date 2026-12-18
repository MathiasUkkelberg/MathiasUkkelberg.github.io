// Appen på seilerens mobil (data over Bluetooth fra kretskortet), som et 2D-element oppå scenen.
// Viser krengning og, for babord og styrbord yttervant, last (kN), lengdeendring (mm) og status.
// I havn (kapittelet om mastetrim) også forstaget og mastens rake.
// Verdiene kommer fra samme tilstand som tidslinjen bruker (se apply() i main.js); teksten fra i18n.js.
import { loadColor } from './boat.js';
import { t, num, kN as formatKN, mm as formatMm, translateDom } from './i18n.js';

const SIDES = ['port', 'starboard', 'forestay'];
// Status som nøkkel (teksten står i i18n.js), og klassen som gir fargen
const STATUS_CLASS = { ok: 'ok', slack: 'slack', adjusting: 'adjusting', adjusted: 'adjusted' };

export function createApp(el, P) {
  const scale = P.loads.F_CAP_SAILING;               // full søyle = last under seil
  el.innerHTML = `
    <div class="app-screen">
      <header class="app-head"><span class="app-name" data-i18n="app.name"></span><span class="app-link" data-i18n-attr="title: app.connected"></span></header>
      <div class="app-heel"><span data-i18n="app.heel"></span><b></b></div>
      ${SIDES.map((side) => `
        <div class="app-shroud${side === 'forestay' ? ' app-forestay' : ''}" data-side="${side}">
          <div class="app-row"><span class="app-side" data-i18n="app.sides.${side}"></span><span class="app-status"></span></div>
          <div class="app-bar"><div class="app-fill"></div><div class="app-pre" data-i18n-attr="title: app.pretension"></div></div>
          <div class="app-row app-vals"><b class="app-kn"></b><span class="app-mm"></span></div>
        </div>`).join('')}
      <div class="app-heel app-trim"><span data-i18n="app.trim"></span><b></b></div>
    </div>`;
  const screen = el.querySelector('.app-screen');
  const heelEl = el.querySelector('.app-heel b');
  const trimEl = el.querySelector('.app-trim b');
  const rows = {};
  for (const side of SIDES) {
    const row = el.querySelector(`[data-side="${side}"]`);
    const pretension = side === 'forestay' ? P.rig.FORESTAY_PRETENSION : P.loads.PRETENSION;
    row.querySelector('.app-pre').style.left = `${(pretension / scale) * 100}%`;
    rows[side] = {
      fill: row.querySelector('.app-fill'), kn: row.querySelector('.app-kn'),
      mm: row.querySelector('.app-mm'), status: row.querySelector('.app-status'),
    };
  }

  // heel i grader (positiv = styrbord ned); sides: { port: { kN, mm, status }, starboard: {...} },
  // og i havn også forestay: {...}. status: 'ok', 'slack', 'adjusting' eller 'adjusted'.
  // rake: mastens rake i grader akterover, eller null (skjult).
  function update(heel, sides, rake = null) {
    const a = t().app;
    screen.classList.toggle('with-rig', rake !== null);
    if (rake !== null) trimEl.textContent = a.rake(num(rake, 2));
    const deg = num(Math.abs(heel));
    heelEl.textContent = heel > 0.05 ? a.heelTo(deg, a.sideLower.starboard)
      : heel < -0.05 ? a.heelTo(deg, a.sideLower.port) : `${deg}°`;
    for (const [name, { kN, mm, status }] of Object.entries(sides)) {
      const r = rows[name];
      const color = `#${loadColor(P, kN).getHexString()}`;
      r.fill.style.width = `${Math.min(1, kN / scale) * 100}%`;
      r.fill.style.background = color;
      r.kn.textContent = formatKN(kN);
      r.kn.style.color = color;
      r.mm.textContent = formatMm(mm);
      r.status.textContent = a.status[status];
      r.status.className = `app-status ${STATUS_CLASS[status]}`;
    }
  }

  function setOpacity(opacity) {
    el.style.opacity = opacity;
    el.style.visibility = opacity > 0 ? 'visible' : 'hidden';
  }

  // De faste tekstene; ved bytte av språk oversetter i18n.js hele dokumentet
  translateDom(el);

  return { update, setOpacity };
}
