# Design — RED VIVA · Topología 3D en dos escenarios

**Direction:** *La revista de obra, ahora como atlas de red.* Una portada editorial de arquitectura que se
convierte en una lámina comparativa: dos topologías, el mismo BOM, tinta y terracota sobre papel.
**Surface:** `index.html` · Experience · light paper world · seed: `seed:76e805152936ff72` (dirección heredada
del rediseño anterior; aquí el mundo se traslada del edificio a la red).
**Authority:** pin del usuario (letras grandes, terracota+claro tipo Claude Code, revista) + verdad en `PRODUCT.md`.

## Idea en una frase

La red deja de ser un edificio y pasa a ser **un reportaje gráfico de dos topologías**: un mapa aéreo de
dispositivos de papel y tinta, con historia, riesgo y evidencia dibujada.

## Mundo, material y paleta

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#f1e9db` | Papel cálido, grano sutil |
| `--ink` | `#271d17` | Tinta café: cabecera, texto, riel de pasos |
| `--ink-soft` | `#4c3d31` | Cuerpo y etiquetas |
| `--muted` | `#655447` | Metadatos legibles |
| `--coral` | `#b64c2e` | Terracota de acción y bloque historia |
| `--coral-soft` | `#8f3a22` | Terracota profundo para botones/etiquetas AA |
| `--edge-wan` | `#aa7b2c` | WAN / SD-WAN (líneas oro) |
| `--edge-fabric` | `#2d706c` | Núcleo, uplinks y HA (petróleo) |
| `--edge-poe` | `#b64c2e` | PoE / acceso Wi‑Fi |
| `--edge-gpi` | `#9e5f2a` | GPI‑145 supuesto, línea discontinua |

- **Material:** papel mate + placas de hardware oscuras (café/oliva) con frontal estilizado y borde de acento;
  etiquetas como recortes de papel con borde tinta; líneas como hilos de color con partículas.
- **No** hay GLB ni fachada: cualquier asociación con un edificio sería una metáfora, no una geometría.
- El bloque historia es terracota profundo (`#b04b2f → #a34027`); el papel de la ficha es `#fbf6ec`.
- Estado *riesgo*: etiqueta terracota, anillo pulsante en PoE/Borde 2; el chip de alerta es tinta con canto coral.

## Tipografía (receta typeset)

- **Bricolage Grotesque 400–800** (variable local): titulares, nombres de dispositivo, cifras.
- **Instrument Serif 400 itálica**: acento editorial del h1, “Dos escenarios.”, y títulos de historia.
- **Atkinson Hyperlegible Next 400–700**: lectura, etiquetas de UI y cuerpo. Mono del sistema para folios.
- Titular: `clamp(48px, 4.35vw, 68px)`, interlínea .82, tracking −.065em; acento serif 1.19em en terracota.
- Historia: serif 35px / .93; cuerpo 13.2px / 1.43; metadatos 11px mínimo; piso duro de 11px en texto funcional.
- `text-wrap: balance` para títulos; cuerpo con medida ≤ 38ch en el lede y ~288px en historia.
- El titular vive en la columna izquierda, no es un banner centrado: convive con el selector editorial A/B.
- **Contraste:** ink/papel 13.67:1; soft 8.63:1; muted ≥5.0:1 en el peor extremo del gradiente; terracota/papel
  4.29:1 (sólo texto grande); cuerpo de historia ≥4.97:1; botón 7.13:1. `--dim` se igualó al café legible.

## Composición

**Desktop ≥1121px** · `350px / 1fr / 340px`, app padding 12/30/10, gap 22, altura 1440×900.
- Izquierda: h1 en tres líneas, lede, nota; **Escenario** con dos botones grandes A/B (letra en círculo,
  nombre, resumen y una línea de diferencia); **Claves del mapa** con 4–5 muestras de línea y enlace a fuentes.
  Todo en secciones planas con filete; no hay tarjetas apiladas en la izquierda.
- Centro: placa 3D enmarcada en tinta, 646×742 a 1440×900; HUD en papel; chip de alerta alineado arriba-izquierda;
  caption de paso abajo-izquierda; etiquetas de nodo flotantes.
- Derecha: bloque terracota con etiqueta de escenario, título serif, texto, chips y pie de supuestos; ficha rápida
  en papel con cuatro filas y botón BOM al pie. `credits` oculto para que no puje scroll innecesario.
- Pie: riel tinta de 4 pasos (A) o 5 (B), con números, etiquetas cortas y línea de progreso; `tourState` dinámico.
- Escenario A: 18 nodos (17 equipos + WAN de contexto) y 19 enlaces. B: 19 nodos (17 equipos + 2 ISP) y 24 enlaces.

**Adaptive**
- `≤1280`: 310 / 1fr / 314, gap 16; el resumen largo de cada escenario se oculta; chip de contador HUD se oculta.
- `1121–1300`: etiquetas AP 10px para el mapa A (donde el ancho central es menor); sin tocar textos.
- `≤1120`: 2 columnas `280px + 1fr`; la historia y la ficha se colocan debajo en dos columnas; página con scroll.
- `≤900`: una columna: placa 3D → h1 y controles → historia+ficha → riel de pasos. La leyenda lateral se oculta.
- `≤620`: escenario a ancho completo; HUD comprimido; riel no sticky; **mode compacto**: las etiquetas AP se
  ocultan (`:not(.is-active)`) y sólo aparecen al seleccionar el AP por canvas. El caption hace wrap real.
- `≤350`: se reserva más margen superior para el HUD de dos líneas; rótulo FS‑124G‑FPOE sube 22px en A y se
  compacta la tipografía de etiquetas. Cero solape probado en 320.

## Maqueta 3D

- `PerspectiveCamera` 32°, dirección fija az 14° / elev 12°; OrbitControls con azimut limitado ±47°, zoom 8–58.
- Encuadre automático desde bounding box + padding; foco por `paso.foco` (filtra nodos y reencuadra con tween).
- **Ficha de dispositivo:** caja oscura redondeada por color de rol; frontal CanvasTexture con nombre, subtítulo,
  puertos estilizados (no ficha técnica) y borde de acento. Las nubes ISP son grupos de esferas marfil.
- **AP:** base cilíndrica marfil, corona y anillo terracota/ámbar; halo y onda pulsante. En A los AP del piso 1 y 3
  usan ámbar (GPI‑145) y los del piso 2 terracota (PoE). En B todos cuelgan del PoE terracota.
- **Enlaces:** tubos curva Bézier (radio .034–.038) para líneas continuas; `LineDashedMaterial` para HA y GPI.
  Partículas glow (`PointsMaterial`, 2 por enlace, 1 en HA) avanzan en la dirección de la relación. Varias rutas
  se abren en Z o en arco para evitar cruces (p. ej. FG↔Core y Core↔Borde opuestos).
- **Étiquetas HTML** con proyección por frame: recortes de papel con borde tinta. En el mapa A, AP‑02/05/08 suben
  una fila (`is-staggered`, 34px) para no solaparse; en móvil sólo visibles las principales. Los nodos atenuados
  bajan a escala .74 y su etiqueta a 22% de opacidad.
- **Riesgo:** anillo pulsante alrededor del FortiSwitch PoE en B; Borde 2 tiene anillo discontinuo y etiqueta en
  terracota. El chip de alerta dice literalmente que un PoE concentra los 9 AP; la historia explica que los dos
  uplinks no son doble conexión por AP.

## Movimiento

- **Una entrada:** `hojaEntra` con blur 6→0, translateY 16→0, 0.72s, curva expo; portada y paneles se escalonan.
- **Cambio de paso:** `pageTurn` de título/texto/chips (0.42 s) + tween de cámara 0.92 s exponencial.
- **Escena:** partículas direccionales a lo largo de las curvas, onda/halo de AP, anillo de riesgo con respiración.
  Todo se actualiza en un solo `requestAnimationFrame`; geometrías y texturas reutilizadas.
- `prefers-reduced-motion` acorta transiciones y elimina tweens no esenciales.
- Teclado: `1–5` pasos, `←/→`, `A/B`, `Espacio` reproduce/pausa salvo foco en botón, `Esc` limpia selección o
  vuelve al inicio. `aria-live` en historia y alertas.
- **Evidencia B:** botón «Ver diagrama v2» fijado junto al BOM en la ficha; abre un diálogo nativo con la lámina
  redibujada (2400×3200) y enlaces al PNG y al original. En A permanece oculto. En ≤900 px los botones de la ficha
  dejan de ser fijos para no tapar contenido.

## Fidelidad de datos y anti-invención

- A es una **lectura lógica** de supuestos heredados; se etiqueta HA, LAG, 3 AP/piso y 4 OM4 como supuestos.
  El único PoE es FS-124G-FPOE del piso 2; 6 AP requieren GPI-145 fuera del BOM.
- B es **reconstrucción literal** del diagrama v2: todos sus enlaces dibujados (24) y ninguno más. Borde 2 no
  tiene enlaces indicados; no se conecta. Los dos uplinks al PoE y cada uno de sus 9 enlaces a AP sí están.
- El mapeo de modelos B por rol (Core=FS-348G, Borde=FS-148F, PoE=FS-124G-FPOE) y la lectura FG‑A→Core‑A /
  FG‑B→Core‑B de A están declarados en notas visibles, en `datos.js` y en `qa.json`.
- Los frontales portuarios son estilizados: no cuentan puertos ni representan configuración real.

## Verificación y mantenimiento

- `npm run verify` → integridad de BOM, datos de ambos grafos, privacidad, fuentes y autocontenido.
- QA Edge 159 headless: 43/43 funcional + 25/25 del diagrama v2; barrido 54 combinaciones (escenario × paso ×
  6 anchos): 0 problemas; 0 errores JS/consola/peticiones; 139 verificaciones estáticas. Detalle en `qa.json`.
- En 320 px el caption compacto oculta solo su subtítulo para no tapar las etiquetas de borde; el texto completo
  permanece en el panel de historia.
- Impeccable `shape`/`typeset`: mundo editorial claro con tipos a gran escala y jerarquía de tres voces; la
  dirección hereda el pin del usuario. Cumple piso de 11px, contraste AA, foco visible, reduced motion.
- No cambiar la topología B por estética: primero `datos.js`, luego `npm run verify`.
- El repo anterior y el demo del edificio quedan intactos; este repo no carga su GLB ni su maqueta.
