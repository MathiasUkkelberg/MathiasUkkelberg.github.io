---
title: "Wrist-mounted dive computer"
excerpt: "Wrist-mounted dive computer with Bühlmann ZHL-16C decompression and a browser simulator that runs the same C code."
collection: portfolio
order: 3
featured: true
status: "Prototype · housing rev B3 ready to order"
credit: "Diving · co-created with Tor Markus Tønnessen"
tags: ["Embedded C", "Decompression model", "PCB design", "Pressure housing"]
tor_slug: "dykkecomputer"
header:
  teaser: "projects/dive-computer/teaser.webp"
teaser_alt: "Render of the dive computer housing, rev B3"
---
{% include project-meta.html %}

**Prototype — not validated for diving use.** Housing rev B3 and circuit board rev D are ready to order but not ordered, and the firmware has so far only run in an emulator. In development; planned completion January 2027.
{: .notice--warning}

## Summary

An open, wrist-mounted dive computer (dykkecomputer) with a large screen, tank pressure from a wireless transmitter, decompression calculation, wireless charging and a phone app. A browser simulator runs the very same C code as the device, so it can be tested in the browser before it is built.

## My role

Co-created with Tor Markus Tønnessen as an equal 50/50 partnership: we shared concept development, engineering calculations, CAD and documentation.

[Tor's page for this project]({{ site.data.links.tor.projects }}{{ page.tor_slug }}) (Norwegian)

## Problem

Large-screen dive computers with tank pressure readout are expensive and closed. We wanted an open design that students can build, covering decompression, gas, compass and logging, and that can be tested in a browser first.

## Approach

- **Decompression core.** Bühlmann ZHL-16C with gradient factors, written in C99 and cross-checked against the open-source decotengu planner.
- **Electronics.** ESP32-S3, depth sensors, a 38 kHz tank-transmitter receiver, compass, GPS and a separate safety microcontroller.
- **Simulator and app.** Compiled to WebAssembly, so the simulator and phone app run in the browser from the firmware source.
- **Housing.** A housing generator with Roark plate sizing for four screen sizes, then a hybrid housing (aluminium top and bottom, POM middle ring) designed for 100 m.
- **Verification before ordering.** Fusion assembly with collision checks; O-ring grooves, screw loads and assembly sequence reviewed.

## Key results

- Deco core: 191 unit tests; results within 1 min of decotengu across 54 dives.
- Firmware builds with ESP-IDF (746 kB) and boots in an emulator (QEMU).
- Housing rev B3 ready to order: 120 parts, 0 overlaps, 24 assembly steps checked.
- PCB rev D: 4-layer main board and 2-layer sensor board, 0 DRC errors, ready for JLCPCB.
- Finding: the aluminium housing blocks the 38 kHz tank signal, Bluetooth and GPS, so we chose a POM middle ring.

## 3D model and images

{% include model-viewer.html src="/models/dive-computer-rev-b3.glb" poster="projects/dive-computer/rev-b3-housing.webp" alt="Interactive 3D model of the dive computer housing rev B3" camera_orbit="30deg 75deg auto" caption="Housing rev B3 (120 parts)." %}

<div class="project-gallery" markdown="0">
{% include figure.html src="projects/dive-computer/rev-b3-housing.webp" alt="Dive computer housing rev B3: dark aluminium bezel with a lens over the display, POM middle ring and red buttons" caption="Housing rev B3, ready to order." %}
{% include figure.html src="projects/dive-computer/rev-b3-exploded.webp" alt="Exploded view of housing rev B3: bezel, lens, top ring, display, circuit board, middle ring, battery and back plate" caption="Exploded view of rev B3." %}
{% include figure.html src="projects/dive-computer/simulator-dive-screen.webp" alt="Simulated dive screen at 3 m showing a deco stop, time to surface and a warning of more deco than planned" caption="Dive screen in the browser simulator, which runs the same C code as the firmware." %}
{% include figure.html src="projects/dive-computer/test-rig.webp" alt="3D-printed test rig with a breadboard bay, display stand and module plate" caption="Printable test rig for the breadboard prototype." %}
</div>

## Project log

| Date | Step | Result |
|---|---|---|
| 2026-11-22 | PCB rev D and pre-order checks | 4-layer and 2-layer boards, 0 DRC errors; 0 ERC errors; six faults fixed |
| 2026-11-22 | Housing rev B3, test rig, Fusion model | 120 parts; 117 placed in Fusion, 408 g; printable two-plate test rig |
| 2026-11-21 | Housing rev B2 and rev B in Fusion | 114 parts, 0 overlaps, four rev B faults fixed; assembly 437 g |
| 2026-11-21 | Bench test and design decisions | Code boots on a simulated ESP32-S3; hybrid housing, 100 m final, 60 m plexiglass prototype |
| 2026-11-20 | Circuit review, schematic, Fusion project | Schematic rev B with 11 fixes; 37-part assembly; aluminium blocks radio signals |
| 2026-11-15 | Housing 3D models | Four variants in STEP, designed for 100 m |
| 2026-11-13 | Demo published | Simulator, phone app and source code running in the browser |
| Before 2026-11-13 | Firmware, deco model and simulator | 191 unit tests; deco within 1 min of decotengu |

## Status and limitations

- Prototype — not validated for diving use.
- The firmware has booted only in an emulator, not on real hardware.
- Housing rev B3 and PCB rev D are ready to order, not ordered. The 100 m rating is a design value.
- Planned next steps: print the test rig and flash a breadboard build, measure the tank signal and GPS through POM, order the PCB, and build a 60 m plexiglass prototype pressure-tested to 0.90 MPa.

## Links

- [Tor's project page]({{ site.data.links.tor.projects }}{{ page.tor_slug }}) (Norwegian)
- [Full project page with 3D model, simulator and log]({{ site.data.links.tor.demos }}{{ page.tor_slug }}/index.html) (Norwegian)
- [Try the dive simulator in your browser]({{ site.data.links.tor.simulator }})
- Source code, schematics and CAD files are on Tor's project page.
