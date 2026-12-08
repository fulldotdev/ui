// Formats a built registry file with this repository's Oxfmt config, the
// Astro template's, so an installed file is what the site's own formatter
// makes of it. Filling in cn-* placeholders leaves classes unsorted; the
// registry tests check that sorting them does not change what cn() keeps.
import { readFileSync } from "node:fs"
import { format } from "oxfmt"
import ts from "typescript"

const config = ts.parseConfigFileTextToJson(
  ".oxfmtrc.jsonc",
  readFileSync(new URL("../.oxfmtrc.jsonc", import.meta.url), "utf8")
).config
delete config.$schema
delete config.ignorePatterns

// Many files are the same in every style, so each is formatted once.
const cache = new Map()

// The formatted content, or an error for content Oxfmt cannot parse. `path`
// is where the file lands in a site; other file types stay as they are.
export const formatRegistryFile = (path, content) => {
  if (!/\.(astro|[cm]?[jt]sx?|css|json|ya?ml)$/.test(path)) {
    return Promise.resolve(content)
  }
  const key = `${path}\0${content}`
  if (!cache.has(key)) {
    cache.set(
      key,
      format(path, content, config).then(({ code, errors }) => {
        if (errors.length) {
          throw new Error(`${path} does not format: ${errors[0].message}`)
        }
        return code
      })
    )
  }
  return cache.get(key)
}
