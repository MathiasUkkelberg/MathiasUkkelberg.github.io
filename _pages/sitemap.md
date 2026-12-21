---
layout: archive
title: "Sitemap"
description: "All pages on the engineering portfolio of Mathias Ukkelberg: About, Projects, CV and the seven project pages."
permalink: /sitemap/
author_profile: true
---

{% include base_path %}

All pages on this site. An [XML sitemap]({{ base_path }}/sitemap.xml) is also available.

- [About]({{ "/" | relative_url }})
- [Projects]({{ "/projects/" | relative_url }})
- [CV]({{ "/cv/" | relative_url }})

{% if site.portfolio.size > 0 %}
## Projects

{% assign projects = site.portfolio | sort: "order" %}{% for p in projects %}
- [{{ p.title }}]({{ p.url | relative_url }})
{% endfor %}
{% endif %}
