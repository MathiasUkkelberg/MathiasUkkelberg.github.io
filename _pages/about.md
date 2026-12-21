---
permalink: /
title: "Marine Technology student at NTNU"
description: "Portfolio of Mathias Ukkelberg, Marine Technology student at NTNU: underwater hardware projects, pressure housings, parametric CAD and AI-assisted engineering."
author_profile: true
redirect_from:
  - /about/
  - /about.html
---

**Marine Systems Design · subsea · pressure housings · parametric CAD · AI-assisted engineering**

I am a third-year student in the integrated MSc (sivilingeniør) programme in Marine Technology at NTNU (Aug 2024 – June 2029), specializing in Marine Systems Design. What draws me to the field is the engineering behind subsea systems and offshore energy, from oil and gas to offshore wind.

Together with Tor Markus Tønnessen I build underwater hardware, including an underwater scooter (DPV), a dive computer and a dive light, co-created as an equal 50/50 partnership. I work heavily with Claude Code and with parametric CAD in Python (build123d), and since April 2025 I have also been a part-time workshop mechanic at Axel Bruun Sport.

I served as a reconnaissance patrol soldier (sniper/scout) in the Telemark Battalion, after leading a squad of 8 soldiers as a conscript squad leader in His Majesty the King's Guard. In the long term, I am aiming for project and leadership roles in engineering.

{% assign cv_pdf = site.static_files | where: "path", "/files/Mathias_Ukkelberg_CV.pdf" | first -%}
[View projects]({{ "/projects/" | relative_url }}){: .btn} [CV]({{ "/cv/" | relative_url }}){: .btn .btn--inverse}{% if cv_pdf %} [CV (PDF)]({{ cv_pdf.path | relative_url }}){: .btn .btn--inverse}{% endif %} [GitHub](https://github.com/MathiasUkkelberg){: .btn .btn--inverse} [Email](mailto:mathiauk@stud.ntnu.no){: .btn .btn--inverse}

## Featured projects

{% assign featured = site.portfolio | where: "featured", true | sort: "order" %}
<div class="project-grid" markdown="0">{% for p in featured %}{% include project-card.html project=p %}{% endfor %}</div>

**Contact:** [mathiauk@stud.ntnu.no](mailto:mathiauk@stud.ntnu.no)
