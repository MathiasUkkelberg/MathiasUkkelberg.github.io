---
title: "3D-printed dive computer mount"
excerpt: "Hinged 3D-printed mount with elastic straps, designed to stay tight as a drysuit compresses, for about NOK 49."
collection: portfolio
order: 6
status: "Fabricated prototype"
credit: "Diving · co-created with Tor Markus Tønnessen"
tags: ["Fusion 360", "Design for 3D printing", "Prototyping"]
tor_slug: "equipment-mount-fixture"
header:
  teaser: "projects/dive-computer-mount/teaser.webp"
teaser_alt: "Dive computer on a wrist with the 3D-printed mount"
---
{% include project-meta.html %}

**Prototype — not validated for diving use.** The mount has been printed, fitted and assembled on the dive computer. In development; planned completion January 2027.
{: .notice--warning}

## Summary

A small 3D-printed hinge part that fits into the original strap lug of a Galileo Luna dive computer and holds it on the wrist with elastic cord instead of a fixed strap. It replaces an expensive spare part with a cheap print, and it is designed to follow drysuit compression, which a fixed strap can't.

## My role

Co-created with Tor Markus Tønnessen as an equal 50/50 partnership: we shared the concept, CAD, prototyping and documentation.

[Tor's page for this project]({{ site.data.links.tor.projects }}{{ page.tor_slug }}) (Norwegian)

## Problem

A used Galileo Luna had a broken strap, and an original replacement strap costs more than NOK 400. There was also a functional issue with the standard design: a drysuit gets squeezed thinner on the way down, so a fixed strap can end up slack around the wrist during the dive. An elastic strap can take up that change in wrist size.

## Approach

- **Measure the interface.** We recorded the dimensions and constraints of the lug where the original strap attaches.
- **Model the hinge.** In Fusion 360 we modelled a hinge part that slots into that lug, with loops for the elastic cord built into the same part.
- **Design for the printer.** The geometry was oriented and shaped so that the whole part, loops included, prints with no supports. The focus was a good fit against the original attachment and low material use.
- **Iterate on fit.** Several versions were printed and tried on the computer to check the fit and the hinge geometry.
- **Assemble.** The final parts were fitted with short rubber straps threaded through the printed loops.

## Key results

- Total cost of about NOK 49, against more than NOK 400 for an original replacement strap.
- One part prints in about 11 minutes, setup included.
- Uses 8 cm rubber straps from Biltema as the elastic band.

## Images

{% include figure.html src="projects/dive-computer-mount/mounted.webp" alt="Galileo Luna dive computer on a wrist, held by a blue 3D-printed hinge mount and black elastic straps" caption="Finished mount on a Galileo Luna dive computer." %}

<div class="project-gallery" markdown="0">
{% include figure.html src="projects/dive-computer-mount/cad-hinge.webp" alt="CAD model of the mount: a hinge barrel with integrated loops for the elastic straps" caption="Fusion 360 model: hinge and strap loops, shaped to print without supports." %}
{% include figure.html src="projects/dive-computer-mount/printed-parts.webp" alt="Two blue 3D-printed mount parts next to black rubber straps on a desk" caption="Printed parts after fit iterations." %}
</div>

## Status and limitations

- Prototype — not validated for diving use.
- Fabricated prototype: printed, fitted and assembled on the computer.
- The documentation covers printing, fitting and assembly only. It reports no results from use in the water.

## Links

- [Tor's page for this project]({{ site.data.links.tor.projects }}{{ page.tor_slug }}) (Norwegian)
- [Project report with photos and CAD views (PDF)]({{ site.data.links.tor.mount_report }}) (Norwegian)
