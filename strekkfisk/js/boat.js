// Stilisert seilbåt på ca. 15 m bygget av enkle former: skrog, kjøl, mast, bom, seil,
// yttervant og forstag med en markør der strekkfisken sitter, akterstag, hav og himmel.
// Båtens akser: X styrbord, Y opp, −Z forover. Mål i meter. Formen er stilisert;
// riggens mål (I, J, rake) og lastene kommer fra params.json.
import * as THREE from 'three';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { t, kN, mm, translateDom } from './i18n.js';

const LOA = 15;                 // m, lengde
const BEAM = 4.3;               // m, bredde
const DECK_Y = 1.0;             // m, dekk over vannlinjen
const HULL_BOTTOM_Y = -0.6;     // m, skrogets bunn (uten kjøl)
const KEEL_DEPTH = 2.6;         // m, dypgang
const MAST_Z = -1.5;            // m, mastens plass (ca. 40 % fra baugen)
const MAST_R = 0.12;            // m
const SHROUD_TOP = 0.85;        // andel av masten der yttervantet sitter
const CHAINPLATE_X = 1.9;       // m fra senterlinjen (CHAINPLATE_HALF_SPAN i params.py)
const CHAINPLATE_Z = MAST_Z + 0.3;
const BOOM_HEIGHT = 2.0;        // m over dekk
const BOOM_LENGTH = 5.6;
const BOOM_SWING = 14;          // grader ut mot le
const WIRE_R = 0.055;           // m, vantene tegnes tykkere enn 12 mm så de synes
const STAY_R = 0.035;           // m, forstag og akterstag (tykkere enn ekte, så de synes)
const UNIT_POS = 0.6;           // m opp langs vantet fra røsttjernet til markøren
const WAVE_HEIGHT = 0.08;       // m, svake bølger
// Lupen på mastetoppen (havnescenen): bildeutsnitt i m, og målepilen over toppen
const LOUPE_HALF = 0.27;        // m, halve utsnittet
const ARROW_ABOVE = 0.12;       // m over mastetoppen

// Tidlig kveld: dyp blå himmel, varm horisont, dypt blått hav
const COLORS = {
  sky: 0x1f5590, skyMid: 0x5f93c4, horizon: 0xf4b183, sea: 0x2172a6,
  hull: 0xf7f7f5, deck: 0xd9cdb8, keel: 0x3a3f46, mast: 0xb9bec6,
  sail: 0xfdfdfb, rig: 0x5b6169, unit: 0xff8a2a,
  slack: 0xa9b1ba, loaded: 0xff3b2f,       // grått = slakt, rødt = høy last
  sun: 0xffdcb4, ghost: 0xdfeeff, arrow: 0xff8a2a,
};
const hex = (c) => `#${c.toString(16).padStart(6, '0')}`;

// Last i lovarts- og levantet (kN) ved krengning i grader, etter lastmodellen i params.json
// Vantets farge ved last kN: grått = slakt, rødt = F_CAP_SAILING. Brukes også i appen.
export function loadColor(P, load) {
  const share = THREE.MathUtils.clamp(load / P.loads.F_CAP_SAILING, 0, 1);
  return new THREE.Color(COLORS.slack).lerp(new THREE.Color(COLORS.loaded), share);
}

// Hvilket vant er lovart: babord når båten krenger mot styrbord (positiv krengning)
export const windwardSide = (heelDeg) => (heelDeg >= 0 ? 'port' : 'starboard');

export function shroudLoads(P, heelDeg) {
  const { PRETENSION, F_CAP_SAILING, HEEL_AT_CAP } = P.loads;
  const k = Math.min(Math.abs(heelDeg), HEEL_AT_CAP) / HEEL_AT_CAP;
  return [PRETENSION + k * (F_CAP_SAILING - PRETENSION), PRETENSION * (1 - k)];
}


// Sylinder fra a til b. Høyden er 1 og skaleres, så setRod kan flytte endepunktene.
const UP = new THREE.Vector3(0, 1, 0);
function setRod(mesh, a, b) {
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
  mesh.scale.y = a.distanceTo(b);
  return mesh;
}

function rod(a, b, r, material, segments = 10) {
  return setRod(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, segments), material), a, b);
}

// Rake (grader akterover) når forstaget er endret deltaMm fra basisposisjonen (midt i slaget).
// Samme geometri som mast_rake() i params.py: forstag² = J² + 2·J·I·sin(rake) + I².
export function mastRake(P, deltaMm) {
  const { I, J, FORESTAY_LENGTH } = P.rig;
  const L = FORESTAY_LENGTH + deltaMm / 1000;
  return THREE.MathUtils.radToDeg(Math.asin((L * L - J * J - I * I) / (2 * J * I)));
}

// Mastetoppens flytting i lengderetning (mm, positiv akterover) fra raken i basisposisjonen
export function mastTopShift(P, rakeDeg) {
  const sin = (deg) => Math.sin(THREE.MathUtils.degToRad(deg));
  return P.rig.I * (sin(rakeDeg) - sin(P.rig.MAST_RAKE_BASE)) * 1000;
}

function makeHull(materials) {
  // Dekkets omriss: spiss baug (−Z), bredest litt akter for midten, akterspeil
  const s = new THREE.Shape();
  const half = BEAM / 2;
  s.moveTo(0, LOA / 2);
  s.quadraticCurveTo(half, LOA / 2 - 2, half, 0);
  s.quadraticCurveTo(half, -LOA / 2 + 1.5, half * 0.8, -LOA / 2);
  s.lineTo(-half * 0.8, -LOA / 2);
  s.quadraticCurveTo(-half, -LOA / 2 + 1.5, -half, 0);
  s.quadraticCurveTo(-half, LOA / 2 - 2, 0, LOA / 2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: DECK_Y - HULL_BOTTOM_Y, bevelEnabled: false, curveSegments: 16 });
  geo.rotateX(-Math.PI / 2);                  // formens y blir −Z (baugen forover)
  geo.translate(0, HULL_BOTTOM_Y, 0);
  // Smalere bunn og bunnen løftes mot baugen
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > HULL_BOTTOM_Y + 0.01) continue;
    const z = pos.getZ(i);
    pos.setX(i, pos.getX(i) * 0.45);
    pos.setY(i, HULL_BOTTOM_Y + 0.9 * Math.max(0, (-z - 2) / (LOA / 2 - 2)));
  }
  geo.computeVertexNormals();
  const hull = new THREE.Mesh(geo, [materials.deck, materials.hull]);   // lokk, sider
  const group = new THREE.Group();
  group.add(hull);
  // Kjøl med bly og ror
  const keel = new THREE.Mesh(new THREE.BoxGeometry(0.15, KEEL_DEPTH + HULL_BOTTOM_Y, 1.6), materials.keel);
  keel.position.set(0, (HULL_BOTTOM_Y - KEEL_DEPTH) / 2, -0.5);
  const bulb = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 1.8, 4, 12), materials.keel);
  bulb.rotation.x = Math.PI / 2;
  bulb.position.set(0, -KEEL_DEPTH, -0.4);
  const rudder = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.6, 0.6), materials.keel);
  rudder.position.set(0, -0.9, LOA / 2 - 1.8);
  group.add(keel, bulb, rudder);
  return group;
}

function makeSky() {
  const canvas = document.createElement('canvas');
  canvas.width = 2;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, hex(COLORS.sky));
  g.addColorStop(0.42, hex(COLORS.skyMid));
  g.addColorStop(0.62, hex(COLORS.horizon));
  g.addColorStop(1, hex(COLORS.horizon));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 2, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const TACK_HEADING = 45;         // grader fra vinden på hvert baug
const JIB_TACK = 1.1;            // m opp langs forstaget, over markøren

export function createBoat(container, P, { mobile = false } = {}) {
  const { I, J, BACKSTAY_BASE, MAST_RAKE_BASE } = P.rig;
  const renderer = new THREE.WebGLRenderer({ antialias: !mobile });
  renderer.setPixelRatio(mobile ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = makeSky();
  scene.fog = new THREE.Fog(COLORS.horizon, 60, 260);
  scene.add(new THREE.HemisphereLight(0xcfe2f5, 0x16405e, 1.4));
  const sun = new THREE.DirectionalLight(COLORS.sun, 2.6);   // lav, varm kveldssol
  sun.position.set(25, 22, 35);              // fra kamerasiden
  scene.add(sun);

  // Kameraet: akterfra under seil (begge baugene i slaget ses likt), fra styrbord side i havn.
  // fit: hvor mye smale skjermer zoomes ut så hele riggen synes.
  const camera = new THREE.PerspectiveCamera(35, container.clientWidth / container.clientHeight, 0.5, 600);
  const CAMERAS = {
    sail: { position: new THREE.Vector3(9, 7, 44), target: new THREE.Vector3(0, 9, -1), fit: 1.3 },
    // på mobil: zoomet ut og løftet, så båten står mellom tekstboksen og appen
    harbour: { position: new THREE.Vector3(45, 9, 9), target: new THREE.Vector3(0, mobile ? 7.4 : 9.4, 0), fit: mobile ? 1.25 : 1.6 },
  };

  const materials = {
    hull: new THREE.MeshStandardMaterial({ color: COLORS.hull, roughness: 0.45 }),
    deck: new THREE.MeshStandardMaterial({ color: COLORS.deck, roughness: 0.8 }),
    keel: new THREE.MeshStandardMaterial({ color: COLORS.keel, roughness: 0.6 }),
    mast: new THREE.MeshStandardMaterial({ color: COLORS.mast, metalness: 0.6, roughness: 0.35 }),
    sail: new THREE.MeshStandardMaterial({ color: COLORS.sail, roughness: 0.9, side: THREE.DoubleSide, emissive: 0x6f7377 }),
    unit: new THREE.MeshStandardMaterial({ color: COLORS.unit, roughness: 0.4, emissive: COLORS.unit, emissiveIntensity: 0.25 }),
    forestay: new THREE.MeshStandardMaterial({ color: COLORS.slack, roughness: 0.4, metalness: 0.3 }),
    backstay: new THREE.MeshStandardMaterial({ color: COLORS.slack, roughness: 0.4, metalness: 0.3 }),
    // skyggen av masten i startposisjonen, og målepilen i mastetoppen
    ghost: new THREE.MeshBasicMaterial({ color: COLORS.ghost, transparent: true, opacity: 0.4, depthWrite: false }),
    arrow: new THREE.MeshBasicMaterial({ color: COLORS.arrow }),
  };

  // Hav med svake bølger
  const seaGeo = new THREE.PlaneGeometry(600, 600, 90, 90);
  seaGeo.rotateX(-Math.PI / 2);
  const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: COLORS.sea, roughness: 0.25, metalness: 0.2 }));
  scene.add(sea);
  const seaBase = Float32Array.from(seaGeo.attributes.position.array);

  // Båten: kurs (om Y) -> krengning (om lengdeaksen Z, om vannlinjen)
  const headingGroup = new THREE.Group();
  const heelGroup = new THREE.Group();
  headingGroup.add(heelGroup);
  scene.add(headingGroup);
  heelGroup.add(makeHull(materials));

  const state = { heel: 0, heading: 0, rake: MAST_RAKE_BASE, swing: 0, harbour: false };

  // Masten er stiv og dreier om dekket når den raker (positiv rake = toppen akterover, +Z).
  // Bom og storseil henger på masten og følger med.
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const mastFoot = V(0, DECK_Y, MAST_Z);
  const mastGroup = new THREE.Group();
  mastGroup.position.copy(mastFoot);
  mastGroup.add(rod(V(0, 0, 0), V(0, I, 0), MAST_R, materials.mast, 16));
  heelGroup.add(mastGroup);
  // Punkt h m opp langs masten ved gitt rake, i båtens koordinater
  function mastPoint(h, rakeDeg = state.rake) {
    const r = THREE.MathUtils.degToRad(rakeDeg);
    return V(0, DECK_Y + h * Math.cos(r), MAST_Z + h * Math.sin(r));
  }

  // Bom og storseil svinger rundt masten, forseilet rundt forstaget
  const boom = new THREE.Group();
  boom.position.set(0, BOOM_HEIGHT, 0);
  boom.add(rod(V(0, 0, 0), V(0, 0, BOOM_LENGTH), 0.07, materials.mast));
  const mainGeo = new THREE.BufferGeometry().setFromPoints([
    V(0, 0.1, 0.15), V(0, I - BOOM_HEIGHT - 0.6, 0.15), V(0, 0.1, BOOM_LENGTH - 0.2),
  ]);
  mainGeo.computeVertexNormals();
  const mainSail = new THREE.Mesh(mainGeo, materials.sail);
  boom.add(mainSail);
  mastGroup.add(boom);
  const jibGeo = new THREE.BufferGeometry();
  jibGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Array(9).fill(0), 3));
  const jib = new THREE.Mesh(jibGeo, materials.sail);
  heelGroup.add(jib);

  // Forstaget (baugbeslaget J foran masten) med samme markør for strekkfisken som yttervantene,
  // og akterstaget fra hekken. Begge går til mastetoppen.
  const bow = V(0, DECK_Y, MAST_Z - J);
  const stern = V(0, DECK_Y, MAST_Z + BACKSTAY_BASE);
  const forestay = rod(bow, mastPoint(I), STAY_R, materials.forestay);
  const forestayUnit = rod(bow, mastPoint(I), 0.11, materials.unit);
  const backstay = rod(stern, mastPoint(I), STAY_R, materials.backstay);
  heelGroup.add(forestay, forestayUnit, backstay);

  // Yttervantene (babord, styrbord) med markør for strekkfisken og etikett med last
  const labelRenderer = new CSS2DRenderer();
  labelRenderer.setSize(container.clientWidth, container.clientHeight);
  labelRenderer.domElement.className = 'labels';
  container.appendChild(labelRenderer.domElement);
  const shrouds = {};
  for (const [side, sx] of [['port', -1], ['starboard', 1]]) {
    const a = V(sx * CHAINPLATE_X, DECK_Y, CHAINPLATE_Z);
    const material = new THREE.MeshStandardMaterial({ color: COLORS.slack, roughness: 0.4, metalness: 0.3 });
    const wire = rod(a, mastPoint(I * SHROUD_TOP), WIRE_R, material);
    const unit = rod(a, mastPoint(I * SHROUD_TOP), 0.11, materials.unit);
    const div = document.createElement('div');
    div.className = 'load-label';
    const label = new CSS2DObject(div);
    heelGroup.add(wire, unit, label);
    shrouds[side] = { a, sx, material, wire, unit, label, div };
  }

  // Havnescenen: skygge av masten i startposisjonen og målepil fra skyggen til mastetoppen
  const ghostTop = mastPoint(I, MAST_RAKE_BASE);
  // litt tynnere enn masten, så skyggen bare synes der masten ikke står
  const ghost = rod(mastFoot, ghostTop.clone().setY(ghostTop.y - 0.004), MAST_R * 0.96, materials.ghost, 16);
  const arrow = new THREE.Group();
  const arrowShaft = rod(V(0, 0, 0), V(0, 0, 1), 0.005, materials.arrow, 8);
  const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.04, 16), materials.arrow);
  const arrowTick = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.06, 0.008), materials.arrow);
  arrowTick.position.copy(ghostTop).setY(ghostTop.y + ARROW_ABOVE);
  arrow.add(arrowShaft, arrowHead, arrowTick);
  ghost.visible = arrow.visible = false;
  heelGroup.add(ghost, arrow);

  // Lupen: eget lerret med et ortografisk kamera rett på mastetoppen fra styrbord,
  // en strek fra lupen til mastetoppen og et tall for hvor langt toppen har flyttet seg
  const loupeWrap = document.createElement('div');
  loupeWrap.className = 'loupe-wrap';
  loupeWrap.hidden = true;
  loupeWrap.innerHTML = '<div class="loupe"></div><p class="loupe-text"><span data-i18n="loupe.title"></span><b></b></p>';
  translateDom(loupeWrap);
  const loupeRenderer = new THREE.WebGLRenderer({ antialias: true });
  loupeRenderer.setPixelRatio(mobile ? 1 : Math.min(window.devicePixelRatio, 2));
  loupeRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  loupeWrap.querySelector('.loupe').appendChild(loupeRenderer.domElement);
  const loupeValue = loupeWrap.querySelector('.loupe-text b');
  const svgNS = 'http://www.w3.org/2000/svg';
  const leader = document.createElementNS(svgNS, 'svg');
  leader.classList.add('loupe-leader');
  const leaderLine = document.createElementNS(svgNS, 'line');
  const leaderRing = document.createElementNS(svgNS, 'circle');
  leaderRing.setAttribute('r', mobile ? 8 : 12);
  leader.append(leaderLine, leaderRing);
  leader.style.display = 'none';
  container.append(leader, loupeWrap);
  const loupeCamera = new THREE.OrthographicCamera(-LOUPE_HALF, LOUPE_HALF, LOUPE_HALF, -LOUPE_HALF, 1, 80);
  const loupeSky = new THREE.Color(0x3a70a6);       // ensfarget himmel bak mastetoppen
  function resizeLoupe() {
    const size = loupeWrap.querySelector('.loupe').clientWidth;
    if (size) loupeRenderer.setSize(size, size);
  }

  // Stagene, vantene og forseilet følger mastetoppen
  function updateRig() {
    const top = mastPoint(I);
    const shroudTop = mastPoint(I * SHROUD_TOP);
    for (const s of Object.values(shrouds)) {
      setRod(s.wire, s.a, shroudTop);
      const dir = shroudTop.clone().sub(s.a).normalize();
      setRod(s.unit, s.a.clone().addScaledVector(dir, UNIT_POS - 0.3), s.a.clone().addScaledVector(dir, UNIT_POS + 0.3));
      s.label.position.copy(s.a).lerp(shroudTop, 0.35).add(V(s.sx * 1.8, 0, 0));
    }
    setRod(forestay, bow, top);
    const dir = top.clone().sub(bow).normalize();
    setRod(forestayUnit, bow.clone().addScaledVector(dir, UNIT_POS - 0.3), bow.clone().addScaledVector(dir, UNIT_POS + 0.3));
    setRod(backstay, stern, top);
    // forseilet: halsen over markøren, toppen like under mastetoppen, skjøtehornet mot le
    const clew = V(Math.sin(state.swing) * 5.5, DECK_Y + 0.8, MAST_Z + 0.8);
    jibGeo.attributes.position.array.set([
      ...bow.clone().addScaledVector(dir, JIB_TACK).toArray(), ...top.clone().lerp(bow, 0.04).toArray(), ...clew.toArray()]);
    jibGeo.attributes.position.needsUpdate = true;
    jibGeo.computeVertexNormals();
    // målepilen fra skyggen til mastetoppen
    const y = ghostTop.y + ARROW_ABOVE;
    const shift = top.z - ghostTop.z;
    const sign = Math.sign(shift) || 1;
    const head = arrowHead.geometry.parameters.height;
    const tip = V(0, y, top.z);
    arrowHead.visible = Math.abs(shift) > head;
    arrowShaft.visible = Math.abs(shift) > 0.002;
    const shaftEnd = arrowHead.visible ? tip.clone().setZ(top.z - sign * head) : tip;
    setRod(arrowShaft, V(0, y, ghostTop.z), shaftEnd);
    arrowHead.position.copy(tip).setZ(top.z - sign * head / 2);
    arrowHead.quaternion.setFromUnitVectors(UP, V(0, 0, sign));
    const shiftMm = mastTopShift(P, state.rake);
    loupeValue.textContent = Math.abs(shiftMm) < 0.5 ? mm(0, 0)
      : `${mm(Math.abs(shiftMm), 0)} ${shiftMm > 0 ? t().loupe.aft : t().loupe.forward}`;
  }

  // Rake i grader akterover
  function setRake(deg) {
    state.rake = deg;
    mastGroup.rotation.x = THREE.MathUtils.degToRad(deg);
    updateRig();
  }

  // Krengning i grader; positiv = styrbord ned (vinden inn fra babord)
  function setHeel(deg) {
    state.heel = deg;
    heelGroup.rotation.z = -THREE.MathUtils.degToRad(deg);
    state.swing = THREE.MathUtils.degToRad(BOOM_SWING) * THREE.MathUtils.clamp(deg / 6, -1, 1);
    boom.rotation.y = state.swing;            // seilene står mot le
    updateRig();
  }

  // Kurs i grader om loddaksen (0 = baugen mot −Z, rett mot vinden)
  function setHeading(deg) {
    state.heading = deg;
    headingGroup.rotation.y = THREE.MathUtils.degToRad(deg);
  }

  // Last i lovarts- og levantet i kN. Lovart er babord når båten krenger mot styrbord.
  function setShroudLoads(windwardKN, leewardKN) {
    const windward = windwardSide(state.heel);
    const leeward = windward === 'port' ? 'starboard' : 'port';
    for (const [side, load] of [[windward, windwardKN], [leeward, leewardKN]]) {
      const color = loadColor(P, load);
      shrouds[side].material.color.copy(color);
      shrouds[side].div.textContent = kN(load);
      shrouds[side].div.style.setProperty('--load-color', `#${color.getHexString()}`);   // etiketten i vantets farge
    }
  }

  // Last i forstaget og akterstaget i kN (fargen som på vantene)
  function setStayLoads(forestayKN, backstayKN) {
    materials.forestay.color.copy(loadColor(P, forestayKN));
    materials.backstay.color.copy(loadColor(P, backstayKN));
  }

  // Slaget som ett tall fra 0 til 1: krenger DEMO_HEEL mot styrbord (vind fra babord),
  // snur gjennom vinden og krenger mot babord. Lastene følger krengningen.
  function setTack(p) {
    const heel = P.animation.DEMO_HEEL;
    const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * THREE.MathUtils.clamp(x, 0, 1));
    const heading = THREE.MathUtils.lerp(-TACK_HEADING, TACK_HEADING, ease((p - 0.1) / 0.8));
    const h = p < 0.5 ? heel * (1 - ease(p / 0.45)) : -heel * ease((p - 0.55) / 0.45);
    setHeading(heading);
    setHeel(h);
    setShroudLoads(...shroudLoads(P, h));
  }

  // I havn: rett opp, seilene nede, kamera fra siden, skygge, målepil og lupe på mastetoppen
  function setHarbour(on) {
    if (on === state.harbour) return;
    state.harbour = on;
    mainSail.visible = jib.visible = !on;
    ghost.visible = arrow.visible = on;
    loupeWrap.hidden = !on;
    leader.style.display = on ? '' : 'none';
    setLoadLabels(!on);
    if (on) {
      setHeading(0);
      setHeel(0);
      setShroudLoads(...shroudLoads(P, 0));
      resizeLoupe();
    }
    setFrameShift(shift.x, shift.y);
  }

  // Flytter bildet dx, dy piksler (bort fra tekstboksen)
  const shift = { x: 0, y: 0 };
  function setFrameShift(dx, dy) {
    shift.x = dx;
    shift.y = dy;
    const view = CAMERAS[state.harbour ? 'harbour' : 'sail'];
    camera.position.copy(view.position);
    camera.lookAt(view.target);
    const w = container.clientWidth, h = container.clientHeight;
    camera.zoom = Math.min(1, (w / h) * view.fit);    // smale skjermer: zoom ut så hele riggen synes
    camera.setViewOffset(w, h, -dx, -dy, w, h);
  }

  function setLoadLabels(on) {
    for (const s of Object.values(shrouds)) s.label.visible = on;   // CSS2DRenderer styrer display selv
  }

  // Lupen og streken fra lupen til mastetoppen
  const topWorld = new THREE.Vector3();
  function renderLoupe() {
    heelGroup.localToWorld(topWorld.copy(ghostTop));
    loupeCamera.position.set(topWorld.x + 40, topWorld.y + 0.05, topWorld.z);
    loupeCamera.lookAt(topWorld.x, topWorld.y + 0.05, topWorld.z);
    const sky = scene.background;
    scene.background = loupeSky;
    loupeRenderer.render(scene, loupeCamera);
    scene.background = sky;

    const p = topWorld.project(camera);
    const w = container.clientWidth, h = container.clientHeight;
    const px = (p.x + 1) / 2 * w, py = (1 - p.y) / 2 * h;
    const box = loupeWrap.querySelector('.loupe').getBoundingClientRect();
    const frame = container.getBoundingClientRect();
    const cx = box.left - frame.left + box.width / 2, cy = box.top - frame.top + box.height / 2;
    const d = Math.hypot(px - cx, py - cy) || 1;
    const ux = (px - cx) / d, uy = (py - cy) / d;
    const ring = +leaderRing.getAttribute('r');
    leaderLine.setAttribute('x1', cx + ux * box.width / 2);
    leaderLine.setAttribute('y1', cy + uy * box.width / 2);
    leaderLine.setAttribute('x2', px - ux * ring);
    leaderLine.setAttribute('y2', py - uy * ring);
    leaderRing.setAttribute('cx', px);
    leaderRing.setAttribute('cy', py);
  }

  const clock = new THREE.Clock();
  function frame() {
    const t = clock.getElapsedTime();
    const p = seaGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = seaBase[3 * i], z = seaBase[3 * i + 2];
      p.setY(i, WAVE_HEIGHT * (Math.sin(0.35 * x + 0.9 * t) + Math.sin(0.27 * z - 0.7 * t + 1.3 * Math.sin(0.05 * x))));
    }
    p.needsUpdate = true;
    seaGeo.computeVertexNormals();
    headingGroup.position.y = 0.06 * Math.sin(0.8 * t);     // båten gynger litt
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
    if (state.harbour) renderLoupe();
  }
  const start = () => renderer.setAnimationLoop(frame);
  const stop = () => renderer.setAnimationLoop(null);

  window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    renderer.setSize(container.clientWidth, container.clientHeight);
    labelRenderer.setSize(container.clientWidth, container.clientHeight);
    setFrameShift(shift.x, shift.y);
    resizeLoupe();
  });

  setRake(MAST_RAKE_BASE);
  setHeel(0);
  setHeading(0);
  setShroudLoads(...shroudLoads(P, 0));
  setStayLoads(P.rig.FORESTAY_PRETENSION, P.rig.BACKSTAY_PRETENSION);
  start();
  let running = true;
  const setRunning = (on) => {
    if (on !== running) (on ? start : stop)();
    running = on;
  };
  return {
    setHeel, setHeading, setShroudLoads, setStayLoads, setTack, setRake, setHarbour, setLoadLabels,
    setFrameShift, setRunning, state, camera, scene, renderer,
  };
}
