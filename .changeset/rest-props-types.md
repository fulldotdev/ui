---
"fulldev-ui": patch
---

AvatarImage and LogoImage props are Image's own, without a cast: `densities` and, on LogoImage, a missing `alt` or a non-numeric `width` now fail type checking instead of the build.
