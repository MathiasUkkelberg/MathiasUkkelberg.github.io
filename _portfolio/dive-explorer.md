---
title: "Dive Explorer: dive-site map of Trondheimsfjorden"
excerpt: "Searchable map of dive sites, wrecks and wildlife notes around Trondheimsfjorden, built with Leaflet."
collection: portfolio
order: 7
status: "First release"
credit: "Diving · co-created with Tor Markus Tønnessen"
tags: ["Leaflet", "GeoJSON", "JavaScript"]
tor_slug: "dive-explorer"
header:
  teaser: "projects/dive-explorer/teaser.webp"
teaser_alt: "Dive Explorer map of Trondheimsfjorden with dive-site markers"
---
{% include project-meta.html %}

**Prototype — not validated for diving use.** The first release of the map is live on Tor’s site. In development; planned completion January 2027.
{: .notice--warning}

## Summary

Dive Explorer (dykkekart) is a web map for finding dive sites, wrecks and wildlife observations around Trondheimsfjorden. It pulls scattered location information into one place, so a diver can browse an area, open a marker and read what is known about the site before planning a trip.

## My role

Co-created with Tor Markus Tønnessen as an equal 50/50 partnership: we shared the concept, development and documentation.

[Tor's page for this project]({{ site.data.links.tor.projects }}{{ page.tor_slug }}) (Norwegian)

## Problem

Information about where to dive in the fjord is spread out. Dive sites, wreck positions and notes on marine life sit in separate lists and on different maps, which makes it slow to get an overview of an area or to compare options. Dive Explorer brings them together in one view that keeps track of the source of each entry.

## Approach

- **Structure the data.** We turned references to dive sites and wrecks into structured location data in GeoJSON, and kept track of where each piece of information comes from.
- **Build the map.** The interface is a Leaflet map written in JavaScript, with search, its own category for each kind of site, and an information panel for each location.
- **Keep personal data apart.** Private dive logs are handled in their own workflow, outside the public map data.
- **Tools.** Leaflet, GeoJSON and JavaScript for the map, and Google Drive alongside it.

## Key results

- A working dive-site map backed by curated location data.
- Dive sites, wrecks and wildlife observations shown as separate categories, each with information panels.
- Public map data kept separate from personal dive logs.

## Images

{% include figure.html src="projects/dive-explorer/map-view.webp" alt="Dive Explorer map of Trondheimsfjorden with clustered markers for dive sites and wrecks" caption="Map view with dive sites and wrecks around Trondheimsfjorden (interface in Norwegian). Map data © OpenStreetMap contributors." %}

## Status and limitations

- Prototype — not validated for diving use.
- First release. The interface is in Norwegian.
- The map doesn't replace local knowledge of conditions or your own training.
- Part of the location data comes from public third-party sources, which carry their own terms of reuse.

## Links

- [Tor's page for this project]({{ site.data.links.tor.projects }}{{ page.tor_slug }}) (Norwegian)
- [Open the dive map]({{ site.data.links.tor.dive_map }}) (Norwegian)
