---
layout: archive
title: "CV"
description: "CV of Mathias Ukkelberg: MSc Marine Technology at NTNU, Telemark Battalion reconnaissance, squad leader in His Majesty the King's Guard, skills and projects."
permalink: /cv/
author_profile: true
redirect_from:
  - /resume
---

{% include base_path %}
{% assign cv_pdf = site.static_files | where: "path", "/files/Mathias_Ukkelberg_CV.pdf" | first %}
{% if cv_pdf %}[Download CV (PDF)]({{ cv_pdf.path | relative_url }}){: .btn .btn--inverse}{% endif %}

## Profile

Third-year MSc student in Marine Technology at NTNU, specializing in Marine Systems Design and focused on the engineering of subsea systems and offshore energy. I pair the theory from my studies with hands-on mechanical troubleshooting, and my time in military reconnaissance and as a squad leader gave me a calm, disciplined approach to planning and safety.

## Education

**MSc (Sivilingeniør), Marine Technology, NTNU, Trondheim** · Aug 2024 – June 2029
- Third year. Specialization: Marine Systems Design.
- Relevant completed courses: Thermodynamics, Fluid Mechanics, Marine Hydrodynamics, Marine Structures, Materials Engineering, Statistics.
- Autumn 2026: Marine Propulsion Systems, Marine Dynamics, Mathematics 4, Technology Management.

**Meråker upper secondary school** · 2019 – 2022
- National cross-country skiing programme (natural sciences with elite sport).

## Experience

**Workshop mechanic, bikes and skis (part-time), Axel Bruun Sport, Trondheim** · Apr 2025 – present
- Drivetrains, hydraulic brakes, suspension and bearings.

**Patrol soldier, reconnaissance (permanent position), Norwegian Armed Forces, Telemark Battalion, Rena** · June 2023 – July 2024
- Sniper/scout in a small, independent reconnaissance patrol, with high demands on planning, precision, execution and reporting.

**Conscript squad leader, Norwegian Armed Forces, His Majesty the King's Guard, Huseby** · Aug 2022 – June 2023
- Led a squad of 8 soldiers: training, follow-up and day-to-day leadership.
- Carried out guard duties and missions with strict requirements for discipline and precision.

**Caretaker, summer substitute, Student Welfare Organisation in Nord (SiNord), Levanger** · July 2022 – Aug 2022
- Maintenance and operation of student housing, with independent responsibility for my own tasks.

## Positions of responsibility

**Board member, ski touring and outdoor group, Marine Technology student association** · 2024 – 2026
- Planned and led trips; responsible for route choice, weather, safety and avalanche risk assessment.

## Projects

{% assign projects = site.portfolio | sort: "order" -%}
{% for p in projects %}
- [{{ p.title }}]({{ p.url | relative_url }}): {{ p.status }}
{%- endfor %}

## Skills

**Engineering and software**
- Claude Code and other AI tools for programming, CAD, analysis and documentation.
- build123d (parametric CAD in Python), Python, JavaScript/Node.js, Git/GitHub, Excel, LaTeX.

## Languages

**Norwegian** (native) · **English** (fluent) · **German** (intermediate)
