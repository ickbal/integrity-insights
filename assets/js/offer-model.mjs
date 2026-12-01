import * as THREE from '../vendor/three.module.min.mjs';
import { wrapperMesh, studioReflection } from './evidence-scene.mjs?v=offer-motion';

const frames = {
  offer: [[-.95, -.6, -.2], [.36, 1.4, -.16], [.23, .3, -.2]],
  accept: [[.23, .3, -.2], [-.54, .95, -.37], [.12, -.35, -.23]],
  decline: [[.23, .3, -.2], [.87, -.78, .22], [.42, -.2, .07]],
};

export function mountOffer(host, reducedMotion, setReady) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene();
  scene.environment = studioReflection();
  const candy = wrapperMesh();
  const camera = new THREE.OrthographicCamera(-3, 3, 1.5, -1.5, .1, 25);
  camera.position.set(.2, 4.3, 7); camera.lookAt(0, 0, 0);
  const key = new THREE.DirectionalLight('#ffe2b3', 3.25);
  key.position.set(-3, 6, 4);
  const rim = new THREE.DirectionalLight('#e1b9ff', 2.1);
  rim.position.set(2, 2, -4);
  scene.add(candy, key, rim, new THREE.HemisphereLight('#efe3ff', '#8c4b63', 1.25));

  let frame = 0;
  let lost = false;
  function draw(pose) {
    if (lost) return;
    candy.rotation.set(pose[1], pose[0], pose[2]);
    renderer.render(scene, camera);
  }
  function resize() {
    if (lost) return;
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    const aspect = width / height;
    const half = Math.max(2.12, aspect * .82);
    camera.left = -half; camera.right = half;
    camera.top = half / aspect; camera.bottom = -half / aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    renderer.render(scene, camera);
    setReady(true);
  }
  function play(beat = 'offer', origin = performance.now()) {
    cancelAnimationFrame(frame);
    const [first, turn, settle] = frames[beat];
    const duration = beat === 'offer' ? 1350 : 790;
    const tick = (now) => {
      if (lost) return;
      const t = reducedMotion.matches ? 1 : THREE.MathUtils.clamp((now - origin) / duration, 0, 1);
      const leg = Math.min(t * 2, 2);
      const start = leg < 1 ? first : turn;
      const end = leg < 1 ? turn : settle;
      const ease = leg < 1 ? Math.sin(leg * Math.PI / 2) : 1 - (2 - leg) ** 3;
      draw(start.map((value, i) => THREE.MathUtils.lerp(value, end[i], ease)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    tick(performance.now());
  }

  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lost = true;
    cancelAnimationFrame(frame);
    setReady(false);
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => { lost = false; resize(); });
  host.append(renderer.domElement);
  candy.rotation.set(.3, .23, -.2);
  new ResizeObserver(resize).observe(host);
  resize();
  return { play };
}
