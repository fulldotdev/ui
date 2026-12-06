// Run after `vp run build`. Checks the drawer's header alignment and swipe
// handle in the rendered docs across Chromium, Firefox and WebKit.
import assert from "node:assert/strict"
import { createReadStream, existsSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join, resolve } from "node:path"
import { after, before, test } from "node:test"
import { chromium, firefox, webkit } from "playwright"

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

const textAlign = (element) => getComputedStyle(element).textAlign
const handleBar = (element) => {
  const bar = getComputedStyle(element, "::after")
  return [bar.width, bar.height, bar.borderTopLeftRadius]
}

for (const browserType of [chromium, firefox, webkit]) {
  test(`${browserType.name()} drawer header and swipe handle`, async (t) => {
    const browser = await browserType.launch()
    t.after(() => browser.close())
    const page = await browser.newPage({
      viewport: { width: 390, height: 800 },
    })
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.goto(`${origin}/components/drawer/`)
    await page.evaluate(() => window.applySiteStyle("lyra"))

    const bottom = page
      .locator('main [data-slot="drawer"][data-swipe-direction="down"]')
      .first()
      .locator('[data-slot="drawer-trigger"]')
    const side = page
      .locator('main [data-slot="drawer"][data-swipe-direction="right"]')
      .first()
      .locator('[data-slot="drawer-trigger"]')
    const responsive = page
      .locator("main")
      .getByRole("button", { name: "Edit Profile", exact: true })
      .last()
    const open = async (trigger) => {
      await trigger.click()
      const popup = page.locator('[data-slot="drawer-popup"]:visible').last()
      await popup.waitFor()
      return popup
    }
    const close = async (popup) => {
      await page.keyboard.press("Escape")
      await popup.waitFor({ state: "hidden" })
    }

    await t.test("a bottom drawer centers its header", async () => {
      const popup = await open(bottom)
      const header = popup.locator('[data-slot="drawer-header"]')
      assert.equal(await header.evaluate(textAlign), "center")
      await close(popup)
    })

    await t.test("an alignment passed to the header wins", async () => {
      const popup = await open(responsive)
      const header = popup.locator('[data-slot="drawer-header"]')
      assert.equal(await header.evaluate(textAlign), "left")
      await close(popup)
    })

    await t.test("a responsive alignment wins at its breakpoint", async () => {
      // Like md:text-right: one class in a media query in the utilities layer.
      await page.addStyleTag({
        content:
          "@layer utilities { @media (min-width: 768px) { .md-text-right { text-align: right } } }",
      })
      for (const [width, align] of [
        [390, "center"],
        [1280, "right"],
      ]) {
        await page.setViewportSize({ width, height: 800 })
        const popup = await open(bottom)
        assert.equal(await popup.getAttribute("data-swipe-direction"), "down")
        const header = popup.locator('[data-slot="drawer-header"]')
        await header.evaluate((element) =>
          element.classList.add("md-text-right")
        )
        assert.equal(await header.evaluate(textAlign), align)
        await header.evaluate((element) =>
          element.classList.remove("md-text-right")
        )
        await close(popup)
      }
    })

    await t.test(
      "a side drawer starts its header on wide screens",
      async () => {
        await page.setViewportSize({ width: 1280, height: 800 })
        const popup = await open(side)
        assert.equal(await popup.getAttribute("data-swipe-direction"), "right")
        const header = popup.locator('[data-slot="drawer-header"]')
        assert.equal(await header.evaluate(textAlign), "start")
        await close(popup)
        await page.setViewportSize({ width: 390, height: 800 })
      }
    )

    await t.test(
      "a side drawer inside a bottom drawer starts its header",
      async () => {
        const popup = await open(bottom)
        const align = await popup.evaluate((outer) => {
          const inner = outer.cloneNode(false)
          inner.removeAttribute("id")
          inner.hidden = false
          inner.setAttribute("data-swipe-direction", "right")
          inner.append(
            outer.querySelector('[data-slot="drawer-header"]').cloneNode(true)
          )
          outer.append(inner)
          const value = getComputedStyle(inner.lastElementChild).textAlign
          inner.remove()
          return value
        })
        assert.equal(align, "start")
        await close(popup)
      }
    )

    await t.test("the swipe handle takes the style's bar", async () => {
      const popup = await open(bottom)
      const handle = popup.locator('[data-slot="drawer-handle"]')
      assert.deepEqual(await handle.evaluate(handleBar), ["48px", "4px", "0px"])
      await close(popup)
    })

    assert.deepEqual(errors, [])
  })
}
