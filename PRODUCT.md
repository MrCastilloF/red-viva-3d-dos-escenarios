<!-- impeccable:product-schema 1 -->

# Product

## Platform

web

## Stack

Static, self-contained vanilla HTML, CSS and JavaScript modules. Three.js is vendored locally; fonts are local WOFF2. No backend, build step or runtime network dependency. This is the inherited stack of the base project and suits GitHub Pages.

## Users

Pre-sales and IT decision-makers comparing network alternatives for a new venue. They understand Fortinet devices at a high level and want to see the difference between two proposals without reading two spreadsheets. They arrive from a proposal or link, on a laptop; mobile is a quick reading surface.

## Product Purpose

Put the same complete 12-month Fortinet BOM side by side as two 3D network topologies: the older floor-distributed reading and the v2 customer-design image. Make both topologies, the role of each device and the key resilience trade-offs understandable at a glance.

## Positioning

A conceptual 3D topology atlas with two authored scenarios. It is not a building model, not an operational monitoring dashboard, and not a final engineering design. It visualises what a particular source says, and says plainly what the source does not state.

## Operating Context

Single static page on GitHub Pages. The visitor switches scenarios (A / B), moves through a short guided reading with four or five steps, orbits, zooms and clicks device labels or meshes. A complete BOM, a sources-and-assumptions sheet and, in scenario B, the redrawn v2 evidence diagram open as native dialogs. The page is a shareable pre-sales instrument, not an internal tool.

## Capabilities and Constraints

- Same BOM v1.0: 9 lines, 17 active devices, 32 units, 9 FortiAP-241K, 12-month licensing, 40 h services.
- Scenario A: floor-distributed reading with 18 scene nodes (17 devices + contextual Internet) and 19 logical links. HA, LAG, three AP per floor, four OM4 uplinks and FG-A→Core-A / FG-B→Core-B are design assumptions carried from the old demo. Six of nine AP need GPI-145 (outside the BOM) or a PoE switch because only floor 2 has a PoE switch.
- Scenario B: reconstruction of the v2 diagram. 19 scene nodes (17 devices + 2 external ISP) and 24 logical links: 4 ISP→FG (SD-WAN), 4 FG↔Core, 1 Core↔Core, 2 Core↔PoE, 2 Core↔Borde1, 2 Core↔Borde3, 9 PoE↔AP. Borde 2 has no indicated links and must not get invented ones. Two uplinks of the PoE switch do not duplicate each AP's single Ethernet link. One PoE switch is the Wi-Fi single point of failure.
- Models are mapped by role for B because the image labels by role only: Core 1/2 = 2× FS-348G; Borde 1/2/3 = 3× FS-148F; FortiSwitch PoE = FS-124G-FPOE.
- No ISP circuit, DAC, transceiver, cabling, injector, rack, PDU or UPS is in the BOM.
- Zero external runtime requests. Client identity, contacts and prices never appear in public material.

## Brand Commitments

- The public case is anonymous.
- User explicitly pinned the visual direction: large type, warm light + terracotta like Claude Code, magazine-like, modern and eye-catching; "decide tú, conserva los textos y funciones".
- This is a new object, not a building: no architecture GLB or facade; the network is the subject.

## Evidence on Hand

- Cloned public repo `MrCastilloF/edificio-vivo-3d-bom-completo` (HEAD 0922a19) for the curated BOM v1.0 and inherited assumptions.
- Incoming diagram image, anonymised as `assets/referencia/diseno-v2.png`, 371×549, title "Topología de red y conectividad Wi-Fi".
- Redrawn evidence plate `assets/referencia/diseno-v2-mejorado.png` (2400×3200), generated from the editable SVG `source/diagrama-v2-mejorado.html`. Same nodes, links and notes; improved hierarchy, BOM model labels and highlighted PoE risk. No client identity.
- User notes transcribed in the brief: FortiGate = WAN security and connectivity; FortiSwitch Core = distribution and redundant links; FortiSwitch PoE = connectivity for nine FortiAP-241K; FortiAP = independent access points; one PoE switch is a single point of failure; uplink redundancy of the PoE switch is not per-AP dual connectivity.
- Previous editorial redesign (`edificio-vivo-3d-revista`) for tokens, type stack and verified accessibility lessons.
- No real floor plans, client names, IP/VLAN plan, prices or validated final design exist. None may be invented.

## Product Principles

- Two scenarios, one BOM, same visual rules.
- Draw only the links the source supports; mark assumptions and gaps visibly.
- Make the risk visible but do not turn possibility into fact.
- Keep the full device set and all 9 BOM lines reachable while showing one clear idea at a time.
- One authored editorial moment; calm motion; text above decoration.

## Accessibility & Inclusion

Keyboard-operable playback and steps (`1–5`, arrows, A/B, Space when focus is not on a button), Escape selection/reset, native modal dialogs (BOM, sources, and the v2 evidence diagram shown only in B), live story region, `aria-pressed` on scenario labels, buttons with aria-labels, visible focus, reduced-motion support, responsive at 320–1440 px. On mobile AP labels are hidden in the initial map and appear when the AP is selected; every AP can still be picked on the canvas. Body copy ≥11px, AA contrast.
