---
"fulldev-ui": minor
---

Add two items a site installs at its root: `images`, the script that keeps source photos as WebP within 3840 pixels (`scripts/images.ts`), and `og`, which draws each page's Open Graph image from the built site (`scripts/og.ts` with its check, Netlify cache plugin and `src/lib/og.ts`). `update-site.mjs` now keeps such root files current like components. The images script also skips references after `~`.
