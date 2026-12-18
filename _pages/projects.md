---
layout: archive
title: "Projects"
permalink: /projects/
author_profile: true
redirect_from:
  - /portfolio/
---

{% include base_path %}

Hardware and software projects, subsea and diving first. Each entry shows its current stage honestly.

{% comment %}P1 list, replaced by cards in Phase 2{% endcomment %}
1. **DPV: low-cost underwater scooter** (diving). CAD start model rev A2; not yet water-tested.
2. **Canister dive light** (diving). Concept phase; not yet pressure-tested.
3. **Wrist-mounted dive computer** (diving). Prototype; housing rev B3 ready to order.
4. **Motorised self-adjusting turnbuckle (strekkfisk)** (my own project). Parametric 3D concept model built with build123d and Claude Code, with an interactive 3D web viewer; concept for the NTNU course TIØ4252 Technology Management, autumn 2026. [Open the 3D viewer](https://mathiauk.folk.ntnu.no/strekkfisk/).
5. **STA conversion plate: single tank as a D12 twinset** (diving). Print-ready v0.4; not yet water-tested.
6. **3D-printed dive computer mount** (diving). Fabricated prototype.
7. **Dive Explorer: dive-site map of Trondheimsfjorden** (diving). First release.

The diving projects are co-created 50/50 with [Tor Markus Tønnessen](https://tormt.github.io/FolkNettside-v2/#/portfolio). They are in development and planned to be finished in January 2027. Prototype — not validated for diving use.

{% for post in site.portfolio %}{% include archive-single.html %}{% endfor %}
