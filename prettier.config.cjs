/** @type {import("prettier").Config} */
// Oxfmt formats everything except Liquid, which only Shopify's Prettier plugin
// reads. `check` and `fix` run Prettier on .liquid files only.
module.exports = {
  plugins: ["@shopify/prettier-plugin-liquid"],
  printWidth: 80,
  semi: false,
  trailingComma: "es5",
  overrides: [
    {
      // Shopify theme style, as in .oxfmtrc.jsonc.
      files: "liquid/**/*.liquid",
      options: {
        semi: true,
        singleQuote: true,
        liquidSingleQuote: true,
        embeddedSingleQuote: true,
        printWidth: 120,
        trailingComma: "all",
      },
    },
  ],
}
