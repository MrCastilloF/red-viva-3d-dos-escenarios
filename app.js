import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BOM, TOTALES, SERVICIOS, NOTAS, ESCENARIOS, ESCENARIO_POR_ID, LEYENDA } from './datos.js';

/* ==========================================================================
   RED VIVA · TOPOLOGÍA 3D EN DOS ESCENARIOS
   Los datos viven en datos.js. Esta capa solo dibuja y hace interactiva la red.
   ========================================================================== */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pad2 = n => String(n).padStart(2, '0');
const escapeHtml = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const COLOR = { ink: 0x271d17, paper: 0xf1e9db, raised: 0xfbf6ec, sand: 0xeadcc8, coral: 0xb64c2e, coralSoft: 0x8f3a22, ochre: 0xaa7b2c };

const state = {
  ready: false,
  scenarioId: 'a',
  step: 0,
  selectedNode: null,
  playing: false
};

const viewport = $('#viewport');
const canvas = $('#scene');
const labelsEl = $('#labels');
const timelineEl = $('#timeline');
const storyPanel = $('#storyPanel');
const scopePanel = $('#scopePanel');

let renderer, scene, camera, controls;
let current = null;
const worlds = {};
let cameraAnim = null;
let tourStepStart = 0;
let tourNextAt = 0;
const TOUR_STEP_MS = 7800;
let lastFrame = performance.now();
let fpsFrameCount = 0, fpsLastTime = performance.now(), fps = 60;
let lastFitWidth = 0;

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let pointerDown = null;

/* --------------------------------------------------------------------------
   Tipos, tamaños y paleta de la maqueta
   -------------------------------------------------------------------------- */
const TYPE_INFO = {
  isp: { etiqueta: 'Servicio externo', w: 2.0, h: 1.0, d: 1.0, offY: 1.38 },
  fortigate: { etiqueta: 'Perímetro · FortiGate', w: 2.62, h: 0.88, d: 0.55, offY: 0.82 },
  core: { etiqueta: 'Núcleo · FortiSwitch', w: 2.38, h: 0.80, d: 0.50, offY: 0.75 },
  access: { etiqueta: 'Acceso · FortiSwitch', w: 2.18, h: 0.74, d: 0.48, offY: 0.69 },
  poe: { etiqueta: 'Acceso PoE · FortiSwitch', w: 2.30, h: 0.78, d: 0.50, offY: 0.72 },
  border: { etiqueta: 'Borde · FortiSwitch', w: 2.18, h: 0.74, d: 0.48, offY: 0.69 },
  ap: { etiqueta: 'Wi‑Fi · FortiAP', w: 0.62, h: 0.32, d: 0.62, offY: 0.45 }
};

const NODE_PALETTE = {
  fortigate: { accent: '#e18a64', body: '#3a1c15' },
  core: { accent: '#d1a45d', body: '#2e261b' },
  access: { accent: '#7eb2a1', body: '#223630' },
  poe: { accent: '#e07958', body: '#3c1b13' },
  border: { accent: '#9aab87', body: '#303a30' },
  isp: { accent: '#b88a50', body: '#f3e4cc' }
};

const EDGE_STYLE = {
  wan: { color: '#aa7b2c', speed: 0.15, width: 0.034, opacity: 0.82, dashed: false },
  fabric: { color: '#2d706c', speed: 0.125, width: 0.035, opacity: 0.76, dashed: false },
  ha: { color: '#9e5f2a', speed: 0.08, width: 0.024, opacity: 0.58, dashed: true },
  poe: { color: '#b64c2e', speed: 0.12, width: 0.038, opacity: 0.82, dashed: false },
  gpi: { color: '#9e5f2a', speed: 0.1, width: 0.026, opacity: 0.68, dashed: true }
};

function edgeStyle(tipo) {
  const e = EDGE_STYLE[tipo] || EDGE_STYLE.fabric;
  return { ...e, color: new THREE.Color(e.color) };
}

function tipoEtiqueta(tipo) {
  return TYPE_INFO[tipo]?.etiqueta || tipo;
}

function accentForNode(node, esc) {
  if (node.tipo === 'ap') {
    const link = esc.enlaces.find(e => e.b === node.id && e.tipo !== 'fabric');
    return link?.tipo === 'gpi' ? '#9e5f2a' : '#b64c2e';
  }
  return NODE_PALETTE[node.tipo]?.accent || '#b64c2e';
}

function bodyForNode(node) {
  return NODE_PALETTE[node.tipo]?.body || '#3a2a20';
}

/* --------------------------------------------------------------------------
   Three.js: render, luz, cámara
   -------------------------------------------------------------------------- */
function initThree() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', stencil: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.35 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.setClearColor(0x000000, 0);
  renderer.info.autoReset = false;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(32, 1, 0.1, 150);

  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.085;
  controls.enablePan = false;
  controls.rotateSpeed = 0.52;
  controls.zoomSpeed = 0.67;
  controls.minDistance = 8;
  controls.maxDistance = 58;
  controls.minPolarAngle = 0.24;
  controls.maxPolarAngle = 1.47;
  controls.minAzimuthAngle = -0.82;
  controls.maxAzimuthAngle = 0.82;
  controls.target.set(0, 3, 0);
  controls.addEventListener('start', () => {
    cameraAnim = null;
    if (state.playing) stopPlayback();
  });

  // Luz de estudio cálida: modelos de papel y tinta sobre una hoja de arena.
  scene.add(new THREE.HemisphereLight(0xfff8ec, 0x6c5038, 1.72));
  scene.add(new THREE.AmbientLight(0xffeedc, 0.36));
  const key = new THREE.DirectionalLight(0xfff2dd, 2.25); key.position.set(13, 22, 24); scene.add(key);
  const fill = new THREE.DirectionalLight(0x9bb7a3, 0.42); fill.position.set(-16, 8, 18); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xd37a55, 0.46); rim.position.set(-12, 15, -22); scene.add(rim);
  const top = new THREE.DirectionalLight(0xffcc9e, 0.38); top.position.set(0, 25, -4); scene.add(top);

  resizeRenderer();
  new ResizeObserver(resizeRenderer).observe(viewport);
  window.addEventListener('resize', resizeRenderer);
}

function resizeRenderer() {
  const w = viewport?.clientWidth || 1;
  const h = viewport?.clientHeight || 1;
  if (!renderer || w < 2 || h < 2) return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.35 : 1.75));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  if (state.ready && current && Math.abs(w - lastFitWidth) > 70) fitCurrentStep(true);
}

function cameraDirection() {
  const az = THREE.MathUtils.degToRad(14);
  const el = THREE.MathUtils.degToRad(12);
  return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
}

function fitCameraToNodes(nodes, instant = false) {
  if (!nodes.length) return;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const n of nodes) {
    const info = TYPE_INFO[n.tipo];
    const halfW = n.tipo === 'ap' ? 0.62 : (info.w / 2);
    const topPad = (info.offY || 0.6) + 0.28;
    const bottomPad = n.tipo === 'ap' ? 0.48 : (info.h / 2) + 0.2;
    minX = Math.min(minX, n.x - halfW); maxX = Math.max(maxX, n.x + halfW);
    minY = Math.min(minY, n.y - bottomPad); maxY = Math.max(maxY, n.y + topPad);
  }
  const compact = window.innerWidth <= 620;
  const padX = (nodes.length === current.esc.nodos.length ? 2.8 : 2.4) + (compact ? 1.1 : (window.innerWidth <= 1300 ? 0.7 : 0));
  const padY = nodes.length === current.esc.nodos.length ? 2.6 : 2.2;
  // En móvil, la etiqueta de escena ocupa la parte baja de la placa: reservamos ese aire.
  const upperY = maxY + (compact ? (window.innerWidth <= 350 ? 2.8 : 1.6) : 0);
  const lowerY = minY - (compact ? 3.0 : 0);
  const w = (maxX - minX) + padX;
  const h = (upperY - lowerY) + padY;
  const center = new THREE.Vector3((minX + maxX) / 2 + (current.esc.id === 'a' ? 0.27 : 0), (upperY + lowerY) / 2, 0.05);
  const vfov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const aspect = camera.aspect || 1;
  const fullMap = nodes.length === current.esc.nodos.length;
  const factor = current.esc.id === 'a' ? (fullMap ? 0.84 : 0.96) : 1.07;
  const extra = current.esc.id === 'b' ? 1.0 : 0.7;
  const dist = Math.max((h / 2) / vfov, (w / 2) / (vfov * aspect)) * factor + extra;
  const toPos = center.clone().add(cameraDirection().multiplyScalar(dist));
  moveCameraTo(center, toPos, instant);
  lastFitWidth = viewport?.clientWidth || 0;
}

function moveCameraTo(target, position, instant = false) {
  if (instant || reduceMotion.matches) {
    camera.position.copy(position); controls.target.copy(target); controls.update(); cameraAnim = null; return;
  }
  cameraAnim = {
    elapsed: 0, duration: 0.92,
    fromPos: camera.position.clone(), fromTarget: controls.target.clone(),
    toPos: position.clone(), toTarget: target.clone()
  };
}

function fitCurrentStep(instant = false) {
  if (!current) return;
  const foco = current.esc.pasos[state.step]?.foco || [];
  const nodes = foco.length ? current.esc.nodos.filter(n => foco.includes(n.id)) : current.esc.nodos;
  fitCameraToNodes(nodes, instant);
}

/* --------------------------------------------------------------------------
   Construcción de nodos: placas de hardware, APs y nubes
   -------------------------------------------------------------------------- */
let glowTexture = null;
function makeGlowTexture(size = 128) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.2, 'rgba(255,255,255,.9)');
  gr.addColorStop(.45, 'rgba(255,255,255,.35)'); gr.addColorStop(.8, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function glowSprite(color, size = 1.2, opacity = 0.16) {
  const mat = new THREE.SpriteMaterial({ map: glowTexture, color, transparent: true, opacity, depthWrite: false, blending: THREE.NormalBlending });
  const sprite = new THREE.Sprite(mat); sprite.scale.setScalar(size); sprite.renderOrder = 2; return sprite;
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

function makeFaceTexture(node, accent, body, info) {
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 200;
  const g = cv.getContext('2d');
  g.fillStyle = body; g.fillRect(0, 0, 640, 200);
  const grad = g.createLinearGradient(0, 0, 0, 200);
  grad.addColorStop(0, 'rgba(255,255,255,.105)'); grad.addColorStop(.45, 'rgba(255,255,255,.015)'); grad.addColorStop(1, 'rgba(0,0,0,.2)');
  g.fillStyle = grad; g.fillRect(0, 0, 640, 200);
  g.fillStyle = accent; g.fillRect(0, 0, 640, 8);
  g.fillStyle = '#fff2df';
  g.font = '700 37px "Bricolage Grotesque", "Segoe UI", sans-serif';
  g.fillText(node.nombre, 22, 48);
  g.fillStyle = accent; g.font = '600 16px "Atkinson Hyperlegible Next", "Segoe UI", sans-serif';
  g.fillText((node.subtitulo || info.etiqueta).toUpperCase(), 23, 74);
  // frontal estilizado: no es una ficha de puertos; es una pista visual.
  const cols = node.tipo === 'fortigate' ? 8 : node.tipo === 'core' ? 12 : 10;
  const pw = 26, ph = 15, gap = 5, x0 = 23, y0 = 95;
  for (let r = 0; r < 2; r++) for (let i = 0; i < cols; i++) {
    const x = x0 + i * (pw + gap), y = y0 + r * 26;
    g.fillStyle = 'rgba(8,5,4,.62)'; roundRect(g, x, y, pw, ph, 2); g.fill();
    g.strokeStyle = 'rgba(255,240,221,.23)'; g.lineWidth = 1; roundRect(g, x, y, pw, ph, 2); g.stroke();
    if (i % 4 === 0) { g.fillStyle = accent; g.fillRect(x + pw - 5, y + 3, 2, 2); }
  }
  const sfp = node.tipo === 'fortigate' ? 3 : 4;
  for (let i = 0; i < sfp; i++) {
    const x = 542 - (sfp - i) * 23, y = 111;
    g.fillStyle = 'rgba(8,5,4,.62)'; g.fillRect(x, y, 17, 25);
    g.strokeStyle = accent; g.globalAlpha = .8; g.strokeRect(x, y, 17, 25); g.globalAlpha = 1;
  }
  g.fillStyle = accent; g.fillRect(590, 39, 22, 4);
  g.fillStyle = 'rgba(255,243,226,.65)'; g.font = '600 12px "Cascadia Mono", Consolas, monospace';
  g.textAlign = 'right'; g.fillText('RED VIVA · TOPOLOGÍA 3D', 620, 184); g.textAlign = 'left';
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

function buildChassis(node, accentCss) {
  const info = TYPE_INFO[node.tipo];
  const accent = new THREE.Color(accentCss);
  const body = new THREE.Color(bodyForNode(node));
  const g = new THREE.Group(); g.position.set(node.x, node.y, node.z);
  const geo = new THREE.BoxGeometry(info.w, info.h, info.d);
  const bodyMat = new THREE.MeshStandardMaterial({ color: body, roughness: 0.44, metalness: 0.34 });
  const mesh = new THREE.Mesh(geo, bodyMat); g.add(mesh);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.62 }));
  g.add(edges);
  const faceW = info.w * 0.95, faceH = faceW / 3.2;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(faceW, faceH), new THREE.MeshBasicMaterial({ map: makeFaceTexture(node, accentCss, bodyForNode(node), info), transparent: true, toneMapped: false }));
  face.position.z = info.d / 2 + 0.006; g.add(face);
  return g;
}

function buildCloud(node, accentCss) {
  const g = new THREE.Group(); g.position.set(node.x, node.y, node.z);
  const accent = new THREE.Color(accentCss);
  const mat = new THREE.MeshStandardMaterial({ color: 0xf4e6d1, roughness: 0.74, metalness: 0.03, emissive: 0x8d623e, emissiveIntensity: 0.035 });
  const sphere = new THREE.SphereGeometry(1, 22, 14);
  const lobes = [[-0.74, -0.10, 0.08, 0.53], [0.70, -0.08, 0.06, 0.58], [-0.28, 0.23, 0.0, 0.70], [0.34, 0.25, 0.05, 0.63], [0.02, -0.26, 0.29, 0.72], [-0.50, -0.30, 0.21, 0.48]];
  for (const [x, y, z, r] of lobes) {
    const m = new THREE.Mesh(sphere, mat); m.position.set(x, y, z); m.scale.set(r * 1.1, r * 0.84, r); g.add(m);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.011, 6, 56), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.42, depthWrite: false }));
  ring.rotation.x = Math.PI / 2; ring.position.y = -0.29; g.add(ring);
  const halo = glowSprite(new THREE.Color('#d8a25f'), 3.5, 0.12); halo.position.y = -0.08; g.add(halo);
  return g;
}

function buildAP(node, accentCss) {
  const g = new THREE.Group(); g.position.set(node.x, node.y, node.z);
  const accent = new THREE.Color(accentCss);
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xf6ead7, roughness: 0.52, metalness: 0.06 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.18, roughness: 0.36, metalness: 0.18 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.1, 28), baseMat); g.add(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.032, 8, 36), accentMat); rim.rotation.x = Math.PI / 2; rim.position.y = 0.02; g.add(rim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.035, 24), accentMat); crown.position.y = 0.075; g.add(crown);
  const wave = new THREE.Mesh(new THREE.TorusGeometry(0.57, 0.014, 6, 44), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.22, depthWrite: false }));
  wave.rotation.x = Math.PI / 2; wave.position.y = 0.015; g.add(wave);
  const halo = glowSprite(accent, 1.45, 0.17); halo.position.y = 0.04; g.add(halo);
  g.userData.wave = wave; g.userData.halo = halo;
  return g;
}

function buildNode(node, esc) {
  const accentCss = accentForNode(node, esc);
  let g;
  if (node.tipo === 'isp') g = buildCloud(node, accentCss);
  else if (node.tipo === 'ap') g = buildAP(node, accentCss);
  else g = buildChassis(node, accentCss);
  if (node.sinEnlaces && esc.id === 'b') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.022, 6, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#b64c2e'), transparent: true, opacity: 0.52, depthWrite: false }));
    ring.position.z = 0.24; g.add(ring); g.userData.sinRing = ring;
  }
  if (node.id === 'poe' && esc.id === 'b') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.024, 6, 52), new THREE.MeshBasicMaterial({ color: new THREE.Color('#b64c2e'), transparent: true, opacity: 0.48, depthWrite: false }));
    ring.position.z = 0.1; g.add(ring); g.userData.riskRing = ring;
  }
  return g;
}

/* --------------------------------------------------------------------------
   Enlaces: curvas, tubos, guiones y partículas
   -------------------------------------------------------------------------- */
function rectAnchor(def, other) {
  const info = TYPE_INFO[def.tipo];
  const dx = other.x - def.x, dy = other.y - def.y;
  if (def.tipo === 'ap' || def.tipo === 'isp') {
    const r = def.tipo === 'ap' ? 0.37 : 1.02;
    const h = Math.hypot(dx, dy) || 1;
    return new THREE.Vector3(def.x + dx / h * r, def.y + dy / h * r, def.z + 0.01);
  }
  const tx = Math.abs(dx) > 1e-5 ? (info.w / 2 + 0.045) / Math.abs(dx) : Infinity;
  const ty = Math.abs(dy) > 1e-5 ? (info.h / 2 + 0.045) / Math.abs(dy) : Infinity;
  const k = Math.min(tx, ty);
  return new THREE.Vector3(def.x + dx * k, def.y + dy * k, def.z + 0.005);
}

// Unas rutas concretas se abren en Z para que los cruces no se confundan.
const ROUTE_Z = {
  'b-pri-core2': -1.25, 'b-sec-core1': 1.1,
  'b-core1-b3': -2.7, 'b-core2-b1': -2.7,
  'b-core1-b1': -0.5, 'b-core2-b3': -0.5,
  'b-core-core': -0.55,
  'b-core1-poe': -0.5, 'b-core2-poe': -0.5,
  'a-core-core': -0.55,
  'a-fga-coreA': -0.35, 'a-fgb-coreB': -0.35,
  'a-ha': -1.1,
  'a-wan-fga': -0.25, 'a-wan-fgb': 0.25,
  'b-isp1-pri': 0.4, 'b-isp1-sec': 1.6, 'b-isp2-pri': -0.9, 'b-isp2-sec': 0.4
};

function buildEdge(edge, esc, index) {
  const style = edgeStyle(edge.tipo);
  const a = esc.nodos.find(n => n.id === edge.a), b = esc.nodos.find(n => n.id === edge.b);
  const start = rectAnchor(a, b), end = rectAnchor(b, a);
  const mid = start.clone().lerp(end, 0.5);
  const zShift = ROUTE_Z[edge.id] ?? (edge.tipo === 'wan' ? 0.55 : edge.tipo === 'poe' ? 0.32 : 0.4);
  mid.z += zShift;
  // small lateral bow for dense fan-outs gives every link its own readable lane
  if (edge.tipo === 'poe' && a.tipo === 'poe') mid.z += 0.1 * Math.sin(index * 1.7);
  const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
  const group = new THREE.Group();
  let material = null;
  if (style.dashed) {
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(60));
    material = new THREE.LineDashedMaterial({ color: style.color, transparent: true, opacity: style.opacity, dashSize: 0.25, gapSize: 0.19, depthWrite: false });
    const line = new THREE.Line(geo, material); line.computeLineDistances(); line.renderOrder = 1; group.add(line);
  } else {
    material = new THREE.MeshBasicMaterial({ color: style.color, transparent: true, opacity: style.opacity, depthWrite: false, toneMapped: false });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, style.width, 6, false), material);
    tube.renderOrder = 1; group.add(tube);
  }
  const count = edge.tipo === 'ha' ? 1 : 2;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { colors[i * 3] = style.color.r; colors[i * 3 + 1] = style.color.g; colors[i * 3 + 2] = style.color.b; }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pg.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const pm = new THREE.PointsMaterial({ size: edge.tipo === 'poe' ? 0.155 : 0.14, map: glowTexture, vertexColors: true, transparent: true, opacity: 0.96, alphaTest: 0.02, depthWrite: false, sizeAttenuation: true, toneMapped: false });
  const points = new THREE.Points(pg, pm); points.frustumCulled = false; group.add(points);
  group.renderOrder = 1;
  return { def: edge, curve, group, material, points, positions, count, baseOpacity: style.opacity, active: true, style, index, phase: index * 0.173 };
}

/* --------------------------------------------------------------------------
   Construcción de ambos mundos
   -------------------------------------------------------------------------- */
function initWorlds() {
  glowTexture = makeGlowTexture(128);
  for (const esc of ESCENARIOS) {
    const group = new THREE.Group(); group.name = `red-viva-${esc.id}`; group.visible = false; scene.add(group);
    const labelWrap = document.createElement('div'); labelWrap.className = 'scenario-labels'; labelWrap.dataset.scenario = esc.id; labelWrap.hidden = true; labelsEl.appendChild(labelWrap);
    const world = { esc, group, labelWrap, nodes: new Map(), edges: new Map(), edgeList: [], pickables: [] };
    for (const node of esc.nodos) {
      const nodeGroup = buildNode(node, esc); group.add(nodeGroup);
      const info = TYPE_INFO[node.tipo];
      const label = document.createElement('button'); label.type = 'button'; label.className = 'node-tag'; label.dataset.node = node.id; label.dataset.tipo = node.tipo;
      label.textContent = node.nombre;
      label.setAttribute('aria-label', `${node.nombre}. ${node.modelo}. ${node.resumen}`);
      label.setAttribute('aria-pressed', 'false');
      if (node.riesgo) label.classList.add('is-risk');
      if (esc.id === 'a' && ['ap2', 'ap5', 'ap8'].includes(node.id)) label.classList.add('is-staggered');
      label.addEventListener('click', ev => { ev.stopPropagation(); selectNode(node.id); });
      labelWrap.appendChild(label);
      nodeGroup.traverse(o => { if (o.isMesh || o.isSprite) { o.userData.nodeId = node.id; world.pickables.push(o); } });
      world.nodes.set(node.id, { def: node, group: nodeGroup, label, targetScale: 1, info });
    }
    esc.enlaces.forEach((edge, index) => {
      const built = buildEdge(edge, esc, index); group.add(built.group); world.edges.set(edge.id, built); world.edgeList.push(built);
    });
    worlds[esc.id] = world;
  }
}

function setWorldVisibility(id) {
  for (const [key, world] of Object.entries(worlds)) {
    world.group.visible = key === id;
    world.labelWrap.hidden = key !== id;
  }
  current = worlds[id];
}

/* --------------------------------------------------------------------------
   Foco, selección, etiquetas
   -------------------------------------------------------------------------- */
function applyFocus() {
  if (!current) return;
  const focus = current.esc.pasos[state.step]?.foco || [];
  const set = new Set(focus);
  const sel = state.selectedNode;
  for (const rec of current.nodes.values()) {
    const inFocus = set.size === 0 || set.has(rec.def.id) || rec.def.id === sel;
    rec.targetScale = inFocus ? 1 : 0.74;
    rec.label.classList.toggle('is-dim', !inFocus);
    rec.label.classList.toggle('is-active', rec.def.id === sel);
    rec.label.setAttribute('aria-pressed', rec.def.id === sel ? 'true' : 'false');
  }
  for (const er of current.edgeList) {
    const active = set.size === 0 || (set.has(er.def.a) && set.has(er.def.b)) || (sel && (er.def.a === sel || er.def.b === sel));
    er.active = !!active;
    er.material.opacity = active ? er.baseOpacity : 0.065;
    er.points.visible = !!active;
  }
}

function selectNode(id) {
  if (!current) return;
  if (!current.nodes.has(id)) return;
  stopPlayback();
  state.selectedNode = state.selectedNode === id ? null : id;
  applyFocus();
  if (state.selectedNode) renderNodeInfo(current.nodes.get(id).def); else renderScopeSummary();
}

function clearSelection() {
  if (!current || !state.selectedNode) return;
  state.selectedNode = null;
  applyFocus();
  renderScopeSummary();
}

const _project = new THREE.Vector3();
function updateLabels() {
  if (!current) return;
  const w = viewport.clientWidth, h = viewport.clientHeight;
  labelsEl.classList.toggle('is-compact', w <= 620);
  for (const rec of current.nodes.values()) {
    const n = rec.def;
    _project.set(n.x, n.y + (TYPE_INFO[n.tipo]?.offY || 0.7), n.z).project(camera);
    const x = (_project.x * 0.5 + 0.5) * w, y = (-_project.y * 0.5 + 0.5) * h;
    const visible = _project.z > -1 && _project.z < 1 && x > -70 && x < w + 70 && y > -30 && y < h + 30;
    rec.label.style.display = visible ? '' : 'none';
    rec.label.style.left = `${x.toFixed(1)}px`;
    rec.label.style.top = `${y.toFixed(1)}px`;
  }
}

/* --------------------------------------------------------------------------
   UI: escenario, leyenda, historia, ficha y línea de pasos
   -------------------------------------------------------------------------- */
function buildScenarioButtons() {
  const list = $('#scenarioList');
  list.innerHTML = ESCENARIOS.map(e => `<button class="scenario-btn" type="button" data-scenario="${e.id}" aria-pressed="false">
    <span class="letter">${escapeHtml(e.letra)}</span>
    <span class="scenario-copy"><strong>${escapeHtml(e.nombre)}</strong><small>${escapeHtml(e.alias)}</small><em>${escapeHtml(e.tabResumen)}</em></span>
  </button>`).join('');
  list.addEventListener('click', ev => {
    const b = ev.target.closest('.scenario-btn'); if (!b) return;
    stopPlayback(); setScenario(b.dataset.scenario);
  });
}

function updateScenarioButtons() {
  $$('.scenario-btn').forEach(b => b.setAttribute('aria-pressed', b.dataset.scenario === state.scenarioId ? 'true' : 'false'));
}

function renderLegend(esc) {
  const present = new Set(esc.enlaces.map(e => e.tipo));
  const rows = LEYENDA.filter(l => present.has(l.tipo));
  const extra = esc.id === 'b' ? `<div class="legend-row"><span class="legend-line is-dashed" style="--sw:#b64c2e"></span><span>Borde 2: sin enlaces indicados</span></div>` : '';
  $('#legendList').innerHTML = rows.map(l => `<div class="legend-row"><span class="legend-line${l.dashed ? ' is-dashed' : ''}" style="--sw:${l.color}"></span><span>${escapeHtml(l.etiqueta)}</span></div>`).join('') + extra;
  $('#legendCount').textContent = String(rows.length + (esc.id === 'b' ? 1 : 0)).padStart(2, '0');
  $('#legendNote').textContent = esc.id === 'b'
    ? 'El diagrama no dibuja enlaces de Borde 2: no se inventan.'
    : 'Línea punteada: supuesto de diseño o elemento fuera del BOM.';
}

function buildTimeline() {
  const n = current.esc.pasos.length;
  timelineEl.innerHTML = current.esc.pasos.map((p, i) => `<button class="timeline-item" type="button" data-step="${i}">
    <span class="t-num">${pad2(i + 1)}</span><span class="t-copy"><strong>${escapeHtml(p.label)}</strong><small>${escapeHtml(p.caption)}</small></span>
  </button>`).join('');
  timelineEl.style.gridTemplateColumns = `repeat(${n}, minmax(0, 1fr))`;
}

function updateTimelineUI() {
  if (!current) return;
  $$('.timeline-item', timelineEl).forEach((b, i) => {
    b.classList.toggle('is-active', i === state.step);
    b.classList.toggle('is-done', i < state.step);
    if (i === state.step) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  });
}

function updateStoryUI(animate = true) {
  if (!current) return;
  const step = current.esc.pasos[state.step];
  const esc = current.esc;
  $('#storyTag').textContent = esc.etiquetaFuente.toUpperCase();
  $('#storyIndex').textContent = `${esc.letra} · ${pad2(state.step + 1)} / ${pad2(esc.pasos.length)}`;
  $('#storyTitle').textContent = step.title;
  $('#storyText').textContent = step.text;
  $('#storyTags').innerHTML = step.tags.map(t => `<span>${escapeHtml(t)}</span>`).join('');
  $('#storyFoot').textContent = esc.pie;
  $('#captionStep').textContent = `${esc.letra} · ${pad2(state.step + 1)} / ${pad2(esc.pasos.length)}`;
  $('#captionTitle').textContent = step.title;
  $('#captionSub').textContent = step.caption;
  const alert = $('#alertChip'); alert.hidden = !step.alerta; alert.textContent = step.alerta || '';
  $('#hudCounts').textContent = esc.id === 'a'
    ? '17 EQUIPOS + WAN · 9 AP · 19 ENLACES'
    : '17 EQUIPOS + 2 ISP · 9 AP · 24 ENLACES';
  $('#scenarioBadge').textContent = `${esc.letra} / 02`;
  if (animate && !reduceMotion.matches) {
    storyPanel.classList.remove('is-turning'); void storyPanel.offsetWidth; storyPanel.classList.add('is-turning');
  } else storyPanel.classList.remove('is-turning');
}

function setFact([dt, dd, small]) {
  return `<div><dt>${escapeHtml(dt)}</dt><dd><b>${escapeHtml(dd)}</b>${small ? `<small>${escapeHtml(small)}</small>` : ''}</dd></div>`;
}

function renderScopeSummary() {
  if (!current) return;
  const esc = current.esc;
  $('#scopeTitle').innerHTML = '<svg class="ico" aria-hidden="true"><use href="#i-shield"/></svg>Ficha rápida';
  $('#scopeBadge').textContent = `ESC. ${esc.letra}`;
  $('#scopePanel').classList.remove('is-selected');
  const leadA = 'Cada escenario usa el mismo BOM, pero cambia la forma de conectar, alimentar y redundar los equipos.';
  const leadB = 'El diseño v2 concentra todo el Wi‑Fi en un solo FortiSwitch PoE. Toca una etiqueta para ver el papel de cada equipo.';
  $('#scopeLead').textContent = esc.id === 'a' ? leadA : leadB;
  $('#scopeFlow').style.display = '';
  $('#scopeFlow').innerHTML = esc.id === 'a'
    ? '<span>4 UPLINKS OM4</span><i></i><span>9 AP · 3 POR PISO</span>'
    : '<span>SD-WAN · 2 ISP</span><i></i><span>9 AP · 1 POE</span>';
  const facts = esc.id === 'a' ? [
    ['BOM', '17 equipos activos', '9 líneas · 32 unidades · 12 meses'],
    ['Escenario', 'Por pisos', '4 niveles ilustrativos · 4 uplinks OM4'],
    ['Riesgo', '6 AP sin PoE', 'GPI-145 fuera del BOM o switch PoE adicional'],
    ['Fuente', 'Lectura por pisos', 'HA y LAG: supuestos de diseño del demo anterior']
  ] : [
    ['BOM', '17 equipos activos', '9 líneas · 32 unidades · 12 meses'],
    ['Escenario', 'Diseño v2', '2 ISP · 2 FG · 2 Core · 1 PoE · 3 Borde'],
    ['Riesgo', '1 PoE para 9 AP', 'Dos uplinks del switch, no doble enlace por AP'],
    ['Fuente', 'Diagrama v2', 'Reconstrucción fiel · Borde 2: sin enlaces indicados']
  ];
  $('#factList').innerHTML = facts.map(setFact).join('');
  $('#scopeFoot').textContent = 'Datos del BOM v1.0. La topología es una lectura conceptual, no un plano de implementación.';
}

function renderNodeInfo(node) {
  const esc = current.esc;
  const bom = BOM.find(b => b.producto === node.modelo);
  const degree = esc.enlaces.filter(e => e.a === node.id || e.b === node.id).length;
  const titleIcon = '<svg class="ico" aria-hidden="true"><use href="#i-shield"/></svg>';
  $('#scopeTitle').innerHTML = titleIcon + 'Equipo seleccionado';
  $('#scopeBadge').textContent = `ESC. ${esc.letra}`;
  $('#scopePanel').classList.add('is-selected');
  $('#scopeLead').textContent = node.resumen;
  $('#scopeFlow').style.display = 'none';
  const enBom = bom ? `${bom.cantidad}× en el BOM` : 'Fuera del BOM';
  const facts = [
    ['Tipo', tipoEtiqueta(node.tipo), node.subtitulo],
    ['Modelo', node.modelo, enBom],
    ['Enlaces', `${degree} ${degree === 1 ? 'enlace' : 'enlaces'}`, 'relaciones lógicas dibujadas en este escenario']
  ];
  if (node.id === 'poe' && esc.id === 'b') facts.push(['Punto de falla', 'Sí · 9 AP', 'los dos uplinks no duplican el enlace de cada AP']);
  if (node.id === 'b2') facts.push(['Enlaces', 'No indicados', 'el diagrama v2 no muestra a qué se conecta']);
  $('#factList').innerHTML = facts.map(setFact).join('');
  $('#scopeFoot').innerHTML = '<button class="mini-link" id="btnClearSel" type="button">← Volver a la ficha del escenario</button>';
}

function updatePlaybackUI() {
  $('#btnPlay').setAttribute('aria-pressed', state.playing ? 'true' : 'false');
  $('#btnPlay').setAttribute('aria-label', state.playing ? 'Pausar recorrido' : 'Reproducir recorrido');
  $('#btnPlayText').textContent = state.playing ? 'Pausar recorrido' : 'Reproducir recorrido';
  $('#tourState').textContent = state.playing ? `Recorriendo · paso ${state.step + 1} de ${current.esc.pasos.length}` : 'Explora libremente';
}

function updateTourProgress(ratio = null) {
  if (!current) return;
  const n = current.esc.pasos.length;
  const p = ratio == null ? (state.step + 1) / n : (state.step + ratio) / n;
  $('#tourProgress').style.width = `${Math.round(clamp(p, 0, 1) * 100)}%`;
}

/* --------------------------------------------------------------------------
   Navegación de escenarios y pasos
   -------------------------------------------------------------------------- */
function setScenario(id, { instant = false } = {}) {
  if (!ESCENARIO_POR_ID[id] || !worlds[id]) return;
  stopPlayback();
  state.scenarioId = id; state.step = 0; state.selectedNode = null;
  current = worlds[id];
  setWorldVisibility(id);
  document.body.dataset.scenario = id;
  $('#btnDiagram').hidden = id !== 'b';
  updateScenarioButtons(); renderLegend(current.esc); buildTimeline();
  updateStoryUI(!instant);
  updateTimelineUI();
  applyFocus();
  renderScopeSummary();
  fitCurrentStep(instant || !state.ready);
  if (state.ready) updateTourProgress();
}

function goToStep(i, { instant = false, fromTour = false } = {}) {
  if (!current) return;
  const n = current.esc.pasos.length;
  i = clamp(i, 0, n - 1);
  if (!fromTour) stopPlayback();
  state.step = i; state.selectedNode = null;
  updateStoryUI(!instant);
  updateTimelineUI();
  applyFocus();
  renderScopeSummary();
  fitCurrentStep(instant);
  updatePlaybackUI();
  updateTourProgress(state.playing ? 0 : null);
}

function startPlayback() {
  if (!current) return;
  if (state.step === current.esc.pasos.length - 1) goToStep(0, { fromTour: true });
  state.playing = true; tourStepStart = performance.now(); tourNextAt = tourStepStart + TOUR_STEP_MS;
  updatePlaybackUI(); updateTourProgress(0);
}

function stopPlayback() {
  if (!state.playing) return;
  state.playing = false; updatePlaybackUI(); updateTourProgress();
}

function togglePlayback() { state.playing ? stopPlayback() : startPlayback(); }

function resetView() {
  stopPlayback(); state.selectedNode = null;
  if (state.step !== 0) goToStep(0); else { applyFocus(); renderScopeSummary(); fitCurrentStep(false); }
}

/* --------------------------------------------------------------------------
   Diálogos y controles
   -------------------------------------------------------------------------- */
function initBomModal() {
  const body = $('#bomBody');
  body.innerHTML = BOM.map((it, i) => `<tr>
    <td>${pad2(i + 1)}</td>
    <td><span class="prod"><span><span class="cat-dot ${it.color === 'coral' ? 'coral' : it.color === 'amber' ? 'amber' : ''}"></span><strong>${escapeHtml(it.producto)}</strong></span><small>${escapeHtml(it.categoria)}</small></span></td>
    <td>${escapeHtml(it.sku)}</td><td>${it.cantidad}</td><td>${escapeHtml(it.descripcion)}</td>
  </tr>`).join('');
  $('#bomSummary').innerHTML = `
    <div class="bom-stat"><b>${TOTALES.lineas}</b><small>líneas en el BOM</small></div>
    <div class="bom-stat"><b>${TOTALES.equiposActivos}</b><small>equipos activos</small></div>
    <div class="bom-stat"><b>${TOTALES.unidades}</b><small>unidades totales</small></div>
    <div class="bom-stat"><b>${TOTALES.meses} m</b><small>licenciamiento y soporte</small></div>`;
  $('#bomServicio').innerHTML = `<strong>Servicios de implementación · ${SERVICIOS.horas} h de ingeniería</strong>${escapeHtml(SERVICIOS.titulo)}. ${escapeHtml(SERVICIOS.resumen)}`;
  $('#bomNotas').innerHTML = `<h3>SUPUESTOS, ALCANCE Y TRAZABILIDAD</h3><ul>${NOTAS.map(n => `<li>${escapeHtml(n)}</li>`).join('')}</ul>`;
  const dialog = $('#bomDialog');
  const open = () => { stopPlayback(); if (!dialog.open) dialog.showModal(); };
  $('#btnBom').addEventListener('click', open);
  $('#btnBomTop').addEventListener('click', open);
  $('#btnBomClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', ev => { if (ev.target === dialog) dialog.close(); });
}

function initNotesDialog() {
  $('#notesList').innerHTML = NOTAS.map(n => `<li>${escapeHtml(n)}</li>`).join('');
  const dialog = $('#notesDialog');
  $('#btnNotes').addEventListener('click', () => { stopPlayback(); if (!dialog.open) dialog.showModal(); });
  $('#btnNotesClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', ev => { if (ev.target === dialog) dialog.close(); });
}

function initDiagramDialog() {
  const dialog = $('#diagramDialog');
  const open = () => { stopPlayback(); if (!dialog.open) dialog.showModal(); };
  $('#btnDiagram').addEventListener('click', open);
  $('#btnDiagramClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', ev => { if (ev.target === dialog) dialog.close(); });
}

function bindControls() {
  timelineEl.addEventListener('click', ev => {
    const b = ev.target.closest('.timeline-item'); if (!b) return;
    if (state.playing) stopPlayback();
    goToStep(Number(b.dataset.step));
  });
  $('#btnPlay').addEventListener('click', togglePlayback);
  $('#btnReset').addEventListener('click', resetView);
  scopePanel.addEventListener('click', ev => { if (ev.target.closest('#btnClearSel')) clearSelection(); });

  window.addEventListener('keydown', ev => {
    if ($('#bomDialog').open || $('#notesDialog').open || $('#diagramDialog').open) return;
    const sobreControl = ev.target instanceof Element && ev.target.closest('button, a, input, select, textarea, [contenteditable]');
    if (sobreControl && (ev.code === 'Space' || ev.key === 'Enter')) return;
    if (ev.key === 'Escape') {
      if (state.selectedNode) { ev.preventDefault(); clearSelection(); }
      else if (state.step !== 0) { ev.preventDefault(); goToStep(0); }
      return;
    }
    if (ev.code === 'Space' || ev.key === ' ') { ev.preventDefault(); togglePlayback(); return; }
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
      ev.preventDefault(); const next = state.step + (ev.key === 'ArrowRight' ? 1 : -1); goToStep(next); return;
    }
    if (/^[1-5]$/.test(ev.key)) { const i = Number(ev.key) - 1; if (i < current.esc.pasos.length) { if (state.playing) stopPlayback(); goToStep(i); } return; }
    if (ev.key.toLowerCase() === 'a' || ev.key.toLowerCase() === 'b') {
      const id = ev.key.toLowerCase(); if (id !== state.scenarioId) { stopPlayback(); setScenario(id); }
    }
  });

  // Pick a node directly on the plate (useful when labels are hidden in compact mode).
  canvas.addEventListener('pointerdown', ev => { pointerDown = { x: ev.clientX, y: ev.clientY }; });
  canvas.addEventListener('pointercancel', () => { pointerDown = null; });
  canvas.addEventListener('pointerup', ev => {
    if (!pointerDown) return;
    const moved = Math.hypot(ev.clientX - pointerDown.x, ev.clientY - pointerDown.y); pointerDown = null;
    if (moved > 6 || !current) return;
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(current.pickables, false);
    if (hits.length) selectNode(hits[0].object.userData.nodeId);
    else if (state.selectedNode) clearSelection();
  });
}

/* --------------------------------------------------------------------------
   Bucle de animación
   -------------------------------------------------------------------------- */
function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, (now - lastFrame) / 1000); lastFrame = now;

  if (cameraAnim) {
    cameraAnim.elapsed += dt;
    const u = Math.min(1, cameraAnim.elapsed / cameraAnim.duration);
    const e = 1 - Math.pow(1 - u, 3);
    camera.position.lerpVectors(cameraAnim.fromPos, cameraAnim.toPos, e);
    controls.target.lerpVectors(cameraAnim.fromTarget, cameraAnim.toTarget, e);
    if (u >= 1) cameraAnim = null;
  }
  controls.update();

  const t = now / 1000;
  if (current) {
    for (const rec of current.nodes.values()) {
      const target = rec.targetScale;
      const s = rec.group.scale.x;
      if (Math.abs(target - s) > 0.002) rec.group.scale.setScalar(s + (target - s) * Math.min(1, dt * 8));
      const wave = rec.group.userData.wave;
      if (wave) {
        const p = 1 + 0.075 * Math.sin(t * 1.55 + rec.def.x * 0.69 + rec.def.y * 0.33);
        wave.scale.setScalar(p); wave.material.opacity = 0.13 + 0.11 * (0.5 + 0.5 * Math.sin(t * 1.55 + rec.def.x));
      }
      const riskRing = rec.group.userData.riskRing;
      if (riskRing) { riskRing.material.opacity = 0.26 + 0.22 * (0.5 + 0.5 * Math.sin(t * 2.0)); riskRing.scale.setScalar(1 + 0.035 * Math.sin(t * 2.0)); }
      const sinRing = rec.group.userData.sinRing;
      if (sinRing) sinRing.material.opacity = 0.28 + 0.16 * (0.5 + 0.5 * Math.sin(t * 1.8 + 1));
    }
    for (const er of current.edgeList) {
      if (!er.active) continue;
      const st = er.style, pts = er.positions, p = er.points.geometry.attributes.position;
      for (let j = 0; j < er.count; j++) {
        const u = (t * st.speed + er.phase + j / er.count) % 1;
        const v = er.curve.getPointAt(u);
        pts[j * 3] = v.x; pts[j * 3 + 1] = v.y; pts[j * 3 + 2] = v.z;
      }
      p.needsUpdate = true;
    }
    updateLabels();

    if (state.playing) {
      const progress = Math.min(1, (now - tourStepStart) / TOUR_STEP_MS);
      updateTourProgress(progress);
      if (progress >= 1) {
        if (state.step < current.esc.pasos.length - 1) {
          goToStep(state.step + 1, { fromTour: true, instant: true });
          tourStepStart = now;
        } else stopPlayback();
      }
    }
  }

  renderer.info.reset();
  renderer.render(scene, camera);
  fpsFrameCount++;
  if (now - fpsLastTime > 900) { fps = Math.round(fpsFrameCount * 1000 / (now - fpsLastTime)); fpsFrameCount = 0; fpsLastTime = now; if (window.__DEMO__) window.__DEMO__.fps = fps; }
}

/* --------------------------------------------------------------------------
   API de diagnóstico y arranque
   -------------------------------------------------------------------------- */
window.__DEMO__ = {
  ready: false, fps: 60, version: '1.0',
  get state() { return { ...state }; },
  get scenario() { return current ? { id: current.esc.id, nodes: current.esc.nodos.length, edges: current.esc.enlaces.length, steps: current.esc.pasos.length } : null; },
  setScenario(id) { stopPlayback(); setScenario(id); },
  setStep(i) { goToStep(i); },
  selectNode(id) { selectNode(id); },
  clearSelection,
  reset: resetView,
  start() { startPlayback(); }, stop() { stopPlayback(); },
  openBom() { const d = $('#bomDialog'); if (!d.open) d.showModal(); },
  closeBom() { const d = $('#bomDialog'); if (d.open) d.close(); },
  openNotes() { const d = $('#notesDialog'); if (!d.open) d.showModal(); },
  closeNotes() { const d = $('#notesDialog'); if (d.open) d.close(); },
  openDiagram() { stopPlayback(); const d = $('#diagramDialog'); if (!d.open) d.showModal(); },
  closeDiagram() { const d = $('#diagramDialog'); if (d.open) d.close(); },
  getRenderInfo() { return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }; },
  nodeScreen(id) { const rec = current?.nodes.get(id); if (!rec) return null; const n = rec.def; const v = new THREE.Vector3(n.x, n.y, n.z).project(camera); const r = canvas.getBoundingClientRect(); return { x: r.left + (v.x * .5 + .5) * r.width, y: r.top + (-v.y * .5 + .5) * r.height }; },
  inspect() { return { scenario: state.scenarioId, step: state.step, stepCount: current?.esc.pasos.length || 0, nodes: current?.esc.nodos.length || 0, edges: current?.esc.enlaces.length || 0, selectedNode: state.selectedNode, playing: state.playing, bomRows: BOM.length, canvas: renderer ? [renderer.domElement.width, renderer.domElement.height] : [0,0] }; }
};

function boot() {
  try {
    initThree();
    initWorlds();
    buildScenarioButtons();
    bindControls();
    initBomModal();
    initNotesDialog();
    initDiagramDialog();
    setScenario('a', { instant: true });
    state.ready = true;
    window.__DEMO__.ready = true;
    requestAnimationFrame(animate);
    updatePlaybackUI();
    setTimeout(() => { const loader = $('#loader'); loader.classList.add('is-done'); loader.style.display = 'none'; }, 500);
  } catch (err) {
    console.error(err);
    const loader = $('#loader'); if (loader) loader.style.display = 'none';
    const box = $('#errorBox'); if (box) { box.hidden = false; const p = box.querySelector('p'); if (p) p.textContent += ' Detalle: ' + (err?.message || err); }
  }
}

boot();
