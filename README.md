# RED VIVA · Topología 3D en dos escenarios

**Demo:** [https://mrcastillof.github.io/red-viva-3d-dos-escenarios/](https://mrcastillof.github.io/red-viva-3d-dos-escenarios/)  
**Repositorio:** [github.com/MrCastilloF/red-viva-3d-dos-escenarios](https://github.com/MrCastilloF/red-viva-3d-dos-escenarios)

![RED VIVA · Escenario A](assets/capturas/01-escenario-a.png)

Dos topologías de red en 3D, comparables con un clic, usando **el mismo BOM Fortinet**:

| Escenario | Qué cuenta |
|---|---|
| **A · Por pisos** | Lectura lógica del BOM v1.0 en los cuatro niveles ilustrativos del demo original: MDF con perímetro y núcleo, tres pisos con acceso y 3 AP cada uno. |
| **B · Diseño v2** | Reconstrucción del diagrama v2 recibido como imagen: dos ISP por SD-WAN, dos FortiGate, dos Core, un único FortiSwitch PoE para los nueve FortiAP-241K y tres switches de borde. |

**No es un edificio.** Esta pieza no incluye torre, GLB arquitectónico ni fachada: es una topología de red 3D
construida con dispositivos, enlaces, zonas y flujos.

> **Caso anonimizado.** El repositorio, la interfaz, los metadatos y las capturas no contienen nombre del
> cliente, contactos ni precios. La imagen de referencia se incluye renombrada, sólo como insumo de diseño.

## Las dos lecturas

### Escenario A · mismo BOM, lectura por pisos

- **Perímetro:** 2× FortiGate-120G en HA propuesto; nube WAN de contexto.
- **Núcleo:** 2× FortiSwitch-348G con un enlace lógico de agregación (LAG de DAC supuesto).
- **Acceso:** FS-148F A (piso 1), FS-148F B + FS-124G-FPOE (piso 2), FS-148F C (piso 3).
- **Uplinks:** 4 enlaces OM4 de 10G, uno por cada switch de acceso hacia el core.
- **Wi‑Fi:** 9× FortiAP-241K, 3 por piso.
- **PoE:** sólo el FS-124G-FPOE del piso 2 alimenta directamente AP‑04, AP‑05 y AP‑06.
- **Pendiente:** los otros 6 AP están en pisos con FS-148F sin PoE; necesitan inyector **GPI‑145** o un switch
  PoE adicional, que **no están en las 32 unidades del BOM**. En el mapa se marcan con línea ámbar discontinua.
- **Supuestos heredados:** HA, LAG, distribución de 3 AP/piso, 4 uplinks OM4 y asociación FG‑A→Core‑A /
  FG‑B→Core‑B son la lectura lógica del demo anterior; el BOM no define puertos ni configuración.

### Escenario B · diseño v2

Reconstrucción fiel del diagrama v2. Sus 24 enlaces lógicos son:

- 4 WAN: ISP 1 e ISP 2 entran por SD‑WAN a **ambos** FortiGate.
- 4 FG ↔ Core: cada FortiGate baja a **ambos** FortiSwitch Core.
- 1 enlace Core 1 ↔ Core 2.
- **2 uplinks** de los Core al **único FortiSwitch PoE**.
- **2 uplinks** de los Core a Borde 1 y **2 uplinks** a Borde 3.
- **9 enlaces Ethernet**, uno del FortiSwitch PoE a cada FortiAP-241K.
- **Borde 2:** el diagrama dice «Enlaces no indicados». No se dibuja ninguna conexión ni se inventa su destino.

**Riesgo principal:** los dos uplinks del FortiSwitch PoE hacen redundante el enlace del switch hacia los cores,
**no** la conexión individual de cada AP. Si ese único FortiSwitch PoE falla, los nueve FortiAP-241K quedan sin
conectividad y sin alimentación. La gráfica no muestra doble conexión por AP: muestra dos uplinks del switch.

**Correspondencia con el mismo BOM (inferida por rol, porque el diagrama no da modelos):** Core 1 y Core 2 =
2× FortiSwitch-348G; Borde 1/2/3 = 3× FortiSwitch-148F; FortiSwitch PoE = el único FortiSwitch-124G-FPOE.
Los ISP son contexto externo, no equipos del BOM.

## BOM v1.0 curado (sin precios)

| # | Producto | No. de parte | Cant. |
|---:|---|---|---:|
| 1 | FortiGate-120G (FortiCare Premium + FortiGuard UTP, 12 meses) | FG-120G-BDL-950-12 | 2 |
| 2 | FortiAP-241K (Wi‑Fi 7, región A) | FAP-241K-A | 9 |
| 3 | FortiCare Premium Support · FortiAP-241K, 12 meses | FC-10-P241K-247-02-12 | 9 |
| 4 | FortiSwitch-148F | FS-148F | 3 |
| 5 | FortiCare Premium Support · FortiSwitch-148F, 12 meses | FC-10-148FN-247-02-12 | 3 |
| 6 | FortiSwitch-124G-FPOE | FS-124G-FPOE | 1 |
| 7 | FortiCare Premium Support · FortiSwitch-124G-FPOE, 12 meses | FC-10-S24GF-247-02-12 | 1 |
| 8 | FortiSwitch-348G | FS-348G | 2 |
| 9 | FortiCare Premium Support · FortiSwitch-348G, 12 meses | FC-10-348GN-247-02-12 | 2 |

**17 equipos activos · 32 unidades · 9 líneas · 12 meses.** Además, **40 h de configuración, aprovisionamiento y
activación** como servicio complementario (sin precio). El BOM v1.0 completo es el mismo en ambos escenarios.

## Dirección visual y tipografía

**RED VIVA** es la edición de red de la familia editorial *EDIFICIO VIVO*: periódico de arquitectura convertido
en atlas de topología.

- **Papel cálido** `#f1e9db`, **tinta café** `#271d17`, **terracota** `#b64c2e` y acentos ocre / salvia / petróleo.
- **Bricolage Grotesque** variable para titulares y jerarquías; **Instrument Serif** itálica para el gran acento
  editorial; **Atkinson Hyperlegible Next** para lectura; mono local para folios e IDs. Todo auto-hospedado.
- **Tipografía a gran escala:** titular `clamp(48px, 4.35vw, 68px)`, historia en serif 35px; texto funcional
  mínimo 11px; contraste AA; `text-wrap:balance` en títulos y medida de lectura controlada.
- **Maqueta de tinta sobre papel:** dispositivos como placas de hardware con frontal estilizado, APs en discos
  terracota/ámbar, nubes marfil, enlaces curvos con partículas y etiquetas HTML ancladas al espacio 3D.
- **Composición:** 3 columnas asimétricas `350 / 1fr / 340`; historia en bloque terracota; ficha de escenario en papel;
  riel inferior en tinta. A ≤1120 pasa a 2 columnas y a ≤900 a una columna.
- **Movimiento:** una entrada `hojaEntra` al cargar, giro editorial al cambiar de paso, partículas direccionales
  y pulsos de AP. Respeta `prefers-reduced-motion`. Sin bloom ni postproceso pesado.

![RED VIVA · Diseño v2](assets/capturas/02-escenario-b.png)

## Controles

| Acción | Cómo |
|---|---|
| Cambiar escenario | Botones **A · Por pisos** / **B · Diseño v2** o teclas `A` / `B` |
| Steps del escenario | Riel inferior o teclas `1`–`5`; `←`/`→` mueven al anterior/siguiente |
| Reproducir / pausar | Botón **Reproducir recorrido** o `Espacio` cuando el foco no está en un botón |
| Orbitar / acercar | Arrastrar / rueda (o gesto táctil) |
| Ver un equipo | Clic en su etiqueta o directamente en la placa 3D |
| Volver a la ficha | Enlace **← Volver a la ficha del escenario** o `Esc` |
| Reiniciar vista | **Vista general** |
| BOM y fuentes | **BOM completo**, **Ver las 9 líneas del BOM**, **Supuestos, fuentes y límites** |
| Diagrama v2 (solo B) | Botón **Ver diagrama v2** en la ficha rápida: abre la lámina mejorada y los enlaces al PNG y al original recibido |

Los cinco pasos de B son `Mapa → SD-WAN → Núcleo → Riesgo → Bordes`. Los cuatro de A son `Mapa → Núcleo →
Acceso → PoE / riesgo`. Al cambiar de paso, los nodos fuera de foco se atenúan; los enlaces activos permanecen
visibles. En móvil se ocultan las etiquetas de los AP para no saturar; al tocar un AP en la escena aparece su
etiqueta y su ficha.

## Fuentes y límites (resumen)

- **A** = lectura lógica del BOM en los niveles ilustrativos del demo anterior. No es un plano real.
- **B** = reconstrucción literal del diagrama v2 en lo que está dibujado. No se asume nada donde no hay enlace
  (Borde 2). La asignación de modelos por rol es una inferencia para cuadrar el mismo BOM.
- **No están en el BOM:** ISP, DAC, transceptores OM4, cableado Cat6A, inyectores GPI‑145, racks, PDU ni UPS.
- **Ilustrativo:** posiciones, alturas, grosores, colores, partículas y frontales estilizados. No representan VLAN,
  direccionamiento, puertos concretos, radios ni configuración. No hay precios ni datos del cliente.

La lista completa de supuestos está dentro de la demo (**Supuestos, fuentes y límites**) y en `datos.js`.
El insumo B anonimizado está en [`assets/referencia/diseno-v2.png`](assets/referencia/diseno-v2.png), y su
redibujo en `assets/referencia/diseno-v2-mejorado.png`.

## Diagrama v2 mejorado (evidencia)

El diagrama v2 recibido se redibujó como lámina vectorial a **2400×3200** sin cambiar nodos, enlaces ni notas:
se aclaró la jerarquía, se rotularon los modelos del BOM y se destacó el riesgo del único FortiSwitch PoE para
los nueve FortiAP-241K. El **escenario B** añade el botón **Ver diagrama v2** en la ficha rápida; abre un
diálogo con la lámina completa, un enlace al PNG y otro al original recibido. En A el botón no se muestra.

- Lámina: [`assets/referencia/diseno-v2-mejorado.png`](assets/referencia/diseno-v2-mejorado.png)
- Fuente editable: [`source/diagrama-v2-mejorado.html`](source/diagrama-v2-mejorado.html) (SVG con fuentes locales)
- Original recibido: [`assets/referencia/diseno-v2.png`](assets/referencia/diseno-v2.png)

![Modal del diagrama v2 mejorado](assets/capturas/10-diagrama-v2-modal.png)

## Arquitectura

| Ruta | Uso |
|---|---|
| `index.html` | Único documento autoejecutable: UI, diálogos, SVG de iconos y metadatos. |
| `topologia.css` | Capa visual propia: escenarios, etiquetas HTML de nodos, leyenda, alertas, tips y responsive. |
| `styles.css` | Base visual heredada (papel, fuentes, tipografía, modal, responsive) del rediseño editorial. |
| `app.js` | Motor Three.js: escena, cámara, nodos, enlaces, partículas, foco, selección, pasos y API. |
| `datos.js` | **Fuente única editable:** BOM, totales, servicios, notas, nodos, enlaces y pasos de A y B. |
| `assets/fonts/` | Bricolage Grotesque, Instrument Serif y Atkinson Hyperlegible Next (WOFF2 + OFL). |
| `assets/referencia/diseno-v2.png` | Diagrama v2 recibido como imagen (nombre de archivo anonimizado). |
| `assets/referencia/diseno-v2-mejorado.png` | Redibujo fiel a 2400×3200, usado por el botón de evidencia del escenario B. |
| `source/diagrama-v2-mejorado.html` | Lámina vectorial editable que genera la imagen mejorada. |
| `assets/capturas/` | Capturas reales de QA, modal, móvil, hoja de contacto y `qa.json`. |
| `vendor/` | Three.js r169 y add-ons locales (MIT). |
| `serve.mjs` | Servidor estático local sin dependencias. |
| `scripts/verificar.mjs` | Verificación de integridad `npm run verify`. |
| `PRODUCT.md` / `DESIGN.md` | Verdad del producto y sistema de diseño para mantener el rumbo. |
| `.github/workflows/verify.yml` | Verificación automática en cada push a `main` (Node 22). |

No hay backend, CDN, cookies, analítica ni build obligatorio: se sirve tal cual. La escena 3D se dibuja con
**Three.js** vendorizado; no hay GLB de edificio ni modelos externos. El único recurso binario pesado son las
fuentes y las capturas.

## Uso local y verificación

Requisitos: Node.js 18+ (sin dependencias npm).

```bash
npm run serve       # http://127.0.0.1:4173/
npm run verify      # integridad: BOM, topologías, enlaces, privacidad y autocontenido
```

También funciona con `python -m http.server 4173` dentro de la carpeta. Debe abrirse por HTTP, no `file://`.

- `npm run verify`: **139 verificaciones OK, 0 fallos**.
- QA funcional real (Edge 159 headless + CDP, 1440×900 y 390×844): **43/43**; QA del diagrama v2: **25/25**;
  0 errores JS/consola/peticiones.
- Barrido de **54 combinaciones** (2 escenarios × todos sus pasos × 6 anchos: 1440, 1280, 1024, 768, 390, 320):
  **0 recortes, 0 solapes activos, 0 choques con chips/HUD, caption o alertas**.
- Rendimiento en reposo: **58–60 fps** en Edge headless con GPU a 1440×900; 115–135 draw calls y
  ~20–30 k triángulos según escenario. Sin postproceso pesado.
- QA contra la URL publicada: **20/20**, con botón y modal del diagrama, carga 2400×3200, enlaces, BOM, riesgo,
  móvil y **9/9 archivos idénticos** al build local.
- Evidencias: [`assets/capturas/qa.json`](assets/capturas/qa.json) · [`contact-sheet.png`](assets/capturas/contact-sheet.png).

![RED VIVA · recorrido completo](assets/capturas/contact-sheet.png)

## Publicación y mantenimiento

El sitio es **estático y autoejecutable**. GitHub Pages lo publica desde la **rama `main`**, raíz del repositorio
(`.nojekyll` incluido). Configuración: **Settings → Pages → Source: Deploy from a branch → `main` / `/ (root)`**.
Cada push dispara el workflow **«Verificar integridad»** (`npm run verify` en Node 22).

**URL estable:** https://mrcastillof.github.io/red-viva-3d-dos-escenarios/

### Editar contenido

1. **Escenario A/B:** edita `NODOS_A`, `ENLACES_A`, `NODOS_B`, `ENLACES_B` y los `pasos` en `datos.js`.
2. **BOM:** edita `BOM` y los totales en el mismo archivo. No agregues precios ni datos del cliente.
3. **Estilo:** tokens en `topologia.css`/`styles.css`; respeta la paleta de `DESIGN.md`.
4. Ejecuta `npm run verify`, prueba local y haz push a `main`. Pages se actualiza solo.

```bash
npm run verify
git add -A
git commit -m "RED VIVA · topología 3D en dos escenarios"
git push origin main
```

## Procedencia y créditos

- Punto de partida solicitado: repositorio `MrCastilloF/edificio-vivo-3d-bom-completo` (BOM v1.0 curado y supuestos
  del demo original). Se clonó para revisar su estado; el motor 3D y la estructura de esta app son nuevos.
- Motor: Three.js r169 MIT (vendor local, licencia incluida).
- Fuentes: The Bricolage Grotesque Project Authors, The Instrument Serif Project Authors y The Atkinson
  Hyperlegible Next Project Authors — SIL Open Font License 1.1 (`assets/fonts/OFL-*.txt`).
- Dirección creativa: **Impeccable** — `shape` (mundo nuevo) y `typeset` (jerarquía de letras/títulos); el pin de
  estilo lo puso el usuario (papel/terracota, letras grandes, tipo revista).
- Planos/topología B: diagrama v2 suministrado por el usuario como imagen; transcripción a grafo en `datos.js`.
- **Caso anonimizado:** sin nombre del cliente, contactos, ubicación real ni precios.
