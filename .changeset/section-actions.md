---
"fulldev-ui": minor
---

Astro and React sections now include SectionActions. Blocks using it accept optional buttons and leave no gap when the list is empty. Long labels wrap inside the link. Section installs include Button. Liquid supports the same section-actions slot and keeps the existing class.

Set `--section-content-gap` to control space between section children in all eight styles. Block page titles use the heading font, and Layout respects reduced motion for smooth scrolling and Astro page transitions.

Astro LogoImage accepts `widths` for responsive raster logos, including light and dark sources. The default stays at 200px.

Container shares the site's width and gutters across headers, banners, sections and native footers. The footer blocks now apply padding and background directly on the footer, without a nested section.

Heading and Text style standalone content independently of Typography and shadcn Typeset. Use `--heading-sm`, `--heading-default`, `--heading-lg` and `--heading-xl` for responsive display sizes. Long words wrap in narrow sections. Existing section parts and Typography exports remain available. All three new primitives also have native Liquid slots.
