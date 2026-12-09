import astro from "eslint-plugin-astro"
import { defineConfig, globalIgnores } from "eslint/config"

// ESLint lints the markup of .astro files, which Oxlint cannot read: the
// Astro and accessibility rules of eslint-plugin-astro, as in the Astro
// template, so installed items pass a site's lint unchanged. Vite+ lints all
// code, see vite.config.ts.
export default defineConfig([
  globalIgnores([
    "dist",
    ".astro",
    ".netlify",
    ".dev",
    "public/r",
    "liquid/assets/data-slot-*.js",
    // Files a site installs as they are, which the site's own checks cover.
    "registry/site",
  ]),
  { linterOptions: { reportUnusedDisableDirectives: "error" } },
  ...astro.configs.recommended,
  ...astro.configs["jsx-a11y-recommended"],
  {
    // Oxlint cannot read .astro markup, so ESLint keeps any and TypeScript
    // suppression comments out of it.
    files: ["**/*.astro"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "TSAnyKeyword",
          message: "Use a real type instead of any.",
        },
      ],
      "no-warning-comments": [
        "error",
        { terms: ["@ts-ignore", "@ts-expect-error", "@ts-nocheck"] },
      ],
    },
  },
  {
    // Ports of the official shadcn/ui examples keep their content, such as
    // alt="Photo" and href="#".
    files: ["src/components/examples/**/*.astro"],
    rules: {
      "astro/jsx-a11y/anchor-is-valid": "off",
      "astro/jsx-a11y/img-redundant-alt": "off",
    },
  },
])
