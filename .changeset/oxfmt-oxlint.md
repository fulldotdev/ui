---
"fulldev-ui": patch
---

Installed items are formatted with the Astro template's Oxfmt config and pass its Oxlint config, so a site formats and lints them like its own code. `base` and `init` add a `font-heading` utility that uses a heading font set on `--font-heading`, such as by Astro's `<Font>`, and `--font-sans` otherwise. `update-site.mjs` compares with the site's Oxfmt, or Prettier on older sites.
