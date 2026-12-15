// Run after `vp run build`. The docs search renders its results from page data
// and a CommandItem template (src/components/docs-search.astro), so a change
// to CommandItem's markup can empty or mislabel the results without failing
// the build.
import assert from "node:assert/strict"
import { createReadStream, existsSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join, resolve } from "node:path"
import { after, before, test } from "node:test"
import { chromium } from "playwright"

const root = resolve(process.env.DIST ?? "dist")
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
}
const server = createServer((request, response) => {
  let file = join(
    root,
    decodeURIComponent(new URL(request.url, "http://localhost").pathname)
  )
  if (existsSync(file) && statSync(file).isDirectory())
    file = join(file, "index.html")
  if (!file.startsWith(root) || !existsSync(file)) {
    response.writeHead(404).end()
    return
  }
  response.writeHead(200, {
    "content-type": types[extname(file)] ?? "application/octet-stream",
  })
  createReadStream(file).pipe(response)
})
let origin
before(async () => {
  await new Promise((done) => server.listen(0, "127.0.0.1", done))
  origin = `http://127.0.0.1:${server.address().port}`
})
after(() => server.close())

test("the docs navigation lists every component in catalog order", async (t) => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  for (const path of [
    "/components/",
    "/react/components/",
    "/liquid/components/",
  ]) {
    await page.goto(origin + path)
    const links = (scope) =>
      page
        .locator(`${scope} a[href^="${path}"]:not([href="${path}"])`)
        .evaluateAll((anchors) => anchors.map((a) => a.pathname))
    const catalog = await links("main")
    assert.ok(catalog.includes(path + "container/"))
    assert.deepEqual(
      await links('nav[aria-label="Documentation"]'),
      catalog,
      path
    )
  }
})

test("the docs search lists every page and opens a result", async (t) => {
  const browser = await chromium.launch()
  t.after(() => browser.close())
  const page = await browser.newPage()
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto(`${origin}/docs/theming/`)

  const items = await page
    .locator("[data-search-dialog] [data-slot=command-item]")
    .evaluateAll((elements) =>
      elements.map((element) => ({
        text: element.firstChild.textContent,
        label: element.dataset.label,
        href: element.getAttribute("href"),
        shortcut: element.querySelector("[data-slot=command-shortcut]")
          .textContent,
      }))
    )
  assert.ok(items.length > 50)
  for (const item of items) {
    assert.equal(item.text, item.label)
    assert.equal(item.shortcut, item.href)
  }
  assert.ok(items.some((item) => item.href === "/components/accordion/"))

  await page.getByRole("button", { name: "Search documentation" }).click()
  const input = page.locator("[data-slot=command-input]:visible")
  // The search icon focuses the input, as in shadcn/ui.
  await input.evaluate((element) => element.blur())
  await page.locator("[data-slot=input-group-addon]:visible").click()
  assert.equal(
    await input.evaluate((element) => element === document.activeElement),
    true
  )
  await input.fill("accordion")
  // Before navigating: Chromium can abort the site's cross-document view
  // transition with a page error on any link.
  assert.deepEqual(errors, [])
  await page.keyboard.press("Enter")
  await page.waitForURL(`${origin}/components/accordion/`)
})
