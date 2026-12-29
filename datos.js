/* ==========================================================================
   RED VIVA · TOPOLOGÍA 3D · BOM COMPLETO
   Datos públicos del caso: sin nombres de cliente, sin precios ni contactos.
   Fuente curada: BOM v1.0 (vigente, 12 meses) · 9 líneas · 17 equipos · 32 unidades.
   Para actualizar la demo: edita este archivo y ejecuta `npm run verify`.
   ========================================================================== */

export const BOM = [
  {
    id: 'fg', categoria: 'Perímetro', producto: 'FortiGate-120G', cantidad: 2,
    sku: 'FG-120G-BDL-950-12',
    descripcion: 'FortiGate-120G Hardware plus 1 Year FortiCare Premium and FortiGuard Unified Threat Protection (UTP)',
    resumen: 'Hardware + FortiCare Premium + FortiGuard UTP · 12 meses',
    specs: '18× GE RJ45 · 8× GE SFP · 4× 10GE SFP+ · SP5 · fuentes AC duales',
    color: 'coral', icono: 'fortigate'
  },
  {
    id: 'fap', categoria: 'Wi-Fi', producto: 'FortiAP-241K', cantidad: 9,
    sku: 'FAP-241K-A',
    descripcion: 'FortiAP-241K',
    resumen: 'Wi-Fi 7 tri-banda 2.4/5/6 GHz · 4 radios · región A',
    specs: '2+2+2 streams · 1× GE RJ45 + 1× 10G RJ45 · PoE 802.3at · montaje techo/pared incluido',
    color: 'cyan', icono: 'fortiap'
  },
  {
    id: 'fap-lic', categoria: 'Licencias', producto: 'FortiCare Premium · FortiAP-241K', cantidad: 9,
    sku: 'FC-10-P241K-247-02-12',
    descripcion: 'FortiAP-241K 1 Year FortiCare Premium Support',
    resumen: 'Soporte FortiCare Premium · 12 meses',
    specs: 'Soporte del fabricante para los 9 puntos de acceso', color: 'cyan', icono: 'fortiguard'
  },
  {
    id: 'fs148', categoria: 'Acceso', producto: 'FortiSwitch-148F', cantidad: 3,
    sku: 'FS-148F',
    descripcion: 'FortiSwitch-148F',
    resumen: 'Acceso 48× 1G RJ45 · 4× 10G SFP+ · FortiLink',
    specs: '48× GE RJ45 · 4× 10G/1G SFP+/SFP · 1× consola · capa 2 administrada por FortiGate',
    color: 'cyan', icono: 'fortiswitch'
  },
  {
    id: 'fs148-lic', categoria: 'Licencias', producto: 'FortiCare Premium · FortiSwitch-148F', cantidad: 3,
    sku: 'FC-10-148FN-247-02-12',
    descripcion: 'FortiSwitch-148F 1 Year FortiCare Premium Support',
    resumen: 'Soporte FortiCare Premium · 12 meses',
    specs: 'Soporte del fabricante para los 3 switches de acceso', color: 'cyan', icono: 'fortiguard'
  },
  {
    id: 'fs124', categoria: 'Acceso PoE', producto: 'FortiSwitch-124G-FPOE', cantidad: 1,
    sku: 'FS-124G-FPOE',
    descripcion: 'FortiSwitch-124G-FPOE',
    resumen: 'Acceso 24× 2.5G · PoE bt/at hasta 780 W · FortiLink',
    specs: '24× 2.5G/1G/100M RJ45 · 8× 802.3bt 90 W + 16× 802.3af/at 30 W · 6× 10G SFP+ · 780 W máx. PoE',
    color: 'amber', icono: 'fortiswitch'
  },
  {
    id: 'fs124-lic', categoria: 'Licencias', producto: 'FortiCare Premium · FortiSwitch-124G-FPOE', cantidad: 1,
    sku: 'FC-10-S24GF-247-02-12',
    descripcion: 'FortiSwitch-124G-FPOE 1 Year FortiCare Premium Support',
    resumen: 'Soporte FortiCare Premium · 12 meses',
    specs: 'Soporte del fabricante para el switch PoE', color: 'amber', icono: 'fortiguard'
  },
  {
    id: 'fs348', categoria: 'Núcleo', producto: 'FortiSwitch-348G', cantidad: 2,
    sku: 'FS-348G',
    descripcion: 'FortiSwitch-348G',
    resumen: 'Agregación L2/L3 · 48× multigigabit · 4× 10GE · MACsec',
    specs: '24× 1GE + 24× 2.5GE RJ45 · 4× 10GE SFP+ · capa 2/3 · MACsec',
    color: 'amber', icono: 'fortiswitch'
  },
  {
    id: 'fs348-lic', categoria: 'Licencias', producto: 'FortiCare Premium · FortiSwitch-348G', cantidad: 2,
    sku: 'FC-10-348GN-247-02-12',
    descripcion: 'FortiSwitch-348G 1 Year FortiCare Premium Support',
    resumen: 'Soporte FortiCare Premium · 12 meses',
    specs: 'Soporte del fabricante para los 2 switches de agregación', color: 'amber', icono: 'fortiguard'
  }
];

export const TOTALES = {
  lineas: BOM.length,
  unidades: BOM.reduce((n, x) => n + x.cantidad, 0),
  equiposActivos: 17,          // 2 FG + 9 AP + 3 FS-148F + 1 FS-124G-FPOE + 2 FS-348G
  puntosDeAcceso: 9,
  meses: 12
};

/* Servicios profesionales dimensionados (sin precio): se muestran aparte del BOM. */
export const SERVICIOS = {
  titulo: 'Configuración, aprovisionamiento y activación de toda la solución',
  horas: 40,
  resumen: 'Incluye instalación física, configuración lógica, pruebas, documentación y transferencia.',
  supuesto: 'La configuración se ejecuta sobre el BOM completo. Instalación física y lógica por producto.'
};


/* ==========================================================================
   DOS ESCENARIOS · misma red, dos acentos
   A · lectura lógica por pisos del BOM v1.0 (supuestos del demo anterior).
   B · reconstrucción del diagrama v2 del cliente, recibido como imagen.
   Las coordenadas son de la maqueta; no son datos de planta ni de implantación.
   ========================================================================== */

const AP_A = [
  [-8.3, -1.9, -0.25], [-6.9, -2.2, -0.25], [-5.5, -1.9, -0.25],
  [-0.4, -1.9, -0.25], [1.0, -2.2, -0.25], [2.4, -1.9, -0.25],
  [5.9, -1.9, -0.25], [7.3, -2.2, -0.25], [8.7, -1.9, -0.25]
];
const AP_B = [-0.25, -1.55, -2.85].flatMap((y, row) => [-2.35, 0, 2.35].map(x => [x, y, 0.05 * row]));
const apName = n => `AP-${String(n).padStart(2, '0')}`;
const tipoA = n => [1,2,3,7,8,9].includes(n) ? 'gpi' : 'poe';
const tipoB = () => 'poe';

export const NODOS_A = [
  { id:'wan', nombre:'Internet', modelo:'WAN de contexto', tipo:'isp', x:0, y:8.4, z:0.15,
    subtitulo:'No es parte del BOM', resumen:'Nube de contexto para la salida WAN. El BOM no incluye proveedor, circuito ni router del operador.' },
  { id:'fgA', nombre:'FortiGate A', modelo:'FortiGate-120G', tipo:'fortigate', x:-3.4, y:6.15, z:0.15,
    subtitulo:'Perímetro · HA propuesto', resumen:'Seguridad y conectividad WAN. Miembro A de la pareja HA propuesta: recibe la WAN y enlaza al Core A con un LAG 2× DAC supuesto.' },
  { id:'fgB', nombre:'FortiGate B', modelo:'FortiGate-120G', tipo:'fortigate', x:3.4, y:6.15, z:0.15,
    subtitulo:'Perímetro · HA propuesto', resumen:'Seguridad y conectividad WAN. Miembro B de la pareja HA propuesta: recibe la WAN y enlaza al Core B con un LAG 2× DAC supuesto.' },
  { id:'coreA', nombre:'Core A', modelo:'FortiSwitch-348G', tipo:'core', x:-4.0, y:3.7, z:0.1,
    subtitulo:'Agregación 10G', resumen:'FortiSwitch-348G A. Agrega el tráfico y entrega los uplinks OM4 de FS-148F A y FS-148F B.' },
  { id:'coreB', nombre:'Core B', modelo:'FortiSwitch-348G', tipo:'core', x:4.0, y:3.7, z:0.1,
    subtitulo:'Agregación 10G', resumen:'FortiSwitch-348G B. Agrega el tráfico y entrega los uplinks OM4 de FS-148F C y FS-124G-FPOE.' },
  { id:'sw1', nombre:'FS-148F A', modelo:'FortiSwitch-148F', tipo:'access', x:-6.9, y:0.8, z:0.2,
    subtitulo:'Piso 1 · acceso', resumen:'Acceso cableado del piso 1. No da PoE: los tres AP requieren inyector GPI-145 (no incluido en el BOM) o un switch PoE adicional.' },
  { id:'sw2', nombre:'FS-148F B', modelo:'FortiSwitch-148F', tipo:'access', x:-2.7, y:0.8, z:0.2,
    subtitulo:'Piso 2 · acceso', resumen:'Acceso cableado del piso 2 y uplink OM4 al Core A. No alimenta los AP: el PoE directo lo entrega el FS-124G-FPOE.' },
  { id:'poe', nombre:'FS-124G-FPOE', modelo:'FortiSwitch-124G-FPOE', tipo:'poe', x:1.0, y:0.8, z:0.2,
    subtitulo:'Piso 2 · único PoE', resumen:'Único switch PoE del BOM, en el piso 2. Con 780 W máx. alimenta directamente a AP-04, AP-05 y AP-06.' },
  { id:'sw3', nombre:'FS-148F C', modelo:'FortiSwitch-148F', tipo:'access', x:7.3, y:0.8, z:0.2,
    subtitulo:'Piso 3 · acceso', resumen:'Acceso cableado del piso 3. No da PoE: los tres AP requieren inyector GPI-145 (no incluido en el BOM) o un switch PoE adicional.' },
  ...Array.from({length:9}, (_, i) => {
    const n = i + 1, poe = [4,5,6].includes(n);
    return { id:`ap${n}`, nombre:apName(n), modelo:'FortiAP-241K', tipo:'ap', x:AP_A[i][0], y:AP_A[i][1], z:AP_A[i][2],
      subtitulo: poe ? 'Wi‑Fi 7 · PoE directo' : 'Wi‑Fi 7 · GPI-145',
      resumen: poe
        ? `FortiAP-241K con PoE 802.3at directo desde el FS-124G-FPOE del piso 2. Enlace único.`
        : `FortiAP-241K del piso ${n <= 3 ? 1 : 3}. Sin PoE directo en el BOM: requiere inyector GPI-145 o un switch PoE adicional.` };
  })
];

export const ENLACES_A = [
  { id:'a-wan-fga', a:'wan', b:'fgA', tipo:'wan' },
  { id:'a-wan-fgb', a:'wan', b:'fgB', tipo:'wan' },
  { id:'a-ha', a:'fgA', b:'fgB', tipo:'ha', rotulo:'HA supuesto' },
  { id:'a-fga-coreA', a:'fgA', b:'coreA', tipo:'fabric', rotulo:'LAG 2× DAC supuesto' },
  { id:'a-fgb-coreB', a:'fgB', b:'coreB', tipo:'fabric', rotulo:'LAG 2× DAC supuesto' },
  { id:'a-core-core', a:'coreA', b:'coreB', tipo:'fabric', rotulo:'LAG 2× DAC supuesto' },
  { id:'a-coreA-sw1', a:'coreA', b:'sw1', tipo:'fabric', rotulo:'OM4 · 10G' },
  { id:'a-coreA-sw2', a:'coreA', b:'sw2', tipo:'fabric', rotulo:'OM4 · 10G' },
  { id:'a-coreB-poe', a:'coreB', b:'poe', tipo:'fabric', rotulo:'OM4 · 10G' },
  { id:'a-coreB-sw3', a:'coreB', b:'sw3', tipo:'fabric', rotulo:'OM4 · 10G' },
  ...[1,2,3].flatMap(i => [{ id:`a-sw1-ap${i}`, a:'sw1', b:`ap${i}`, tipo:tipoA(i) }]),
  ...[4,5,6].flatMap(i => [{ id:`a-poe-ap${i}`, a:'poe', b:`ap${i}`, tipo:'poe' }]),
  ...[7,8,9].flatMap(i => [{ id:`a-sw3-ap${i}`, a:'sw3', b:`ap${i}`, tipo:tipoA(i) }])
];

export const NODOS_B = [
  { id:'isp1', nombre:'ISP 1', modelo:'Proveedor 1', tipo:'isp', x:-4.6, y:9.45, z:0.35,
    subtitulo:'SD-WAN', resumen:'Proveedor de servicio 1. La imagen lo muestra dentro de SD-WAN con enlace al FortiGate primario y al secundario.' },
  { id:'isp2', nombre:'ISP 2', modelo:'Proveedor 2', tipo:'isp', x:4.6, y:9.45, z:0.35,
    subtitulo:'SD-WAN', resumen:'Proveedor de servicio 2. La imagen lo muestra dentro de SD-WAN con enlace al FortiGate primario y al secundario.' },
  { id:'fgPri', nombre:'FG primario', modelo:'FortiGate-120G', tipo:'fortigate', x:-4.6, y:7.1, z:0.2,
    subtitulo:'Perímetro · SD-WAN', resumen:'FortiGate primario: seguridad y conectividad WAN. Recibe ISP 1 e ISP 2 por SD-WAN y tiene enlace a los dos FortiSwitch Core.' },
  { id:'fgSec', nombre:'FG secundario', modelo:'FortiGate-120G', tipo:'fortigate', x:4.6, y:7.1, z:0.2,
    subtitulo:'Perímetro · SD-WAN', resumen:'FortiGate secundario: seguridad y conectividad WAN. Recibe ISP 1 e ISP 2 por SD-WAN y tiene enlace a los dos FortiSwitch Core.' },
  { id:'core1', nombre:'Core 1', modelo:'FortiSwitch-348G', tipo:'core', x:-4.6, y:4.65, z:0.1,
    subtitulo:'FortiSwitch Core', resumen:'FortiSwitch Core 1: distribución y enlaces redundantes. Enlaza con ambos FortiGate, con Core 2, con el FortiSwitch PoE y con los Borde 1 y 3.' },
  { id:'core2', nombre:'Core 2', modelo:'FortiSwitch-348G', tipo:'core', x:4.6, y:4.65, z:0.1,
    subtitulo:'FortiSwitch Core', resumen:'FortiSwitch Core 2: distribución y enlaces redundantes. Enlaza con ambos FortiGate, con Core 1, con el FortiSwitch PoE y con los Borde 1 y 3.' },
  { id:'poe', nombre:'FortiSwitch PoE', modelo:'FortiSwitch-124G-FPOE', tipo:'poe', x:0, y:2.05, z:0.1,
    subtitulo:'Único PoE · 9 AP', resumen:'Único FortiSwitch PoE del diseño v2. Recibe dos uplinks (Core 1 y Core 2) y conecta los nueve FortiAP-241K. Es el punto único de falla del Wi‑Fi: cada AP tiene un solo enlace Ethernet.', riesgo:true },
  { id:'b1', nombre:'Borde 1', modelo:'FortiSwitch-148F', tipo:'border', x:-4.9, y:-4.9, z:0.1,
    subtitulo:'2 uplinks · Core 1 y 2', resumen:'FortiSwitch Borde 1 de la imagen v2. Tiene dos uplinks: uno a Core 1 y otro a Core 2. No se muestran sus equipos finales.' },
  { id:'b2', nombre:'Borde 2', modelo:'FortiSwitch-148F', tipo:'border', x:0, y:-5.3, z:0.1,
    subtitulo:'Enlaces no indicados', resumen:'FortiSwitch Borde 2 de la imagen v2. El diagrama solo dice «Enlaces no indicados»: no se asume ningún enlace ni se inventa su destino.', riesgo:true, sinEnlaces:true },
  { id:'b3', nombre:'Borde 3', modelo:'FortiSwitch-148F', tipo:'border', x:4.9, y:-4.9, z:0.1,
    subtitulo:'2 uplinks · Core 1 y 2', resumen:'FortiSwitch Borde 3 de la imagen v2. Tiene dos uplinks: uno a Core 1 y otro a Core 2. No se muestran sus equipos finales.' },
  ...Array.from({length:9}, (_, i) => ({ id:`ap${i+1}`, nombre:apName(i+1), modelo:'FortiAP-241K', tipo:'ap', x:AP_B[i][0], y:AP_B[i][1], z:AP_B[i][2],
    subtitulo:'Wi‑Fi 7 · 1 enlace', resumen:'FortiAP-241K independiente con un enlace Ethernet al FortiSwitch PoE. Los dos uplinks del switch PoE no le dan doble conectividad individual: si el PoE falla, el AP queda sin enlace.' }))
];

export const ENLACES_B = [
  { id:'b-isp1-pri', a:'isp1', b:'fgPri', tipo:'wan' },
  { id:'b-isp1-sec', a:'isp1', b:'fgSec', tipo:'wan' },
  { id:'b-isp2-pri', a:'isp2', b:'fgPri', tipo:'wan' },
  { id:'b-isp2-sec', a:'isp2', b:'fgSec', tipo:'wan' },
  { id:'b-pri-core1', a:'fgPri', b:'core1', tipo:'fabric' },
  { id:'b-pri-core2', a:'fgPri', b:'core2', tipo:'fabric' },
  { id:'b-sec-core1', a:'fgSec', b:'core1', tipo:'fabric' },
  { id:'b-sec-core2', a:'fgSec', b:'core2', tipo:'fabric' },
  { id:'b-core-core', a:'core1', b:'core2', tipo:'fabric', rotulo:'Enlace entre cores' },
  { id:'b-core1-poe', a:'core1', b:'poe', tipo:'poe' },
  { id:'b-core2-poe', a:'core2', b:'poe', tipo:'poe' },
  { id:'b-core1-b1', a:'core1', b:'b1', tipo:'fabric' },
  { id:'b-core2-b1', a:'core2', b:'b1', tipo:'fabric' },
  { id:'b-core1-b3', a:'core1', b:'b3', tipo:'fabric' },
  { id:'b-core2-b3', a:'core2', b:'b3', tipo:'fabric' },
  ...Array.from({length:9}, (_, i) => ({ id:`b-poe-ap${i+1}`, a:'poe', b:`ap${i+1}`, tipo:'poe' }))
];

const pasosA = [
  { id:'mapa', label:'Mapa', title:'La red, repartida por pisos',
    caption:'El BOM v1.0 llevado a cuatro niveles ilustrativos',
    text:'El mismo BOM de 17 equipos activos se organiza aquí como una red por pisos: MDF con perímetro y núcleo, tres niveles de acceso y nueve FortiAP-241K en grupos de tres. No hay torre ni decoración: solo la red y su lógica.',
    tags:['17 equipos activos','9 AP · 3 por piso','BOM v1.0 · 12 meses'], foco:[] },
  { id:'nucleo', label:'Núcleo', title:'HA y núcleo 10G en el centro',
    caption:'Dos FortiGate y dos FortiSwitch-348G sostienen la red',
    text:'Dos FortiGate-120G forman el perímetro en alta disponibilidad y dos FortiSwitch-348G hacen la agregación. Los LAG de DAC y el HA son supuestos de diseño del demo anterior: el BOM no detalla puertos ni configuración.',
    tags:['2× FortiGate-120G','2× FortiSwitch-348G','HA + LAG supuestos'], foco:['wan','fgA','fgB','coreA','coreB'] },
  { id:'acceso', label:'Acceso', title:'Cuatro salidas, tres pisos',
    caption:'Cuatro uplinks OM4: FS-148F A/B, FS-148F C y FS-124G-FPOE',
    text:'Cuatro enlaces OM4 de 10G bajan del núcleo. FS-148F A, FS-148F B y FS-148F C dan acceso cableado; el FS-124G-FPOE suma energía al piso 2. Tres AP por piso completan la cobertura Wi‑Fi 7.',
    tags:['4 uplinks OM4','FS-148F ×3 + FS-124G-FPOE','PoE 802.3at · 780 W máx.'], foco:['coreA','coreB','sw1','sw2','sw3','poe'] },
  { id:'poe', label:'PoE / riesgo', title:'Un piso con PoE, dos con cojera',
    caption:'6 AP necesitan GPI-145: no está incluido en el BOM',
    text:'Solo el piso 2 recibe PoE directo desde el FS-124G-FPOE y alimenta a AP-04, AP-05 y AP-06. En los pisos 1 y 3 los otros seis AP dependen de inyectores GPI-145 o de un switch PoE adicional: no están en las 32 unidades del BOM.',
    tags:['PoE directo: 3 AP','GPI-145: 6 AP','Suministro pendiente'],
    foco:['sw1','sw3','poe','ap1','ap2','ap3','ap4','ap5','ap6','ap7','ap8','ap9'],
    alerta:'6 de 9 AP sin PoE dentro del BOM → falta GPI-145 o un switch PoE adicional' }
];

const pasosB = [
  { id:'mapa', label:'Mapa', title:'Diseño v2: todo el Wi‑Fi bajo un PoE',
    caption:'Dos ISP, dos capas redundantes… y nueve AP en un solo switch',
    text:'El diseño v2 reorganiza el mismo BOM en dos capas. Arriba, dos ISP entran por SD-WAN a los dos FortiGate. Abajo, los FortiSwitch-348G forman el núcleo y un único FortiSwitch PoE concentra los nueve FortiAP-241K. Los Core 1/2 se leen como los 2× FS-348G, los Borde 1/2/3 como los 3× FS-148F y el FortiSwitch PoE como el FS-124G-FPOE: el diagrama los nombra por rol.',
    tags:['SD-WAN · 2 ISP','2× Core · 1× PoE','2× FG · 3× Borde · 9× AP'], foco:[] },
  { id:'sdwan', label:'SD-WAN', title:'Dos ISP, dos FortiGate',
    caption:'Cada proveedor entra a los dos FortiGate a través del SD-WAN',
    text:'La imagen muestra ISP 1 e ISP 2 dentro de la caja SD-WAN y desde allí enlaza con el FortiGate primario y el secundario. En el perímetro, cada FortiGate también tiene un enlace hacia cada uno de los dos Core: cuatro enlaces en total.',
    tags:['2× ISP','SD-WAN','4 enlaces FG ↔ Core'], foco:['isp1','isp2','fgPri','fgSec'] },
  { id:'nucleo', label:'Núcleo', title:'Core en espejo, PoE con dos uplinks',
    caption:'Core 1 y Core 2 se enlazan entre sí y ambos suben al FortiSwitch PoE',
    text:'Los dos FortiSwitch-348G se conectan entre sí y cada uno entrega un uplink al FortiSwitch PoE. Son los dos uplinks redundantes que destaca el diagrama. Nada de esto duplica el enlace Ethernet individual de cada AP: la redundancia termina en el switch PoE.',
    tags:['Core 1 ↔ Core 2','2 uplinks Core ↔ PoE','FS-124G-FPOE · 780 W máx.'], foco:['fgPri','fgSec','core1','core2','poe'] },
  { id:'riesgo', label:'Riesgo', title:'Dos uplinks no son doble Wi‑Fi',
    caption:'Un solo FortiSwitch PoE concentra los 9 AP y su alimentación',
    text:'El FortiSwitch PoE es el único punto por el que pasan los nueve FortiAP-241K. Si falla, los nueve AP pierden conectividad y energía. Los dos uplinks hacia los cores solo hacen redundante el enlace del switch; cada AP tiene un único enlace Ethernet según el propio pie del diagrama.',
    tags:['1 PoE → 9 AP','1 enlace por AP','Punto único de falla'],
    foco:['core1','core2','poe','ap1','ap2','ap3','ap4','ap5','ap6','ap7','ap8','ap9'],
    alerta:'1 FortiSwitch PoE concentra los 9 FortiAP-241K · punto único de falla' },
  { id:'bordes', label:'Bordes', title:'Dos bordes redundantes; uno sin enlaces indicados',
    caption:'Borde 1 y Borde 3 van a ambos cores · Borde 2 no tiene enlaces dibujados',
    text:'FortiSwitch Borde 1 y Borde 3 tienen dos uplinks, uno a cada core. Del Borde 2 la imagen solo dice «Enlaces no indicados»: no se puede asumir a qué se conecta. Los tres usan los FS-148F del mismo BOM y el diagrama no muestra sus equipos finales.',
    tags:['Borde 1 ↔ Core 1 + Core 2','Borde 3 ↔ Core 1 + Core 2','Borde 2: sin enlaces indicados'],
    foco:['core1','core2','b1','b2','b3'] }
];

export const ESCENARIOS = [
  {
    id:'a', letra:'A', nombre:'Por pisos', alias:'Lectura del mismo BOM',
    titulo:'La red, repartida por pisos', subtitulo:'Una lectura lógica del BOM v1.0 en cuatro niveles ilustrativos.',
    tabResumen:'4 uplinks OM4 · 3 AP por piso · GPI-145 por validar',
    nodos:NODOS_A, enlaces:ENLACES_A, pasos:pasosA,
    etiquetaFuente:'Escenario A · lectura por pisos',
    pie:'Supuestos heredados del demo anterior: HA, LAG de DAC, 4 uplinks OM4 y 3 AP por piso. No es un plano de implementación.'
  },
  {
    id:'b', letra:'B', nombre:'Diseño v2', alias:'Diagrama v2 del cliente',
    titulo:'Diseño v2: todo el Wi‑Fi bajo un PoE', subtitulo:'Reconstrucción fiel del diagrama v2 recibido como imagen: SD-WAN, cores espejo y un único FortiSwitch PoE.',
    tabResumen:'2 ISP SD-WAN · 2 uplinks al PoE · 1 enlace por AP',
    nodos:NODOS_B, enlaces:ENLACES_B, pasos:pasosB,
    etiquetaFuente:'Escenario B · diseño v2',
    pie:'Reconstrucción del diagrama v2. Core 1/2 = 2× FS-348G; Borde 1/2/3 = 3× FS-148F; FortiSwitch PoE = FS-124G-FPOE. Borde 2: enlaces no indicados.'
  }
];

export const ESCENARIO_POR_ID = Object.fromEntries(ESCENARIOS.map(e => [e.id, e]));

export const LEYENDA = [
  { tipo:'wan', etiqueta:'WAN / SD-WAN', color:'#aa7b2c', dashed:false },
  { tipo:'fabric', etiqueta:'Núcleo y uplinks', color:'#2d706c', dashed:false },
  { tipo:'ha', etiqueta:'HA supuesto', color:'#9e5f2a', dashed:true },
  { tipo:'poe', etiqueta:'PoE / acceso Wi‑Fi', color:'#b64c2e', dashed:false },
  { tipo:'gpi', etiqueta:'GPI-145 · fuera del BOM', color:'#9e5f2a', dashed:true }
];

export const NOTAS = [
  'Escenario A: lectura lógica del BOM v1.0 en los cuatro niveles ilustrativos del demo anterior. No es un plano final ni corresponde necesariamente al número real de pisos.',
  'Escenario A: el HA entre los FortiGate, el LAG 2× DAC, la distribución de 3 AP por piso y los 4 uplinks OM4 son supuestos de diseño. El BOM no detalla puertos ni configuración.',
  'Escenario A: el FS-124G-FPOE está solo en el piso 2 y alimenta 3 AP. Los otros 6 AP requieren GPI-145 o un switch PoE adicional: no están en las 32 unidades del BOM.',
  'Escenario B: reconstrucción del diagrama v2 recibido como imagen. La correspondencia por rol se infiere del mismo BOM: Core 1/2 = 2× FS-348G; Borde 1/2/3 = 3× FS-148F; FortiSwitch PoE = FS-124G-FPOE.',
  'Escenario B: el diagrama destaca dos uplinks del FortiSwitch PoE, no doble conectividad de cada AP. Cada FortiAP-241K tiene un único enlace Ethernet. Borde 2 aparece con «Enlaces no indicados»: no se asume conexión. Los equipos finales de los bordes no se muestran.',
  'No son parte del BOM: ISP, DAC, transceptores, cableado, inyectores GPI-145, racks, PDU ni UPS. Las dos nubes ISP de B son contexto del proveedor.',
  'Maqueta conceptual e ilustrativa. Posiciones, alturas y flujos son una lectura visual; no sustituyen un diseño de detalle ni una configuración validada.'
];
