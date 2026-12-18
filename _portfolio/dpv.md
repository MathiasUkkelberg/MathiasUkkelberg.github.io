---
title: "DPV: low-cost underwater scooter"
excerpt: "Low-cost underwater scooter designed for 40 m and a budget under NOK 3,000, using standard parts and 3D prints."
collection: portfolio
order: 1
featured: true
status: "CAD start model rev A2 · not water-tested"
credit: "Diving · co-created with Tor Markus Tønnessen"
tags: ["Pressure housing", "Buoyancy and trim", "Hydrodynamics", "CadQuery"]
tor_slug: "dpv"
header:
  teaser: "projects/dpv/teaser.webp"
teaser_alt: "CAD render of the DPV underwater scooter, rev A2"
---
{% include project-meta.html %}

**Prototype — not validated for diving use.** The parametric CAD start model (rev A2) is done; it has not been tested in water yet. In development; planned completion January 2027.
{: .notice--warning}

## Summary

A diver propulsion vehicle (DPV) that aims for the speed and robustness of technical-diving scooters at a fraction of the price. It is designed for 40 m and a budget under NOK 3,000, and is built from off-the-shelf hardware plus 3D-printed parts, with neutral buoyancy designed in from the start.

## My role

Co-created with Tor Markus Tønnessen as an equal 50/50 partnership: we shared concept development, engineering calculations, CAD and documentation.

[Tor's page for this project]({{ site.data.links.tor.projects }}{{ page.tor_slug }}) (Norwegian)

## Problem

Commercial technical-diving scooters cost NOK 15,000–130,000 and are rated for 100–300 m. We wanted a 40 m scooter with comparable speed that students can afford to build, without cutting corners on safety: a pressure test, a dead-man switch, a propeller guard and careful handling of the lithium battery.

## Approach

- **Pre-study.** No dedicated EN/ISO standard covers DPVs, so we collected requirements from the Machinery Directive, diver-training standards and manufacturers' manuals.
- **Pressure hull.** A PVC-U 110 × 6.6 mm PN16 pressure tube with a bonded nose cap and a POM rear plug sealed by O-rings. Every printed part is free-flooding.
- **Drivetrain.** A wet outrunner motor (Flipsky 6374) with no shaft seal, a boat ESC (2–6S), a home-built 6S Li-ion pack with BMS, and an ESP32 acting as throttle and dead-man switch through a hall sensor reading through the hull wall.
- **Speed estimate.** An actuator-disc model combined with an efficiency chain from battery to thrust.
- **Parametric CAD.** A start model in CadQuery that computes mass and buoyancy directly from the part volumes. The tube is cut to length after weighing, and lead in the nose levels the trim.

## Key results

- Buckling check: the PN16 tube gives SF 3.2–3.8 at 40 m, while a 110 × 3.2 mm drain pipe collapses at about 14 m.
- Top speed of about 1.1–1.5 m/s at 500 W (rough estimate).
- CadQuery start model rev A2: 32 parts, 0 overlaps, exported as STEP, STL and GLB.
- CAD balance: 6.27 kg, 6.17 L, net +0.06 kg in seawater with 0.69 kg lead; CG 3.7 mm aft of CB.
- Finding: air trapped in printed parts can cost 0.24–0.48 kg of buoyancy at 40 m, so wet parts must be printed solid or drained.

## 3D model and images

{% include model-viewer.html src="/models/dpv-rev-a2.glb" poster="projects/dpv/rev-a2-render.webp" alt="Interactive 3D model of the DPV rev A2" orientation="0deg -90deg 0deg" caption="CAD start model rev A2 (32 parts)." %}

{% include figure.html src="projects/dpv/rev-a2-render.webp" alt="CAD render of the DPV rev A2: orange printed nose, grey PVC pressure tube, black handle with red trigger, white POM rear plug and orange nozzle" caption="Start model rev A2 (typical dimensions)." %}

<div class="project-gallery" markdown="0">
{% include figure.html src="projects/dpv/rev-a2-internals.webp" alt="DPV internals with tube and nozzle hidden: battery cells in holder rings, BMS, sled, ESP32, ESC, rear plug, motor and propeller" caption="Internals with the pressure tube and nozzle hidden." %}
{% include figure.html src="projects/dpv/rev-a2-exploded.webp" alt="Exploded view of the DPV rev A2 along its length axis" caption="Exploded view, rev A2." %}
</div>

## Project log

| Date | Step | Result |
|---|---|---|
| 2026-11-23 | Start model rev A2 in CadQuery | 32 parts, 0 overlaps; net +0.06 kg in seawater, CG 3.7 mm aft of CB |
| 2026-11-23 | Rev A2: first design | All printed parts flood; PN16 tube, POM plug, A4 steel feedthroughs, hall trigger |
| 2026-11-23 | Rev A1/A1b: NOK 3,000 budget | Boat ESC (2–6S), ESP32 dead-man switch, home-built 6S pack as an option |
| 2026-11-23 | Rev A0: low-cost concept | Technical-class speed at 40 m; cost benchmarked against existing scooters |
| 2026-11-23 | Pre-study | Mapped standards, requirements and typical DPV designs |

## Status and limitations

- Prototype — not validated for diving use.
- All mass and buoyancy figures come from CAD volumes, not from weighed parts.
- The top speed is a rough estimate; target speed and burn time are not locked yet.
- Planned next steps: size the O-ring grooves and the plug thickness for 4.4 kN at 6 bar, match propeller and nozzle to the motor (Ø ≤ 0.18 m), then weigh parts, pressure test to 6 bar, verify the dead-man switch and trim in a pool before any test with a diver.

## Links

- [Tor's project page]({{ site.data.links.tor.projects }}{{ page.tor_slug }}) (Norwegian)
- [Full project page with 3D model, calculations and log]({{ site.data.links.tor.demos }}{{ page.tor_slug }}/index.html) (Norwegian)
- STEP and STL files are on Tor's project page.
