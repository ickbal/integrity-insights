import * as THREE from '../vendor/three.module.min.mjs';
import { wrapperMesh, studioReflection } from './evidence-scene.mjs';

export function mountSignalShot(host, state) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.environment = studioReflection();
  const camera = new THREE.OrthographicCamera(-4, 4, 3, -3, .1, 30);
  const look = new THREE.Vector3(0, 1.55, 0);
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#9ee7ce', roughness: .16, metalness: .15,
    transparent: true, opacity: .21, depthWrite: false,
  });
  const edge = new THREE.LineBasicMaterial({ color: '#b3e9dc', transparent: true, opacity: .66 });
  const trim = new THREE.MeshStandardMaterial({ color: '#315a5e', roughness: .38, metalness: .3 });
  const slot = new THREE.MeshStandardMaterial({ color: '#0e262b', roughness: .7 });
  const box = new THREE.Group();
  function panel(w, h, d, x, y, z, material = glass, edges = true) {
    const geometry = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    if (edges) mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry), edge));
    box.add(mesh);
  }
  panel(4.15, .105, 2.6, 0, .055, 0, trim);
  panel(4.12, 1.28, .046, 0, .71, 1.27);
  panel(4.12, 1.28, .046, 0, .71, -1.27);
  panel(.046, 1.28, 2.53, -2.04, .71, 0);
  panel(.046, 1.28, 2.53, 2.04, .71, 0);
  panel(4.2, .09, 2.62, 0, 1.39, 0);
  panel(2.6, .015, .215, 0, 1.447, -.19, slot, false);
  const slipMaterial = new THREE.MeshStandardMaterial({color: '#e4e2be', roughness: .95});
  panel(1.4, .025, .77, .7, .12, .15, slipMaterial, false);
  box.children.at(-1).rotation.y = -.28;
  panel(1.1, .025, .63, -.68, .15, -.3, slipMaterial, false);
  box.children.at(-1).rotation.y = .36;

  const sweet = wrapperMesh();
  sweet.scale.setScalar(.72);
  const key = new THREE.DirectionalLight('#e0fff0', 3.5);
  key.position.set(-4, 4, 2);
  const rim = new THREE.DirectionalLight('#92d8d9', 1.9);
  rim.position.set(2, 3, -4);
  scene.add(box, sweet, key, rim, new THREE.HemisphereLight('#d9f5ec', '#145466', 1.35));
  let lost = false;
  let time = 0;
  function draw(ms) {
    time = ms;
    if (lost) return;
    const p = THREE.MathUtils.clamp(ms / 2000, 0, 1);
    const ease = 1 - (1 - p) ** 2.2;
    sweet.position.set(1.45 - 1.6 * ease, 2.68 - .85 * ease + .12 * Math.sin(p * Math.PI), .16 - .46 * ease);
    sweet.rotation.set(.42 + 1.7 * ease, -.58 + .68 * ease, .19 - .26 * ease);
    camera.position.set(4.1 - .55 * ease, 4.2, 7.4 + .4 * ease);
    camera.lookAt(look);
    renderer.render(scene, camera);
  }
  function resize() {
    if (lost || !host.clientWidth || !host.clientHeight) return;
    const {clientWidth: w, clientHeight: h} = host;
    const ratio = w / h;
    const half = Math.max(2.15, 2.95 / ratio);
    camera.left = -half * ratio;
    camera.right = half * ratio;
    camera.top = half;
    camera.bottom = -half;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    draw(time);
    state(true);
  }
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lost = true;
    state(false);
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => { lost = false; resize(); });
  host.append(renderer.domElement);
  new ResizeObserver(resize).observe(host);
  resize();
  return { draw };
}
