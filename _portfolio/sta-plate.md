---
title: "STA conversion plate: single tank as a D12 twinset"
excerpt: "Printable plate designed to let a single tank carry a twin-tank wing like a D12 set, without the wing folding around the tank."
collection: portfolio
order: 5
status: "Print-ready v0.4 · not yet printed"
credit: "Diving · co-created with Tor Markus Tønnessen"
tags: ["FEA", "Generative design", "Cloth simulation", "Design for 3D printing"]
tor_slug: "sta-plate"
header:
  teaser: "projects/sta-plate/teaser.webp"
teaser_alt: "CAD render of the assembled STA conversion plate, v0.4"
---
{% include project-meta.html %}

**Prototype — not validated for diving use.** The v0.4 design is print-ready but has not been printed or tested in water. In development; planned completion January 2027.
{: .notice--warning}

## Summary

A 3D-printed plate that sits between a Tecline Donut 22 wing and the single-tank adaptor (STA), so that a single cylinder supports the wing the way a D12 twinset does. Without it, the wing wraps up around the tank when inflated. The plate is split into six parts that fit a Bambu P2S printer and bolt together.

## My role

Co-created with Tor Markus Tønnessen as an equal 50/50 partnership: we shared concept development, engineering calculations, CAD and documentation.

[Tor's page for this project]({{ site.data.links.tor.projects }}{{ page.tor_slug }}) (Norwegian)

## Problem

A twin-tank wing mounted on one cylinder has nothing to rest against at the sides, so it curls up around the tank as it fills (the "taco" effect). The STA is only 70 mm wide, while a D12 set spreads the wing over two Ø 171 mm cylinders.

## Approach

- **Geometry first.** We modelled a flat plate (v0.1) and a plate following the D12 contour (v0.2) in CadQuery.
- **Cloth simulation.** We simulated the wing as fabric on several set-ups and compared how high the wing tips rise. This showed v0.2 was too short.
- **Shape search.** We searched over length and curvature. A frame-style plate (v0.3) brought the tip height down with less material than a solid plate. Generative design in Fusion (local preview) then pointed to a continuous shell as the best load path.
- **Final contour.** On the wing side, v0.4 copies the D12 profile (flat centre with R85.5 arcs over 50°) and runs from −300 to +215 mm along the back.
- **Strength.** We modelled v0.4 parametrically in Fusion and iterated it in Static Stress against the sideways "taco" load, adding cross ribs and a thicker root.
- **Printability.** Six parts with bolted joints and nut pockets; a script checks holes and interference.

## Key results

- Simulated wing tip height of about 24 mm with the plate, against 104 mm without it (D12: 19 mm).
- Frame plate v0.3 reached 24.4 mm with 23 % less plastic than a solid plate.
- FEA iterations took the safety factor from 0.49 to nearly all of the plate above 4, using cross ribs and an 8 mm root.
- A hand calculation at the STA edge gives SF ≈ 4 (ABS); the FEA minimum of 0.62 is an edge singularity at the fixture.
- Six parts, each at most 173 × 200 × 42 mm, joined with 20 × M4 bolts and 6 dowel pins, no glue, and 0 interference.

## 3D model and images

{% include model-viewer.html src="/models/sta-plate-v04.glb" poster="projects/sta-plate/v04-assembled.webp" alt="Interactive 3D model of the STA plate v0.4, assembled" camera_orbit="30deg 75deg auto" caption="Print-ready v0.4: six printed parts, assembled." %}

<div class="project-gallery" markdown="0">
{% include figure.html src="projects/sta-plate/v04-assembled.webp" alt="STA plate v0.4 assembled, seen at an angle: six coloured printed parts with ribs and D12-style curved edges" caption="Print-ready v0.4, assembled (CAD render)." %}
{% include figure.html src="projects/sta-plate/v04-parts.webp" alt="The six parts of STA plate v0.4 laid out separately" caption="Six parts that fit the printer bed and bolt together without glue." %}
</div>

## Project log

| Date | Step | Result |
|---|---|---|
| 2026-11-24 | Print-ready v0.4 | 6 parts, 20 × M4 with nut pockets, 6 dowel pins, no glue; 0 interference |
| 2026-11-24 | Strength analysis v0.4 | SF 0.49 → nearly all above 4 (cross ribs, 8 mm root); hand calculation SF ≈ 4 |
| 2026-11-24 | Generative design | Local preview: a continuous shell gives the best load path |
| 2026-11-23 | Frame plate v0.3 | Tip height 24.4 mm, with 23 % less plastic than a solid plate |
| 2026-11-23 | Cloth simulation | Tip height 103.7 mm on single + STA, 18.7 mm on D12, 42.4 mm with v0.2 |
| 2026-11-23 | Start | Goal: single tank as a D12 on a Donut 22; printable on a Bambu P2S |

## Status and limitations

- Prototype — not validated for diving use.
- Print-ready design (v0.4). It has not been printed and has not been tested in water.
- The tip heights come from a cloth simulation, not from measurements on a real wing.
- Planned material: PETG or ASA, with M4 stainless bolts.

## Links

- [Tor's page for this project]({{ site.data.links.tor.projects }}{{ page.tor_slug }}) (Norwegian)
- [Full project page with 3D view, iterations, taco test and strength analysis]({{ site.data.links.tor.demos }}{{ page.tor_slug }}/index.html) (Norwegian)
- [Print files (3MF, STL, STEP) on Tor's NTNU page]({{ site.data.links.tor.sta_files }})
