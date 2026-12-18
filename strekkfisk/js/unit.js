// Mekanismen i enheten: lengde, hus, lastvei, eksplodert visning, manuell drift og etiketter.
// Alle tall fra params.json. Koordinater i Z opp og meter under rotnoden «strekkfisk»;
// fortegn etter «Faste avtaler» i PLAN-animasjon.md.
import * as THREE from 'three';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { STRINGS, t } from './i18n.js';

const HOUSING = ['housing_left', 'housing_right', 'led_window'];
const LOAD_PATH = ['swage_ref', 'barrel', 'lower_stem', 'clevis_pin'];
const HOUSING_OPACITY = 0.15;
const DRIVE = ['gearmotor', 'pinion', 'gear_ring'];
const GLOW = new THREE.Color(0xff7a1a);   // lastveien lyser varmt
const GLOW_INTENSITY = 0.45;
const DRIVE_GLOW = new THREE.Color(0x2ec4b6);   // drivverket lyser turkis
const DRIVE_INTENSITY = 0.4;
const GREY = new THREE.Color(0xb4b8be);   // resten grås ut
// setManual(t): lokket av, så frikobling, så dreies håndtaket (andeler av t)
const MANUAL_CAP_END = 0.15;
const MANUAL_CLUTCH_END = 0.35;
const CAP_DROP = 0.02;                    // m, lokket faller litt ned mens det forsvinner
// Håndtaket dreier et halvt tak, sentrert midt i den frie buen (HANDLE_ANGLE_FREE),
// så det aldri står helt inntil stammen. Det står midt i buen halvveis i taket.
const HANDLE_STROKE = 0.5;                // andel av HANDLE_ARC_FREE
// Etikettens anker som andel av delens boks i scenen (x, y = modellens Z, z = modellens −Y),
// ellers midt på. Løpet: den synlige sekskantenden over tannkransen. Huset: kanten av
// veggen i delelinjen på −Y-siden, som synes både i snitt og eksplodert.
const LABEL_ANCHOR = {
  barrel: { y: 0.85 },
  housing_left: { x: 1, y: 0.7, z: 1 },
};

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const phase = (t, a, b) => clamp01((t - a) / (b - a));

export function createUnit(viewer, P) {
  const { root, parts, scene, camera, renderer } = viewer;
  const lead = P.LEAD_PER_REV;                 // m per omdreining
  const ratio = P.Z_RING / P.Z_PINION;
  const deg = THREE.MathUtils.degToRad;

  // Hver bevegelige del som dreier, legges i en Group som står på sin akse
  const holders = {};
  for (const [name, node] of Object.entries(parts)) {
    let holder = node;
    const axisName = P.moving[name]?.rotates_about;
    if (axisName) {
      const axisPoint = new THREE.Vector3(...P.axes[axisName].point);
      holder = new THREE.Group();
      holder.name = `${name}_pivot`;
      holder.position.copy(axisPoint);
      root.add(holder);
      node.position.sub(axisPoint);
      holder.add(node);
    }
    holders[name] = { holder, base: holder.position.clone() };
  }

  // Egne materialer per del finnes alt (scene.js); husk utgangsverdiene
  const materials = {};
  for (const [name, node] of Object.entries(parts)) {
    node.traverse((obj) => {
      if (obj.isMesh) materials[name] = obj.material;
    });
    const m = materials[name];
    m.userData.orig = { color: m.color.clone(), metalness: m.metalness, emissive: m.emissive.clone(), emissiveIntensity: m.emissiveIntensity };
  }

  const state = { lengthMm: 0, explodeT: 0, manualT: 0, manualBaseMm: 0, housing: 'lukket', housingOpacity: 1, loadPath: false, drive: false };

  function barrelAngle(mm) {
    // Kortere vant (negativ mm) = løpet dreier positivt om +Z
    return -2 * Math.PI * (mm / 1000) / lead;
  }

  function update() {
    const theta = barrelAngle(state.lengthMm);
    const pinion = -ratio * theta;             // utvendig inngrep: motsatt vei
    const rot = {
      barrel: theta, gear_ring: theta, encoder_ring: theta,
      pinion, drive_shaft: pinion, winch_socket: pinion, clutch_sleeve: pinion,
      // håndtaket starter et halvt slag før midten av den frie buen og følger drivakselen
      winch_handle: pinion - (-ratio * barrelAngle(state.manualBaseMm)) + deg(HANDLE_STROKE * P.HANDLE_ARC_FREE / 2),
    };
    const slide = {
      barrel: state.lengthMm / 2 / 1000,       // løpet går halve veien i forhold til stammen
      swage_ref: state.lengthMm / 1000,
    };
    const clutch = phase(state.manualT, MANUAL_CAP_END, MANUAL_CLUTCH_END) * P.CLUTCH_TRAVEL;
    slide.clutch_sleeve = clutch;
    slide.clutch_knob = clutch;

    for (const [name, { holder, base }] of Object.entries(holders)) {
      holder.position.copy(base);
      const dir = P.moving[name]?.slides;
      if (dir && slide[name]) holder.position.addScaledVector(new THREE.Vector3(...dir), slide[name]);
      const ex = P.EXPLODE[name];
      if (ex) holder.position.addScaledVector(new THREE.Vector3(...ex), state.explodeT);
      if (name in rot) holder.rotation.z = rot[name];
    }

    // Lokket forsvinner, og håndtaket vises når det er satt i stjernefestet
    const cap = phase(state.manualT, 0, MANUAL_CAP_END);
    holders.socket_cap.holder.position.z -= cap * CAP_DROP;
    parts.socket_cap.visible = cap < 1;
    setOpacity('socket_cap', 1 - cap);
    parts.winch_handle.visible = state.manualT > MANUAL_CLUTCH_END;
  }

  function setOpacity(name, opacity) {
    const m = materials[name];
    if (m.transparent !== opacity < 1) m.needsUpdate = true;   // ny shader bare ved bytte
    m.transparent = opacity < 1;
    m.opacity = opacity;
    m.depthWrite = opacity >= 1;               // gjennomsiktige deler skriver ikke dybde
  }

  // 1) Lengdeendring i mm i forhold til basisposisjonen (± STROKE_TOTAL/2)
  function setLength(mm) {
    const half = P.STROKE_TOTAL * 1000 / 2;
    state.lengthMm = Math.min(half, Math.max(-half, mm));
    update();
  }

  // 2) Huset: «lukket», «gjennomsiktig» eller «snitt» (klippeplan gjennom aksen, +X-halvdelen bort).
  // opacity gjelder «gjennomsiktig», så huset kan tones gradvis.
  const sectionPlane = new THREE.Plane();
  function setHousing(mode, opacity = HOUSING_OPACITY) {
    if (state.housing === mode && state.housingOpacity === opacity) return;
    state.housing = mode;
    state.housingOpacity = opacity;
    root.updateMatrixWorld();
    sectionPlane.set(new THREE.Vector3(-1, 0, 0), 0).applyMatrix4(root.matrixWorld);
    for (const name of HOUSING) {
      setOpacity(name, mode === 'gjennomsiktig' ? opacity : 1);
      const planes = mode === 'snitt' ? [sectionPlane] : [];
      if (materials[name].clippingPlanes?.length !== planes.length) materials[name].needsUpdate = true;
      materials[name].clippingPlanes = planes;
      parts[name].traverse((obj) => { if (obj.isMesh) obj.castShadow = mode === 'lukket'; });
    }
  }

  // 3) Lastveien lyser varmt, resten grås ut. highlightDrive: drivverket lyser turkis.
  function restyle() {
    for (const [name, m] of Object.entries(materials)) {
      const o = m.userData.orig;
      const inPath = state.loadPath && LOAD_PATH.includes(name);
      const inDrive = state.drive && DRIVE.includes(name);
      const grey = state.loadPath && !inPath;
      m.color.copy(grey ? GREY : o.color);
      m.metalness = grey ? 0 : o.metalness;
      m.emissive.copy(inPath ? GLOW : inDrive ? DRIVE_GLOW : o.emissive);
      m.emissiveIntensity = inPath ? GLOW_INTENSITY : inDrive ? DRIVE_INTENSITY : o.emissiveIntensity;
    }
  }
  function highlightLoadPath(on) {
    if (state.loadPath === on) return;
    state.loadPath = on;
    restyle();
  }
  function highlightDrive(on) {
    if (state.drive === on) return;
    state.drive = on;
    restyle();
  }

  // 4) Eksplodert visning, t fra 0 til 1
  function setExploded(t) {
    state.explodeT = clamp01(t);
    update();
  }

  // 5) Manuell drift, t fra 0 til 1: lokket av, knotten ut, så et halvt tak med vinsjhåndtaket.
  // Håndtaket dreier med klokka sett ovenfra, som gir kortere vant.
  // baseMm: lengden før håndtaket dreies (ellers lengden da t gikk fra 0)
  function setManual(t, baseMm) {
    t = clamp01(t);
    if (baseMm !== undefined) state.manualBaseMm = baseMm;
    else if (state.manualT === 0 && t > 0) state.manualBaseMm = state.lengthMm;
    state.manualT = t;
    const turn = phase(t, MANUAL_CLUTCH_END, 1);
    const handleAngle = -turn * deg(HANDLE_STROKE * P.HANDLE_ARC_FREE);   // drivakselen
    const barrelDelta = -handleAngle / ratio;
    setLength(state.manualBaseMm - barrelDelta / (2 * Math.PI) * lead * 1000);
  }

  // 6) Etiketter med nummer og navn (samme nummer som figur 3). CSS2DRenderer setter
  // ankeret midt på delen; selve etiketten står i en kolonne til venstre eller høyre
  // for vantets akse, med en strek inn til ankeret, og skyves fra hverandre i høyden.
  const labelRenderer = new CSS2DRenderer();
  const el = labelRenderer.domElement;
  el.className = 'labels';
  renderer.domElement.parentElement.appendChild(el);
  const resize = () => labelRenderer.setSize(renderer.domElement.clientWidth, renderer.domElement.clientHeight);
  resize();
  window.addEventListener('resize', resize);
  const labels = [];
  root.updateMatrixWorld(true);
  // Navnene står i i18n.js; de norske skal være like LABELS i params.py (figur 3 i rapporten)
  for (const { number, name, parts: names } of P.labels) {
    if (STRINGS.no.parts[number] !== name) console.warn(`Etikett ${number}: «${STRINGS.no.parts[number]}» i i18n.js, «${name}» i params.json`);
    const node = parts[names[0]];
    const anchor = document.createElement('div');
    anchor.className = 'label-anchor';
    anchor.innerHTML = `<svg class="leader"><line x1="0" y1="0" /></svg><div class="label"><span class="num">${number}</span><span class="name" data-i18n="parts.${number}"></span></div>`;
    anchor.querySelector('.name').textContent = t().parts[number];
    const obj = new CSS2DObject(anchor);
    // Y i scenen er Z i modellen
    const box = new THREE.Box3().setFromObject(node);
    const center = box.getCenter(new THREE.Vector3());
    for (const [axis, f] of Object.entries(LABEL_ANCHOR[names[0]] ?? {})) {
      center[axis] = THREE.MathUtils.lerp(box.min[axis], box.max[axis], f);
    }
    obj.position.copy(node.worldToLocal(center));
    obj.visible = false;
    node.add(obj);
    labels.push({ obj, line: anchor.querySelector('line'), pill: anchor.querySelector('.label') });
  }
  let labelsOn = false;
  function setLabels(on) {
    if (labelsOn === on) return;
    labelsOn = on;
    for (const { obj } of labels) obj.visible = on;
  }

  const LABEL_COLUMN = 150;    // px fra vantets akse til kolonnen (mindre på smale skjermer)
  const LABEL_GAP = 24;        // px minste avstand i høyden
  const toScreen = (v) => {
    v.project(camera);
    return { x: (v.x + 1) / 2 * el.clientWidth, y: (1 - v.y) / 2 * el.clientHeight };
  };
  function layoutLabels() {
    if (!labelsOn) return;
    const sides = { left: [], right: [] };
    for (const label of labels) {
      const world = label.obj.getWorldPosition(new THREE.Vector3());
      const local = root.worldToLocal(world.clone());
      const axis = toScreen(root.localToWorld(new THREE.Vector3(0, 0, local.z)));
      const at = toScreen(world);
      const side = at.x > axis.x + 8 ? 'right' : 'left';
      const column = Math.min(LABEL_COLUMN, el.clientWidth * 0.2);
      sides[side].push({ label, at, x: axis.x + (side === 'right' ? 1 : -1) * column, y: at.y });
    }
    for (const [side, list] of Object.entries(sides)) {
      list.sort((a, b) => a.y - b.y);
      for (let i = 1; i < list.length; i++) list[i].y = Math.max(list[i].y, list[i - 1].y + LABEL_GAP);
      for (const { label, at, x, y } of list) {
        const dx = x - at.x, dy = y - at.y;
        label.line.setAttribute('x2', dx);
        label.line.setAttribute('y2', dy);
        label.pill.style.transform = `translate(${dx}px, ${dy}px) translate(${side === 'right' ? 0 : -100}%, -50%)`;
      }
    }
  }
  viewer.onFrame.push(() => {
    labelRenderer.render(scene, camera);
    layoutLabels();
  });

  update();
  return { setLength, setHousing, highlightLoadPath, highlightDrive, setExploded, setManual, setLabels, state, holders };
}
