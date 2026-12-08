---
"fulldev-ui": patch
---

Fulldev UI checks its code with Vite+, like the Astro template: the formatter and linter settings live in `vite.config.ts`, and installed items are unchanged. `update-site.mjs` compares with a site's own formatter: Vite+ (`vp fmt`) on sites from the current template, Oxfmt or Prettier on older ones.
