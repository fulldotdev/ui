// Write the registry once per style. Components use cn-* placeholder classes;
// each style maps them to Tailwind classes, the same way shadcn/ui does.
// Input is the plain `shadcn build` output, output goes to public/r.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"

import { formatRegistryFile } from "./format-registry.mjs"
import {
  buildsMenuColor,
  createStyleMaps,
  KEEP,
  STYLES,
  transformSource,
} from "./styles.mjs"

// The React registry passes its own registry.json and output folder.
const [
  input = "node_modules/.cache/fulldev-registry",
  registryPath = "registry.json",
  output = "public/r",
] = process.argv.slice(2)
const { maps, known } = createStyleMaps((path) =>
  readFileSync(new URL(`../registry/styles/${path}`, import.meta.url), "utf8")
)

// Placeholders left over: a typo, or a placeholder outside a double-quoted string.
const leftovers = (source) =>
  [...source.matchAll(/\bcn-[\w-]+/g)]
    .map(([token]) => token)
    .filter((token) => !KEEP.has(token))

// Only items in registry.json; the cache can hold files of removed items.
const registry = JSON.parse(readFileSync(registryPath, "utf8"))
const files = [
  "registry.json",
  ...registry.items.map((item) => `${item.name}.json`),
]
const errors = []
// Where a file lands in a site; ~/ is the site's root.
const sitePath = (file) => file.target?.replace(/^~\//, "") ?? file.path

for (const style of STYLES) {
  const styleMap = maps[style]
  const dir = `${output}/styles/base-${style}`
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })

  const build = async (file) => {
    const raw = readFileSync(`${input}/${file}`, "utf8")
    const item = JSON.parse(raw)
    // `shadcn init <url>` writes the base item's style to components.json.
    for (const entry of [item, ...(item.items ?? [])]) {
      if (entry.config?.style) entry.config.style = `base-${style}`
    }
    for (const entry of item.files ?? []) {
      if (typeof entry.content !== "string") continue
      // Formatted as the site formats it, see format-registry.mjs.
      entry.content = await formatRegistryFile(
        sitePath(entry),
        transformSource(
          entry.content,
          styleMap,
          known,
          style,
          buildsMenuColor(entry.path) ? "default" : undefined
        )
      )
      for (const token of new Set(leftovers(entry.content))) {
        errors.push(`${style}: ${entry.path} still has ${token}`)
      }
    }
    // Keep the exact formatting of `shadcn build` to avoid noise in diffs.
    const json =
      JSON.stringify(item, null, 2) + (raw.endsWith("\n") ? "\n" : "")
    writeFileSync(`${dir}/${file}`, json)
  }
  await Promise.all(files.map(build))
}

if (errors.length) {
  console.error(
    `Placeholders left in the output:\n${[...new Set(errors)].join("\n")}`
  )
  process.exit(1)
}

console.log(`Built ${files.length} registry files for: ${STYLES.join(", ")}`)
