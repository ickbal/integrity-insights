import * as THREE from '../vendor/three.module.min.mjs';

const paper = '#ecdbb4';
const ink = '#26304b';

function printed(kind) {
  const tile = document.createElement('canvas');
  tile.width = 768;
  tile.height = kind === 'gift' ? 448 : 576;
  const ctx = tile.getContext('2d');
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, tile.width, tile.height);
  ctx.fillStyle = '#977647';
  let seed = 91;
  for (let i = 0; i < 30000; i++) {
    seed = (1664525 * seed + 1013904223) >>> 0;
    const x = seed % tile.width;
    seed = (1664525 * seed + 1013904223) >>> 0;
    ctx.globalAlpha = (seed % 7) / 80;
    ctx.fillRect(x, (seed >>> 8) % tile.height, 2, 1);
  }
  ctx.globalAlpha = 1;
  const text = (value, x, y, font, color = ink) => {
    ctx.fillStyle = color; ctx.font = font; ctx.fillText(value, x, y);
  };
  const line = (points, color, width = 2) => {
    ctx.beginPath(); ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  };
  if (kind === 'gift') {
    const fold = ctx.createLinearGradient(0, 0, 0, 300);
    fold.addColorStop(0, '#f1dfb8'); fold.addColorStop(1, '#ffedc9');
    ctx.fillStyle = fold;
    ctx.beginPath(); ctx.moveTo(10, 10); ctx.lineTo(758, 10); ctx.lineTo(423, 265);
    ctx.quadraticCurveTo(384, 300, 341, 265); ctx.closePath(); ctx.fill();
    line([[10, 13], [384, 290], [758, 13]], '#a28a65');
    line([[8, 439], [250, 192]], '#bba47e'); line([[760, 439], [513, 192]], '#bba47e');
    text('GIFT', 68, 374, 'bold 61px Georgia');
    line([[67, 389], [255, 389]], '#a98e63');
  } else if (kind === 'vote') {
    text('Campus election', 49, 105, 'bold 64px Georgia');
    line([[50, 135], [720, 135]], ink, 4);
    text('BALLOT', 50, 190, 'bold 24px sans-serif');
    for (const [row, label] of ['Candidate A', 'Candidate B'].entries()) {
      const y = 248 + row * 118;
      ctx.strokeStyle = ink; ctx.lineWidth = 3; ctx.strokeRect(58, y, 54, 54);
      text(label, 148, y + 40, '42px Georgia');
      line([[50, y + 85], [717, y + 85]], '#bba47e');
    }
    line([[67, 267], [80, 289], [109, 247]], '#754b76', 11);
  } else {
    ctx.fillStyle = '#7b302b'; ctx.fillRect(43, 47, 682, 116);
    text('BREAKING NEWS', 72, 125, 'bold 62px sans-serif', '#f8ead3');
    text('Campus election', 50, 238, 'bold 65px Georgia');
    text('University finds evidence', 50, 312, '45px Georgia');
    text('of misuse of power', 50, 368, '45px Georgia');
    for (let i = 0; i < 4; i++) line([[51, 427 + 28 * i], [690 - (i % 2) * 190, 427 + 28 * i]], '#bba47e', 3);
  }
  const texture = new THREE.CanvasTexture(tile);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function documentProp(kind, w, h) {
  const prop = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, .042, h), new THREE.MeshStandardMaterial({ color: '#d5be94', roughness: .85 }));
  base.castShadow = true;
  base.receiveShadow = true;
  prop.add(base);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: printed(kind), roughness: .72 }));
  face.rotation.x = -Math.PI / 2;
  face.position.y = .022;
  face.receiveShadow = true;
  prop.add(face);
  return prop;
}

export function wrapperMesh() {
  // Rings pinch at the neck and flare into twisted, pleated foil at both ends.
  const rings = [[-1.76, .39], [-1.66, .38], [-1.45, .32], [-1.21, .18], [-1.12, .16], [-.97, .35], [-.78, .47], [-.36, .49], [0, .49], [.38, .49], [.8, .47], [.99, .34], [1.13, .16], [1.22, .18], [1.47, .33], [1.67, .38], [1.76, .39]];
  const radial = 64;
  const positions = [], colors = [], triangles = [];
  const plum = new THREE.Color('#91549e');
  const gold = new THREE.Color('#e4ba75');
  for (const [row, [x, r]] of rings.entries()) {
    const flare = Math.abs(x) > 1.1;
    for (let col = 0; col <= radial; col++) {
      const t = 2 * Math.PI * col / radial;
      const twist = t + x * (flare ? .82 : .38) + .17 * Math.sin(x * 2.5);
      const crease = 1 + Math.sin(t * 8 + row * .7) * (flare ? .28 : .09)
        + Math.cos(t * 15 + x * 4.4) * .046 + .045 * Math.sin(3 * t - row * .87);
      const longer = x < 0 ? 1 : .84;
      const y = Math.cos(twist) * r * crease * (flare ? .52 : .77) + .035 * Math.sin(row * .75);
      const z = Math.sin(twist) * r * crease + .05 * Math.sin(x * 1.3);
      positions.push(x * (flare ? longer : 1) + (flare ? .072 * Math.cos(t * 7) : .022 * Math.sin(t * 3)), y, z);
      const c = (Math.abs(x) > .94 && Math.abs(x) < 1.08 ? gold : plum).clone().multiplyScalar(.82 + .2 * Math.cos(5 * t + row * .17));
      colors.push(c.r, c.g, c.b);
      if (row < rings.length - 1 && col < radial) {
        const a = row * (radial + 1) + col, b = a + radial + 1;
        triangles.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(triangles); geo.computeVertexNormals();
  const foil = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .27, metalness: .63, envMapIntensity: 1.25, side: THREE.DoubleSide }));
  foil.castShadow = true;
  const candy = new THREE.Group(); candy.add(foil);
  return candy;
}

export function studioReflection() {
  const tile = document.createElement('canvas');
  tile.width = 512; tile.height = 256;
  const ctx = tile.getContext('2d');
  ctx.fillStyle = '#29213e'; ctx.fillRect(0, 0, 512, 256);
  for (const [x, y, radius, center] of [[125, 73, 94, '#fff0d7'], [355, 90, 79, '#bdccff']]) {
    const light = ctx.createRadialGradient(x, y, 14, x, y, radius);
    light.addColorStop(0, center); light.addColorStop(1, '#29213e00');
    ctx.fillStyle = light; ctx.fillRect(0, 0, 512, 256);
  }
  const texture = new THREE.CanvasTexture(tile);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.mapping = THREE.EquirectangularReflectionMapping;
  return texture;
}

const poses = [
  { gift: [0, .024, .03, .24], ballot: [4.6, -.17, -.2, -.35], news: [-5.5, -.2, -.2, .28], candy: [-.12, .45, -.17, .48] },
  { gift: [-3.35, .024, -.9, .42], ballot: [.38, .052, .03, -.19], news: [-5.5, -.2, -.2, .28], candy: [.33, .42, .84, -.26] },
  { gift: [-4.8, -.19, -.6, .34], ballot: [3.24, .025, -.73, -.33], news: [-.25, .085, .11, .17], candy: [.87, .42, 1.24, -.57] },
];

export function createEvidence(host, motion, contextLost, { centered = false, contextRestored = () => {} } = {}) {
  const renderer = new THREE.WebGLRenderer({ alpha: false, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
  renderer.setClearColor('#202951');
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    lost = true;
    contextLost();
  });
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    lost = false;
    render();
    host.parentElement.closest('[data-evidence]')?.classList.add('scene-ready');
    contextRestored();
  });
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.environment = studioReflection();
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 60);
  let yaw = .43;
  let wide = false;
  let distance = 7.2;
  let lost = false;
  let frame = 0;
  let active = 0;
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(45, 45), new THREE.MeshStandardMaterial({ color: '#354783', roughness: .89, envMapIntensity: .38 }));
  deck.rotation.x = -Math.PI / 2; deck.position.y = -.035; deck.receiveShadow = true;
  scene.add(deck, new THREE.HemisphereLight('#c6cfff', '#4a3355', 1.22));
  const lamp = new THREE.SpotLight('#ffeac9', 120, 20, .82, .74, 2);
  lamp.position.set(-2.8, 6.9, 3.1);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.bias = -.0003;
  lamp.shadow.normalBias = .01;
  scene.add(lamp);
  const rim = new THREE.DirectionalLight('#cbd5ff', 1.7);
  rim.position.set(3, 3.4, -4.2); scene.add(rim);

  const props = {
    gift: documentProp('gift', 4.8, 2.7),
    ballot: documentProp('vote', 4.1, 3.05),
    news: documentProp('news', 4.75, 3.58),
    candy: wrapperMesh(),
  };
  scene.add(...Object.values(props));

  function render() {
    if (lost) return;
    const x = Math.sin(yaw), z = Math.cos(yaw);
    const side = wide ? -.69 * (1.5 + camera.aspect) : 0;
    const target = new THREE.Vector3(side * z, wide ? 1.15 : .16, -side * x);
    camera.position.copy(target).add(new THREE.Vector3(x * distance, distance * .71, z * distance));
    camera.lookAt(target);
    renderer.render(scene, camera);
  }

  new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (!width || !height) return;
    camera.aspect = width / height;
    wide = !centered && matchMedia('(min-width: 49.001rem)').matches;
    distance = wide ? 7.4 : Math.max(6.25, 8.65 / camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  }).observe(host);

  function select(stage, immediate = false) {
    const pose = poses[stage];
    if (!pose) return;
    active = stage;
    cancelAnimationFrame(frame);
    const start = Object.fromEntries(Object.entries(props).map(([name, mesh]) => [name, [mesh.position.x, mesh.position.y, mesh.position.z, mesh.rotation.y]]));
    const duration = immediate || motion.matches ? 0 : 790;
    const time = performance.now();
    const step = (now) => {
      const progress = duration ? Math.min(1, (now - time) / duration) : 1;
      const e = 1 - (1 - progress) ** 3;
      const roll = duration ? Math.sin(Math.PI * progress) : 0;
      for (const [name, mesh] of Object.entries(props)) {
        const values = start[name].map((v, i) => THREE.MathUtils.lerp(v, pose[name][i], e));
        mesh.position.set(values[0], values[1] + (name === 'candy' ? .37 * roll : 0), values[2]);
        mesh.rotation.y = values[3];
        if (name === 'candy') mesh.rotation.x = roll * .62;
      }
      render();
      if (progress < 1 && !lost) frame = requestAnimationFrame(step);
    };
    step(time);
  }
  motion.addEventListener('change', () => select(active, true));

  let pointer;
  host.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    pointer = event.clientX;
    host.setPointerCapture(event.pointerId);
  });
  host.addEventListener('pointermove', (event) => {
    if (pointer === undefined) return;
    yaw = THREE.MathUtils.clamp(yaw - (event.clientX - pointer) * .009, -.72, 1.2);
    pointer = event.clientX;
    render();
  });
  host.addEventListener('lostpointercapture', () => { pointer = undefined; });
  function turn() {
    cancelAnimationFrame(frame);
    const from = yaw, to = yaw > .6 ? -.34 : 1.03;
    const start = performance.now();
    const step = (now) => {
      const progress = motion.matches ? 1 : Math.min(1, (now - start) / 560);
      yaw = THREE.MathUtils.lerp(from, to, 1 - (1 - progress) ** 3);
      render();
      if (progress < 1 && !lost) frame = requestAnimationFrame(step);
    };
    step(start);
  }
  return { select, turn };
}
