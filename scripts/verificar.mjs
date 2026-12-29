#!/usr/bin/env node
// Verificación de integridad de RED VIVA · Topología 3D en dos escenarios. Sin dependencias externas.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOM, TOTALES, SERVICIOS, NOTAS, ESCENARIOS, NODOS_A, ENLACES_A, NODOS_B, ENLACES_B, LEYENDA } from '../datos.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checks = [], fails = [];
const ok = (cond, msg) => (cond ? checks : fails).push((cond ? 'OK   ' : 'FAIL ') + msg);
const exists = rel => fs.existsSync(path.join(ROOT, rel));
const read = rel => fs.readFileSync(path.join(ROOT, rel));
const text = rel => read(rel).toString('utf8');
const esc = ESCENARIOS;

console.log('RED VIVA · TOPOLOGÍA 3D EN DOS ESCENARIOS — verificación de integridad\n');

// 1. Archivos mínimos para servir y mantener el sitio.
const required = [
  'index.html', 'styles.css', 'topologia.css', 'app.js', 'datos.js', 'serve.mjs', 'package.json', 'README.md',
  'PRODUCT.md', 'DESIGN.md', '.nojekyll', '.github/workflows/verify.yml',
  'assets/fonts/bricolage-grotesque-latin.woff2', 'assets/fonts/bricolage-grotesque-latin-ext.woff2',
  'assets/fonts/instrument-serif-400-latin.woff2', 'assets/fonts/instrument-serif-400-latin-ext.woff2',
  'assets/fonts/instrument-serif-400-italic-latin.woff2', 'assets/fonts/instrument-serif-400-italic-latin-ext.woff2',
  'assets/fonts/atkinson-hyperlegible-next-latin.woff2', 'assets/fonts/atkinson-hyperlegible-next-latin-ext.woff2',
  'assets/fonts/OFL-BricolageGrotesque.txt', 'assets/fonts/OFL-InstrumentSerif.txt', 'assets/fonts/OFL-AtkinsonHyperlegibleNext.txt',
  'vendor/three.module.js', 'vendor/LICENSE-three.txt', 'vendor/jsm/controls/OrbitControls.js',
  'assets/referencia/diseno-v2.png', 'assets/referencia/diseno-v2-mejorado.png', 'source/diagrama-v2-mejorado.html',
  'assets/capturas/01-escenario-a.png', 'assets/capturas/02-escenario-b.png',
  'assets/capturas/03-riesgo-b.png', 'assets/capturas/04-bordes-b.png', 'assets/capturas/10-diagrama-v2-modal.png',
  'assets/capturas/contact-sheet.png',
  'scripts/verificar.mjs'
];
for (const f of required) ok(exists(f), `archivo requerido: ${f}`);
ok(!exists('assets/modelo/edificio.glb'), 'sin GLB de edificio: esta demo es topología de red, no edificio');

// 2. BOM curado, mismo en ambos escenarios.
const esperados = [
  ['FG-120G-BDL-950-12', 2], ['FAP-241K-A', 9], ['FC-10-P241K-247-02-12', 9], ['FS-148F', 3],
  ['FC-10-148FN-247-02-12', 3], ['FS-124G-FPOE', 1], ['FC-10-S24GF-247-02-12', 1],
  ['FS-348G', 2], ['FC-10-348GN-247-02-12', 2]
];
ok(BOM.length === 9 && new Set(BOM.map(x => x.sku)).size === 9, 'BOM: 9 líneas con SKU únicos');
for (const [sku, cant] of esperados) { const it = BOM.find(x => x.sku === sku); ok(!!it && it.cantidad === cant, `BOM: ${sku} × ${cant}`); }
ok(BOM.reduce((n, x) => n + x.cantidad, 0) === 32 && TOTALES.unidades === 32, 'BOM: 32 unidades totales');
ok(BOM.filter(x => x.categoria !== 'Licencias').reduce((n, x) => n + x.cantidad, 0) === 17 && TOTALES.equiposActivos === 17, 'BOM: 17 equipos activos');
ok(BOM.find(x => x.id === 'fap').cantidad === 9 && TOTALES.puntosDeAcceso === 9, 'BOM: 9 FortiAP-241K');
ok(TOTALES.meses === 12 && TOTALES.lineas === 9 && SERVICIOS.horas === 40, 'BOM: 12 meses y 40 h de servicios');
ok(BOM.every(x => !('precio' in x) && !('costo' in x) && !('valor' in x)), 'BOM: sin precios, costos ni valor');

// 3. Escenario A · lectura por pisos.
const apsA = NODOS_A.filter(n => n.tipo === 'ap');
ok(NODOS_A.length === 18 && apsA.length === 9, 'A: 18 nodos en escena (17 equipos + WAN de contexto)');
ok(NODOS_A.filter(n => n.tipo !== 'isp').length === 17, 'A: 17 equipos activos');
ok(ENLACES_A.length === 19, 'A: 19 enlaces lógicos');
ok(ENLACES_A.filter(e => e.tipo === 'wan').length === 2 && ENLACES_A.filter(e => e.tipo === 'ha').length === 1, 'A: 2 WAN + 1 HA supuesto');
ok(ENLACES_A.filter(e => e.tipo === 'gpi').length === 6 && ENLACES_A.filter(e => e.tipo === 'poe').length === 3, 'A: 6 AP por GPI‑145 + 3 AP por PoE');
for (const ap of apsA) ok(ENLACES_A.filter(e => e.a === ap.id || e.b === ap.id).length === 1, `A: ${ap.id} tiene un solo enlace`);
ok(ENLACES_A.filter(e => e.b === 'poe' || e.a === 'poe').length === 4, 'A: FS‑124G‑FPOE conecta a 3 AP y al Core B');
ok(ENLACES_A.filter(e => e.a === 'sw2' || e.b === 'sw2').length === 1, 'A: FS‑148F B solo tiene uplink de acceso (no alimenta AP)');

// 4. Escenario B · reconstrucción del diagrama v2.
const apsB = NODOS_B.filter(n => n.tipo === 'ap');
ok(NODOS_B.length === 19 && apsB.length === 9, 'B: 19 nodos en escena (17 equipos + 2 ISP)');
ok(NODOS_B.filter(n => n.tipo !== 'isp').length === 17, 'B: 17 equipos activos');
ok(ENLACES_B.length === 24, 'B: 24 enlaces dibujados');
ok(ENLACES_B.filter(e => e.tipo === 'wan').length === 4, 'B: 4 enlaces SD‑WAN (2 ISP → 2 FortiGate)');
ok(ENLACES_B.filter(e => e.tipo === 'fabric').length === 9, 'B: 4 FG↔Core + 1 Core↔Core + 4 Core↔Bordes');
ok(ENLACES_B.filter(e => e.tipo === 'poe').length === 11, 'B: 2 uplinks Core↔PoE + 9 enlaces PoE↔AP');
ok(ENLACES_B.filter(e => (e.a === 'poe' || e.b === 'poe') && e.tipo === 'poe').length === 11, 'B: el único PoE conecta 2 cores y 9 AP');
ok(ENLACES_B.filter(e => e.a === 'b2' || e.b === 'b2').length === 0, 'B: Borde 2 no tiene enlaces (no se inventan)');
ok(ENLACES_B.filter(e => e.a === 'b1' || e.b === 'b1').length === 2 && ENLACES_B.filter(e => e.a === 'b3' || e.b === 'b3').length === 2, 'B: Borde 1 y Borde 3 tienen 2 uplinks cada uno');
for (const ap of apsB) { const inc = ENLACES_B.filter(e => e.a === ap.id || e.b === ap.id); ok(inc.length === 1 && inc[0].a === 'poe', `B: ${ap.id} tiene un único enlace al PoE (no doble conectividad)`); }
ok(NODOS_B.find(n => n.id === 'poe').riesgo === true && NODOS_B.find(n => n.id === 'b2').sinEnlaces === true, 'B: PoE marcado como riesgo y Borde 2 como sin enlaces');

// 5. Integridad genérica de grafos y recorridos.
for (const s of esc) {
  const ids = new Set(s.nodos.map(n => n.id));
  ok(ids.size === s.nodos.length, `${s.id.toUpperCase()}: ids de nodo únicos`);
  ok(s.enlaces.every(e => ids.has(e.a) && ids.has(e.b) && e.a !== e.b), `${s.id.toUpperCase()}: todos los enlaces unen nodos existentes`);
  ok(new Set(s.enlaces.map(e => e.id)).size === s.enlaces.length, `${s.id.toUpperCase()}: ids de enlace únicos`);
  ok(s.pasos.length === (s.id === 'a' ? 4 : 5), `${s.id.toUpperCase()}: ${s.id === 'a' ? 4 : 5} pasos de lectura`);
  ok(s.pasos.every(p => !p.foco?.length || p.foco.every(id => ids.has(id))), `${s.id.toUpperCase()}: ${s.id === 'a' ? 4 : 5} pasos con foco válido`);
  ok(s.pasos.some(p => p.alerta?.includes('punto único de falla') || p.alerta?.includes('6 de 9 AP sin PoE')), `${s.id.toUpperCase()}: alerta de riesgo presente`);
}
ok(ESCENARIOS[0].id === 'a' && ESCENARIOS[1].id === 'b' && LEYENDA.length >= 4, 'dos escenarios declarados y leyenda de enlaces');
ok(ESCENARIOS[1].pasos.some(p => p.id === 'riesgo' && p.tags.includes('1 enlace por AP') && p.foco.includes('poe')), 'B: paso Riesgo explicita 1 enlace por AP');
ok(NOTAS.some(n => n.includes('no doble conectividad')) && NOTAS.some(n => n.includes('no se asume conexión')), 'NOTAS: límites de fidelidad v2 documentados');

// 6. Sitio autocontenido, privado y sin recursos remotos.
const propios = ['index.html', 'styles.css', 'topologia.css', 'app.js', 'datos.js', 'serve.mjs', 'README.md', 'PRODUCT.md', 'DESIGN.md', 'package.json', 'source/diagrama-v2-mejorado.html'];
const joined = propios.filter(exists).map(text).join('\n');
ok(!/<script[^>]+src=["']https?:/i.test(text('index.html')), 'index.html: sin scripts remotos');
ok(!/<link[^>]+href=["']https?:/i.test(text('index.html')), 'index.html: sin hojas remotas');
for (const css of ['styles.css', 'topologia.css']) ok(!/url\(\s*["']?https?:|@import\s+(url\()?["']?https?:/i.test(text(css)), `${css}: sin recursos remotos`);
ok(!/from\s*["']https?:|fetch\(\s*["']https?:|new\s+WebSocket/i.test(text('app.js')), 'app.js: sin importaciones ni llamadas remotas');
ok(text('index.html').includes('importmap') && text('index.html').includes('./vendor/three.module.js'), 'importmap local de Three.js');
ok(text('app.js').includes("from './datos.js'") && text('topologia.css').includes('--edge-poe:#b64c2e'), 'app importa datos y el tema define los colores de la red');
ok(!/[A-Za-z]:\\Users\\/i.test(joined), 'sin rutas locales de usuario en archivos públicos');
ok(!/(github_pat_[A-Za-z0-9_]{20,}|ghp_[A-Za-z0-9]{20,})/.test(joined), 'sin tokens de acceso en archivos públicos');
ok(!joined.toLowerCase().includes(['editorial', 'planeta'].join(' ')), 'sin nombre del cliente en el sitio público');
ok(!joined.toLowerCase().includes('eduardo castillo'), 'sin datos de contacto personales en el sitio público');
ok(text('README.md').includes('https://mrcastillof.github.io/red-viva-3d-dos-escenarios/'), 'URL pública nueva documentada en README');
ok(text('README.md').includes('Settings → Pages') && text('README.md').includes('rama `main`'), 'publicación desde main documentada');
ok(JSON.parse(text('package.json')).name === 'red-viva-3d-dos-escenarios', 'package.json: nombre del proyecto nuevo');
for (const font of ['Bricolage Grotesque', 'Instrument Serif', 'Atkinson Hyperlegible Next']) ok(text('styles.css').includes(`font-family:"${font}"`), `fuente local declarada: ${font}`);
ok(text('index.html').includes('./topologia.css'), 'index.html carga la capa propia de topología');
ok(text('app.js').includes('PlaneGeometry') && text('app.js').includes('TubeGeometry') && text('app.js').includes('QuadraticBezierCurve3'), 'topología 3D real: nodos, tubos y curvas en Three.js');
const ref = read('assets/referencia/diseno-v2.png'); ok(ref.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), 'referencia v2 es un PNG real');
const refMejorada = read('assets/referencia/diseno-v2-mejorado.png');
ok(refMejorada.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), 'referencia v2 mejorada es un PNG real');
ok(refMejorada.readUInt32BE(16) === 2400 && refMejorada.readUInt32BE(20) === 3200, 'referencia v2 mejorada mide 2400×3200');
ok(text('source/diagrama-v2-mejorado.html').includes('<svg') && !/url\(\s*["']?https?:|@import\s+(url\()?["']?https?:/i.test(text('source/diagrama-v2-mejorado.html')), 'lámina mejorada es SVG local, sin recursos remotos');
ok(!/\b(?:src|href)\s*=\s*["']https?:|url\(\s*["']?https?:/i.test(text('source/diagrama-v2-mejorado.html')), 'lámina mejorada sin recursos ni enlaces externos');
ok(text('index.html').includes('id="btnDiagram"') && text('index.html').includes('id="diagramDialog"') && text('index.html').includes('id="btnDiagramClose"'), 'botón y diálogo del diagrama v2 en index.html');
ok(text('index.html').includes('./assets/referencia/diseno-v2-mejorado.png') && text('index.html').includes('./assets/referencia/diseno-v2.png'), 'diálogo enlaza la lámina mejorada y el original recibido');
ok(text('index.html').includes('id="i-image"'), 'icono local de imagen en el sprite SVG');
ok(text('app.js').includes('initDiagramDialog') && text('app.js').includes('openDiagram') && text('app.js').includes('closeDiagram'), 'app.js: diálogo del diagrama y API de QA');
ok(text('app.js').includes("$('#btnDiagram').hidden = id !== 'b'"), 'el botón del diagrama se muestra solo en el escenario B');
for (const label of ['9 × FortiAP-241K', 'Un solo', 'FortiSwitch PoE', 'Borde 2', 'Enlaces no indicados', 'ISP 1', 'ISP 2', 'FS-124G-FPOE']) ok(text('source/diagrama-v2-mejorado.html').includes(label), `lámina mejorada conserva: ${label}`);
console.log(`\nReferencia v2: ${ref.length} bytes · BOM: ${BOM.length} líneas · A: ${NODOS_A.length} nodos/${ENLACES_A.length} enlaces · B: ${NODOS_B.length} nodos/${ENLACES_B.length} enlaces`);

for (const line of checks) console.log(line);
for (const line of fails) console.log(line);
console.log(`\nRESULTADO: ${checks.length} verificaciones OK, ${fails.length} fallos.`);
if (fails.length) process.exit(1);
