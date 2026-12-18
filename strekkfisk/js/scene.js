// Felles 3D-scene: renderer, lys, kamera og modellen med materialer etter delnavn.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const DRACO_PATH = 'https://cdn.jsdelivr.net/npm/three@0.186.1/examples/jsm/libs/draco/gltf/';
// Bakgrunnen er en CSS-gradient bak et gjennomsiktig canvas (se #viewer i style.css)
const RIM_COLOR = 0x9fd4ff;     // svakt kaldt kantlys bakfra

// Kameraretning som i figur 1: asimut fra +X mot +Y og høyde, i grader (Z opp i modellen)
const VIEW_AZIMUTH = 40;
const VIEW_ELEVATION = 25;
const FOCUS_IGNORE = new Set(['swage_ref', 'winch_handle']);   // lange referansedeler

const STYLES = {
  bronze:    { color: 0xb8814a, metalness: 1.0, roughness: 0.32 },
  steel:     { color: 0xc8cbd0, metalness: 1.0, roughness: 0.38 },
  housing:   { color: 0xe9eaeb, metalness: 0.0, roughness: 0.45 },
  motor:     { color: 0x1c1c1f, metalness: 0.3, roughness: 0.5 },
  rubber:    { color: 0x222326, metalness: 0.0, roughness: 0.8 },
  pcb:       { color: 0x1e6b3c, metalness: 0.1, roughness: 0.5 },
  sensor:    { color: 0xd9a521, metalness: 0.3, roughness: 0.4 },
  magnet:    { color: 0x3b3e44, metalness: 0.5, roughness: 0.5 },
  led:       { color: 0x9fd8ff, metalness: 0.0, roughness: 0.2, emissive: 0x2a6f99 },
  reference: { color: 0x8c8f94, metalness: 0.4, roughness: 0.55 },
};

const PART_STYLE = {
  barrel: 'bronze',
  lower_stem: 'steel', clevis_pin: 'steel', gear_ring: 'steel', pinion: 'steel',
  drive_shaft: 'steel', winch_socket: 'steel', clutch_sleeve: 'steel',
  housing_left: 'housing', housing_right: 'housing',
  gearmotor: 'motor', socket_cap: 'rubber', clutch_knob: 'rubber',
  pcb: 'pcb', strain_gauges: 'sensor', encoder_ring: 'magnet', led_window: 'led',
  swage_ref: 'reference', winch_handle: 'reference',
};

// mobile: lavere oppløsning og ingen skygger
export async function createViewer(container, { mobile = false, modelUrl = 'models/strekkfisk.glb' } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: !mobile, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(mobile ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.7;            // refleksjoner i bronse og stål

  const camera = new THREE.PerspectiveCamera(30, container.clientWidth / container.clientHeight, 0.01, 20);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;

  // Modellen: rotnoden «strekkfisk» står i Y opp og meter, barna i Z opp
  const draco = new DRACOLoader().setDecoderPath(DRACO_PATH);
  const gltf = await new GLTFLoader().setDRACOLoader(draco).loadAsync(modelUrl);
  scene.add(gltf.scene);
  const root = gltf.scene.getObjectByName('strekkfisk');
  const parts = {};
  for (const node of root.children) {
    parts[node.name] = node;
    const material = new THREE.MeshStandardMaterial({
      ...STYLES[PART_STYLE[node.name] ?? 'reference'],
      side: THREE.DoubleSide,
    });
    node.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.material = material;
      obj.castShadow = true;
      obj.receiveShadow = true;
    });
  }

  // Midten og størrelsen av enheten, uten swagen og vinsjhåndtaket
  const box = new THREE.Box3();
  for (const [name, node] of Object.entries(parts)) {
    if (!FOCUS_IGNORE.has(name)) box.expandByObject(node);
  }
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3()).length();

  // Retningslys med myke skygger, og en skyggeflate under enheten
  const sun = new THREE.DirectionalLight(0xffffff, 2.8);
  sun.position.copy(center).add(new THREE.Vector3(1.0, 1.3, -0.15).multiplyScalar(size));
  sun.target.position.copy(center);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 4;
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.002;
  Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 0.01, far: 4 * size });
  scene.add(sun, sun.target);

  // Kantlys bakfra som følger kameraet, så modellen skilles fra den mørke bakgrunnen
  const rim = new THREE.DirectionalLight(RIM_COLOR, 2.2);
  rim.position.set(-0.6, 0.8, -3);           // i kameraets rom: bak modellen, litt over
  rim.target.position.set(0, 0, 0);
  camera.add(rim, rim.target);
  scene.add(camera);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(4 * size, 4 * size),
    new THREE.ShadowMaterial({ opacity: 0.08 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(center.x, box.min.y - 0.02, center.z);
  floor.receiveShadow = true;
  scene.add(floor);

  // Kameraposisjon fra asimut (fra +X mot +Y) og høyde i grader, som i scripts/figures.py.
  // Z opp i modellen = Y opp i scenen. zoom > 1 går nærmere.
  function cameraFor(azimuth, elevation, zoom = 1, target = center) {
    const az = THREE.MathUtils.degToRad(azimuth);
    const el = THREE.MathUtils.degToRad(elevation);
    const dir = new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), -Math.cos(el) * Math.sin(az));
    // smale skjermer (mobil): bredden begrenser, ikke høyden
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * Math.min(1, camera.aspect / 0.75);
    const distance = size / (2 * tanHalf) * 1.25 / zoom;
    return { position: target.clone().addScaledVector(dir, distance), target: target.clone() };
  }
  // Midten av delene slik de står nå (f.eks. eksplodert), uten de lange referansedelene
  function currentCenter() {
    const b = new THREE.Box3();
    for (const [name, node] of Object.entries(parts)) {
      if (!FOCUS_IGNORE.has(name) && node.visible) b.expandByObject(node);
    }
    return b.getCenter(new THREE.Vector3());
  }
  function setView(azimuth, elevation, zoom = 1, target = center) {
    const view = cameraFor(azimuth, elevation, zoom, target);
    camera.position.copy(view.position);
    controls.target.copy(view.target);
    controls.update();
  }
  setView(VIEW_AZIMUTH, VIEW_ELEVATION);   // som figur 1

  // Flytter bildet dx, dy piksler (f.eks. bort fra tekstboksen) uten å flytte kameraet
  const shift = { x: 0, y: 0 };
  function applyShift() {
    const w = container.clientWidth, h = container.clientHeight;
    camera.setViewOffset(w, h, -shift.x, -shift.y, w, h);
  }
  function setFrameShift(dx, dy) {
    shift.x = dx;
    shift.y = dy;
    applyShift();
  }

  window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    renderer.setSize(container.clientWidth, container.clientHeight);
    applyShift();
  });

  const onFrame = [];
  renderer.setAnimationLoop(() => {
    controls.update();
    for (const fn of onFrame) fn();
    renderer.render(scene, camera);
  });

  return { renderer, scene, camera, controls, root, parts, center, size, floor, onFrame, cameraFor, setView, currentCenter, setFrameShift };
}
