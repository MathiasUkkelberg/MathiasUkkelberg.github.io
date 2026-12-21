---
title: "Canister dive light"
excerpt: "Open canister dive light with standard 21700 cells, designed for 65 m and targeting a material cost of about NOK 1,000."
collection: portfolio
order: 2
status: "Concept rev A0 · not pressure-tested"
credit: "Diving · co-created with Tor Markus Tønnessen"
tags: ["Pressure housing", "Thermal design", "Battery safety", "Fusion 360"]
tor_slug: "dykkelykt"
header:
  teaser: "projects/dive-light/teaser.webp"
teaser_alt: "Half-section render of the canister dive light, rev A0"
---
{% include project-meta.html %}

**Prototype — not validated for diving use.** Requirements (rev 3) and a start design (rev A0) exist as calculations and simple 3D models; not pressure-tested yet. In development; planned completion January 2027.
{: .notice--warning}

## Summary

A canister light for diving (dykkelykt): a battery canister worn on the harness, a cable, and a small light head on the hand. The goal is to beat commercial canister lights on light output, burn time and serviceability, at a material cost of about NOK 1,000.

## My role

Co-created with Tor Markus Tønnessen as an equal 50/50 partnership: we shared concept development, engineering calculations, CAD and documentation.

[Tor's page for this project]({{ site.data.links.tor.projects }}{{ page.tor_slug }}) (Norwegian)

## Problem

Commercial canister lights range from about USD 550 to over USD 1,600, and most rely on sealed, proprietary battery packs that the owner cannot service. We wanted an open design around standard 21700 cells that students can build, repair and maintain themselves.

## Approach

- **Requirements first.** A specification listing the critical failure modes and measurable targets, benchmarked against established brands such as Halcyon, Light Monkey and OrcaTorch.
- **Pressure design.** The wall, bottom, lid and glass are all sized for 10 bar and checked against both yield and buckling.
- **Thermal and runtime.** Rough calculations of the heat path and burn time; thermal throttling when the light is switched on in air is a hard requirement.
- **Layout.** A POM-C canister holding four 21700 cells in parallel (1S4P), a two-wire cable potted in epoxy, and a compact aluminium head with a Luminus SST-40 LED, a TIR lens and an off-the-shelf driver with temperature control and low-voltage warning. A magnetic hall switch avoids any shaft penetration.
- **Start design rev A0.** Simple 3D models at typical sizes, built in CadQuery and exported as STEP for Fusion.

## Key results

- Requirements specification rev 3 and start design rev A0 complete.
- 3D start models: 23 parts, 0 overlaps.
- Estimated material cost of about NOK 1,040, against a target of about NOK 1,000.
- Finding: a POM canister with the same wall as an aluminium one would buckle; a 6 mm wall gives a safety factor of about 6.5.
- In-water weight of about −0.18 kg for the canister and about −0.17 kg for the head.

## Images

{% include figure.html src="projects/dive-light/rev-a0-section.webp" alt="Half-section of the dive light 3D model: battery canister with four cells and lid, and an aluminium light head with glass, lens, LED and driver" caption="3D start model rev A0, half-section: battery canister (left) and light head (right)." %}

## Project log

| Date | Step | Result |
|---|---|---|
| 2026-11-23 | 3D start models rev A0 | 23 parts in CadQuery, 0 overlaps; canister about −0.18 kg, head about −0.17 kg in seawater |
| 2026-11-23 | Start design rev A0 | Ø 67 mm POM canister, Ø 50 mm aluminium head, single seal; sized for 10 bar |
| 2026-11-23 | Cost target about NOK 1,000 | 1S4P 21700, SST-40, ready-made driver, two-wire cable; estimate about NOK 1,040 |
| 2026-11-23 | Depth targets set | 65 m operating depth; pressure test at 100 m (10–11 bar) planned |
| 2026-11-23 | Requirements specification | Goal: better and cheaper than a comparable canister light |

## Status and limitations

- Prototype — not validated for diving use.
- 65 m operating depth; pressure test to 100 m planned. Not pressure-tested yet.
- The cost figure is an estimate.
- Heat path and burn time are rough calculations, not measurements.

## Links

- [Tor's project page]({{ site.data.links.tor.projects }}{{ page.tor_slug }}) (Norwegian)
- [Full project page with requirements, design and log]({{ site.data.links.tor.demos }}{{ page.tor_slug }}/index.html) (Norwegian)
- The rev A0 3D models (STEP, GLB and CadQuery scripts) are available through Tor's project page.
