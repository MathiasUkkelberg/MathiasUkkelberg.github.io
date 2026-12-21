---
title: "Motorised self-adjusting turnbuckle (strekkfisk)"
excerpt: "Concept for a motorised turnbuckle that tensions a sailboat rig by itself and measures length and load. Parametric CAD and an interactive 3D viewer."
collection: portfolio
order: 4
featured: true
status: "Concept · 3D model and web viewer"
credit: "NTNU course concept (TIØ4252)"
tags: ["build123d", "Parametric CAD", "three.js", "Claude Code"]
header:
  teaser: "projects/turnbuckle/teaser.webp"
teaser_alt: "Render of the motorised turnbuckle unit"
---
{% include project-meta.html %}

Concept for the NTNU course TIØ4252 Technology Management (autumn 2026). The figures are design values from the parametric model, not test results.
{: .notice--info}

## Summary

A turnbuckle that sets the tension in a sailboat's standing rigging on its own. A small gearmotor turns the barrel, and the unit reports both the length change and the load in the wire, so the rig can be tuned from a phone app instead of by eye. The concept is presented as a parametric 3D model and an animated web viewer.

## My role

Product concept for TIØ4252. I built the parametric 3D CAD model in Python with build123d, working with Claude Code, and the interactive 3D web viewer (three.js) that animates the concept in 8 chapters, in Norwegian and English.

## Problem

On most sailboats, rig tension is set by feel. Every adjustment means going round the boat with a wrench and turning each turnbuckle by hand, with no measurement of what the change actually did to the load in the shroud or the rake of the mast.

## Approach

- **Drive.** A gearmotor turns the barrel through a pinion and a ring gear. The barrel has a right-hand and a left-hand thread, so one turn pulls both ends together.
- **Sensing.** The unit measures length and load. The model includes an encoder ring, strain gauges, a circuit board and an LED window inside a two-shell housing.
- **Load path.** Rig loads pass only through the metal core of the unit. The threads are self-locking, so the setting holds if power is lost.
- **Mast trim.** With a unit on the forestay, mast rake can be set from the app and read as a number.
- **Manual backup.** If the motor fails, a standard winch handle takes over. The model includes a winch socket, a clutch sleeve and a clutch knob for this.
- **One model, one source of numbers.** The parametric model exports its key figures to a data file that the web viewer reads, so the viewer always shows the current design values.

## Key results

- Adjustment stroke of ±30 mm, with 3.175 mm of barrel travel per turn.
- Design load of 45 kN under sail and 22.6 kN of shroud pretension; it adjusts under load up to 25 kN and is designed for an ultimate load of 124 kN.
- 130 Nm of barrel torque, delivered by a gearmotor that needs 60 Nm, through a 32-tooth ring gear and a 14-tooth pinion.
- Manual backup with a winch handle that has a free arc of 275° per stroke.
- 16 numbered parts, shown in an interactive viewer with 8 chapters in Norwegian and English.

## 3D model and images

{% include model-viewer.html src="/models/turnbuckle.glb" poster="projects/turnbuckle/model-poster.webp" alt="Interactive 3D model of the self-adjusting turnbuckle unit" camera_orbit="-35deg 80deg auto" caption="Parametric build123d model with the housing closed." %}

The full interactive viewer walks through the concept in 8 chapters, with section and exploded views.

[Open the full 3D viewer]({{ '/strekkfisk/' | relative_url }}){: .btn .btn--inverse}

<div class="project-gallery" markdown="0">
{% include figure.html src="projects/turnbuckle/unit.webp" alt="Render of the motorised turnbuckle unit with the housing closed" caption="The unit with the housing closed." %}
{% include figure.html src="projects/turnbuckle/exploded.webp" alt="Exploded view of the turnbuckle unit with 16 numbered parts" caption="Exploded view (figure labels in Norwegian). 1 Barrel, 2 Lower stud, 3 Clevis pin, 4 Ring gear, 5 Pinion, 6 Gearmotor, 7 Housing (two shells), 8 Circuit board, 9 Encoder ring, 10 Strain gauges, 11 LED window, 12 Drive shaft, 13 Winch socket, 14 Cap, 15 Clutch sleeve, 16 Clutch knob." %}
{% include figure.html src="projects/turnbuckle/mounted.webp" alt="The turnbuckle unit mounted on the chainplate on deck" caption="Mounted on deck." %}
{% include figure.html src="projects/turnbuckle/manual-backup.webp" alt="Manual drive of the turnbuckle with a standard winch handle" caption="Manual backup: a standard winch handle takes over if the motor fails." %}
</div>

## Status and limitations

- Concept stage: a parametric 3D model and a web animation.
- All figures on this page are design values taken from the parametric model. None of them come from tests.
- The phone app is shown only as an illustration inside the animation.

## Links

- [Open the interactive 3D viewer]({{ '/strekkfisk/' | relative_url }}) (English and Norwegian; drag to rotate, with section and exploded views)
