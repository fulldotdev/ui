// Verify the published routes, after Astro has normalized content filenames
// and applied custom slugs. Reuse the build.
import assert from "node:assert/strict"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { test } from "node:test"
import sharp from "sharp"

test("indexed pages advertise usable share images without generating unindexed images", async () => {
  const files = readdirSync("dist", { recursive: true, encoding: "utf8" })
  const advertised = new Set<string>()
  for (const file of files.filter((file) => file.endsWith("index.html"))) {
    const html = readFileSync(join("dist", file), "utf8")
    const path = file.slice(0, -"index.html".length)
    const stem = `/og/${path ? path.slice(0, -1) : "index"}.`
    if (/<meta name="robots" content="[^"]*noindex/.test(html)) {
      assert.ok(
        !files.some((name) => `/${name}`.startsWith(stem)),
        `${file} has no fallback`
      )
      continue
    }
    const url = html.match(/property="og:image" content="([^"]+)"/)?.[1]
    assert.ok(url, `${file} has an og:image`)
    const imagePath = decodeURI(new URL(url).pathname)
    // A custom image is published by Astro's image service. Only generated
    // fallback images belong in /og and must match the page's actual route.
    if (!html.includes("data-og-source=")) continue
    assert.ok(imagePath.startsWith(stem), `${file} uses its fallback`)
    assert.match(imagePath.slice(stem.length), /^[a-f0-9]{12}\.jpg$/, file)
    assert.ok(existsSync(join("dist", imagePath)), file)
    advertised.add(imagePath)
    const metadata = await sharp(join("dist", imagePath)).metadata()
    assert.equal(metadata.format, "jpeg", file)
    assert.equal(metadata.width, 1200, file)
    assert.equal(metadata.height, 630, file)
  }
  const generated = files
    .filter(
      (file) => file.startsWith("og/") && /\.[a-f0-9]{12}\.jpg$/.test(file)
    )
    .map((file) => `/${file}`)
  assert.deepEqual(new Set(generated), advertised)
})
