import { defineConfig } from "vite-plus"

// Settings for `vp check`, those of fulldotdev/astro-template, so installed
// items pass a site's checks unchanged. Oxfmt formats and Oxlint lints all
// code, also the frontmatter and scripts of .astro files. ESLint lints their
// markup, see eslint.config.js; Prettier formats Liquid, see
// prettier.config.cjs. Astro builds the docs from astro.config.ts and the
// React gallery from react/vite.config.ts; neither reads this file.

export default defineConfig({
  fmt: {
    printWidth: 80,
    semi: false,
    trailingComma: "es5",
    sortPackageJson: false,
    // Requires @astrojs/compiler-rs. Without it, Oxfmt skips .astro files.
    astro: true,
    sortImports: {
      newlinesBetween: false,
      customGroups: [
        {
          groupName: "astro",
          elementNamePattern: ["astro", "astro:*", "astro:*/**", "astro/**"],
        },
        { groupName: "schemas", elementNamePattern: ["@/schemas/**"] },
        { groupName: "lib", elementNamePattern: ["@/lib/**"] },
        { groupName: "layouts", elementNamePattern: ["@/layouts/**"] },
        {
          groupName: "blocks",
          elementNamePattern: ["@/components/blocks/**"],
        },
        { groupName: "ui", elementNamePattern: ["@/components/ui/**"] },
        { groupName: "components", elementNamePattern: ["@/components/**"] },
        { groupName: "styles", elementNamePattern: ["@/styles/**"] },
      ],
      groups: [
        "builtin",
        "astro",
        ["external", "unknown"],
        { newlinesBetween: true },
        "schemas",
        "lib",
        "layouts",
        "blocks",
        "ui",
        "components",
        "styles",
        "internal",
        { newlinesBetween: true },
        ["parent", "sibling", "index"],
      ],
    },
    sortTailwindcss: {
      stylesheet: "src/styles/global.css",
      functions: ["cn", "cva"],
      attributes: ["class:list"],
    },
    overrides: [
      {
        // Shopify theme style.
        files: ["liquid/**/*.{css,js}"],
        options: {
          semi: true,
          singleQuote: true,
          printWidth: 120,
          trailingComma: "all",
        },
      },
    ],
    ignorePatterns: [
      "public/r/",
      "pnpm-lock.yaml",
      // shadcn/ui style copies, kept identical to upstream.
      "registry/styles/shadcn/",
      // Generated from the copies; formatting would reorder classes and change
      // how conflicting classes merge, so docs previews and installs would
      // differ.
      "registry/styles/adapted/",
      // Vendored assets and generated Liquid metadata keep their exact bytes.
      "liquid/assets/data-slot-*.js",
      "liquid/assets/ui-tokens.css",
      "liquid/assets/ui-manifest.json",
      "liquid/assets/ui-licenses.json",
      "liquid/LICENSE*",
      "liquid/contracts.json",
    ],
  },
  lint: {
    // The type-aware rules skip .astro files, so promises in .astro
    // frontmatter go unchecked. `typecheck` type-checks everything: plain
    // TypeScript cannot read .astro imports, so typeCheck stays off.
    options: {
      typeAware: true,
      typeCheck: false,
      denyWarnings: true,
      reportUnusedDisableDirectives: "error",
      // eslint-disable comments are for the ESLint rules on .astro markup.
      respectEslintDisableDirectives: false,
    },
    plugins: ["typescript", "unicorn", "oxc"],
    env: { browser: true, node: true },
    categories: { correctness: "error" },
    ignorePatterns: [
      "public/r",
      "liquid/assets/data-slot-*.js",
      // Files a site installs as they are, which the site's own checks cover.
      "registry/site",
    ],
    rules: {
      "typescript/no-floating-promises": [
        "error",
        {
          // node:test runs top-level tests itself.
          allowForKnownSafeCalls: [
            { from: "package", package: "node:test", name: ["test"] },
          ],
        },
      ],
      "typescript/no-misused-promises": "error",
      // Fix the type instead of switching TypeScript off.
      "typescript/no-explicit-any": "error",
      "typescript/ban-ts-comment": [
        "error",
        { "ts-expect-error": true, "ts-ignore": true, "ts-nocheck": true },
      ],
      // A site installs whole components, so tools such as knip can only tell
      // which ones it uses when components import each other through index.ts.
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^@/components/ui/[^/]+/",
              message:
                "Import another component through its index, and a file of the same component with ./",
            },
            {
              regex: "(^|/)\\.\\./",
              message:
                "Import through @/ instead of ../, and another component through its index",
            },
            {
              regex: "^@lucide/astro$",
              message:
                "Import each icon from @lucide/astro/icons/<name>: the package's index makes a site's dev server load all of them",
            },
          ],
        },
      ],
    },
    overrides: [
      {
        // The React port, with the hooks rules of the shadcn/ui React templates.
        files: ["react/**/*.{ts,tsx}"],
        plugins: ["typescript", "unicorn", "oxc", "react"],
        rules: {
          "react/rules-of-hooks": "error",
          "react/exhaustive-deps": "error",
        },
      },
      {
        // Browser tests run code in the page: they rebuild helpers from their
        // source there and wrap Storage methods to count writes.
        files: ["tests/browser/**"],
        rules: {
          "typescript/no-implied-eval": "off",
          "typescript/unbound-method": "off",
        },
      },
      {
        // The React gallery and its build read from the repository.
        files: ["react/gallery/**", "react/vite.config.ts"],
        rules: { "no-restricted-imports": "off" },
      },
    ],
  },
})
