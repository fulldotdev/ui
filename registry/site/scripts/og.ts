// Draws the Open Graph images of a built site into its dist/og/ (1200 by
// 630, JPEG): the top of a page as a visitor on a laptop sees it, header
// included, in a 1440 by 756 window. Animations show their end state,
// elements fixed over the page, such as a chat button, stay out, and an embed
// from another site shows what lies behind it.
//
//   node scripts/og.ts [dist]
//
// It reads only the built HTML, after `astro build`. An og:image with
// data-og-source names the page whose hero it shows, such as "/contact/" on
// /meeting/. Each such page is drawn once and saved under a content hash
// (/og/contact.<hash>.jpg); the og:image and twitter:image that carried the
// old URL on each page that refers to it get the new one. Images without the
// marker stay as they are. A second run over the same dist/ changes nothing
// while the pixels stay the same.
// The site's node_modules/.cache/fulldev-og holds the images and their
// input fingerprints between builds. Netlify restores and saves that folder.
//
// The folder is served on a free localhost port; only its own files load. It
// draws with Playwright's Chromium headless shell, installed when missing, or
// with the browser binary in CHROME.
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"
import { parse, type DefaultTreeAdapterTypes } from "parse5"
import { chromium, type Browser } from "playwright-core"
import sirv from "sirv"

import { ogImage } from "../src/lib/og.ts"

// A laptop's browser window at the card's 1.91:1, scaled down to the card.
const view = { width: 1440, height: 756 }
const card = { width: 1200, height: 630 }

type Meta = { content: string; source?: string; start: number; end: number }
type Page = { file: string; html: string; metas: Meta[] }
export type Plan = {
  // The image each owner page draws, such as /contact/ to /og/contact.jpg.
  owners: Map<string, string>
  // The pages with a data-og-source and their og:image and twitter:image.
  pages: Page[]
}

// The file of a URL path in dir; a path that leaves dir fails.
const inside = (dir: string, path: string) => {
  const file = join(dir, decodeURIComponent(path))
  const rest = relative(dir, file)
  if (!rest || rest.split(sep)[0] === ".." || isAbsolute(rest))
    throw new Error(`${path} is outside ${dir}`)
  return file
}

const hashed = (image: string, jpeg: Buffer) =>
  image.replace(
    /\.jpg$/,
    `.${createHash("sha256").update(jpeg).digest("hex").slice(0, 12)}.jpg`
  )

// Whether path is a hashed copy of image, from an earlier run.
const isHashed = (image: string, path: string) => {
  const stem = image.slice(0, -".jpg".length)
  return (
    path.startsWith(stem) &&
    /^\.[0-9a-f]{12}\.jpg$/.test(path.slice(stem.length))
  )
}

// The og:image and twitter:image tags, with their content attribute's place
// in the source, so a rewrite touches only those characters.
const metasOf = (html: string) => {
  const metas: Meta[] = []
  const walk = (node: DefaultTreeAdapterTypes.ParentNode, source?: string) => {
    for (const child of node.childNodes) {
      if (!("tagName" in child)) continue
      const attr = (name: string) =>
        child.attrs.find((each) => each.name === name)?.value
      const content = attr("content")
      const owner = attr("data-og-source") ?? source
      const place = child.sourceCodeLocation?.attrs?.content
      const name = attr("property") ?? attr("name")
      if (
        child.tagName === "meta" &&
        [
          "og:image",
          "og:image:url",
          "og:image:secure_url",
          "twitter:image",
          "twitter:image:src",
        ].includes(name ?? "") &&
        content !== undefined &&
        place
      )
        metas.push({
          content,
          source: owner,
          start: place.startOffset,
          end: place.endOffset,
        })
      walk(child, owner)
    }
  }
  walk(parse(html, { sourceCodeLocationInfo: true }))
  return metas
}

// Finds every generated image in dist and the page it is drawn from. It
// fails on a source that is not a page of dist, or a marked og:image whose
// URL is not that page's image.
export const plan = (dist: string): Plan => {
  const owners = new Map<string, string>()
  const pages: Page[] = []
  const names = readdirSync(dist, { recursive: true, encoding: "utf8" })
  for (const name of names.sort()) {
    if (!name.endsWith(".html")) continue
    const file = join(dist, name)
    const html = readFileSync(file, "utf8")
    if (!html.includes("data-og-source")) continue
    const metas = metasOf(html)
    for (const { content, source } of metas) {
      if (source === undefined) continue
      if (
        !source.startsWith("/") ||
        new URL(source, "http://localhost").pathname !== source
      )
        throw new Error(`${name}: data-og-source "${source}" is not a path`)
      const image = ogImage(source)
      const path = URL.canParse(content) ? new URL(content).pathname : ""
      if (path !== image && !isHashed(image, path))
        throw new Error(`${name}: ${content} is not the image of ${source}`)
      if (owners.has(source)) continue
      const files = source.endsWith("/")
        ? [`${source}index.html`]
        : [`${source}.html`, `${source}/index.html`]
      if (!files.some((page) => existsSync(inside(dist, page))))
        throw new Error(`${name}: data-og-source ${source} is not in ${dist}`)
      owners.set(source, image)
    }
    pages.push({ file, html, metas })
  }
  return { owners, pages }
}

// Saves each owner's JPEG under its hash and points the pages at it. A file
// that already holds the same bytes stays; another file with that name
// fails.
export const apply = (
  dist: string,
  { owners, pages }: Plan,
  jpegs: Map<string, Buffer>
) => {
  const images = new Map<string, string>()
  for (const [source, image] of owners) {
    const jpeg = jpegs.get(source)
    if (!jpeg) throw new Error(`No image drawn for ${source}`)
    const path = hashed(image, jpeg)
    const file = inside(dist, path)
    if (!existsSync(file)) {
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, jpeg)
      console.log(relative(process.cwd(), file))
    } else if (!readFileSync(file).equals(jpeg))
      throw new Error(`${file} already exists with other content`)
    images.set(source, path)
  }
  for (const { file, html, metas } of pages) {
    const urls = new Map<string, string>()
    for (const { content, source } of metas) {
      const path = source === undefined ? undefined : images.get(source)
      if (path) urls.set(content, new URL(path, content).href)
    }
    let next = html
    for (const { content, start, end } of metas.toReversed()) {
      const url = urls.get(content)
      if (!url || url === content) continue
      next = `${next.slice(0, start)}content="${url}"${next.slice(end)}`
    }
    if (next !== html) writeFileSync(file, next)
  }
}

// Runs in the page: hides the elements fixed over the page, such as a chat
// button, but not the header or what holds it, and embeds from other sites,
// then waits for the fonts and the images in view.
const settle = async () => {
  scrollTo(0, 0)
  const headers = [...document.querySelectorAll("[data-slot=header], header")]
  for (const element of document.body.querySelectorAll<HTMLElement>("*"))
    if (
      getComputedStyle(element).position === "fixed" &&
      !headers.some(
        (header) => element.contains(header) || header.contains(element)
      )
    )
      element.style.setProperty("display", "none", "important")
  // An embed from another site, such as a Vimeo video, cannot load here, so
  // what lies behind it shows instead of the browser's error page.
  for (const frame of document.querySelectorAll("iframe"))
    if (frame.src && new URL(frame.src).origin !== location.origin)
      frame.style.setProperty("visibility", "hidden", "important")
  // Measuring lays the page out, so the fonts it needs start loading.
  const images = [...document.images].filter((img) => {
    const box = img.getBoundingClientRect()
    return box.width > 0 && box.height > 0 && box.top < innerHeight
  })
  for (const img of images) img.loading = "eager"
  await document.fonts.ready
  await Promise.all(
    images.map((img) =>
      img.decode().catch(() => {
        throw new Error(`${img.currentSrc || img.src} did not load`)
      })
    )
  )
  await new Promise((done) =>
    requestAnimationFrame(() => requestAnimationFrame(done))
  )
}

type Drawing = { jpeg: Buffer; resources: string[] }

// Draws the top of each owner page of dist as its card.
const draw = async (dist: string, sources: string[]) => {
  if (!process.env.CHROME) {
    const cli = new URL(
      "cli.js",
      import.meta.resolve("playwright-core/package.json")
    )
    execFileSync(
      process.execPath,
      [fileURLToPath(cli), "install", "chromium", "--only-shell"],
      { stdio: "inherit" }
    )
  }
  const files = sirv(dist)
  const server = createServer((req, res) =>
    files(req, res, () => {
      res.statusCode = 404
      res.end("Not found")
    })
  )
  let browser: Browser | undefined
  try {
    await new Promise<void>((done, fail) =>
      server.once("error", fail).listen(0, "127.0.0.1", done)
    )
    const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
    browser = await chromium.launch({ executablePath: process.env.CHROME })
    const activeBrowser = browser
    const drawings = new Map<string, Drawing>()
    let next = 0
    // Reuse one browser with bounded concurrency.
    await Promise.all(
      Array.from({ length: Math.min(4, sources.length) }, async () => {
        while (next < sources.length) {
          const source = sources[next++]!
          // A fresh context records every request, even when another page
          // already loaded the same stylesheet, font or public image.
          const context = await activeBrowser.newContext({
            viewport: view,
            deviceScaleFactor: card.width / view.width,
            reducedMotion: "reduce",
            serviceWorkers: "block",
          })
          try {
            // Analytics and APIs never see the run or hold it up.
            await context.route(
              (url) => url.origin !== origin,
              (route) => route.abort()
            )
            const page = await context.newPage()
            const resources = new Set([source])
            page.on("request", (request) => {
              const url = new URL(request.url())
              if (url.origin === origin) resources.add(url.pathname)
            })
            await page.goto(new URL(source, origin).href, {
              waitUntil: "load",
            })
            await page.evaluate(settle)
            drawings.set(source, {
              jpeg: await page.screenshot({
                type: "jpeg",
                quality: 85,
                animations: "disabled",
              }),
              resources: [...resources].sort(),
            })
          } finally {
            await context.close()
          }
        }
      })
    )
    return drawings
  } finally {
    await browser?.close().catch(() => {})
    server.closeAllConnections()
    await new Promise((done) => server.close(done))
  }
}

const digest = (input: string | Buffer) =>
  createHash("sha256").update(input).digest("hex")

// Metadata is rewritten after drawing. Normalize those URLs so a direct
// rerun and a fresh Astro build have the same input fingerprint.
const normalize = (html: string) => {
  const metas = metasOf(html)
  const urls = new Map(
    metas
      .filter((meta) => meta.source !== undefined)
      .map((meta) => [
        meta.content,
        new URL(ogImage(meta.source!), meta.content).href,
      ])
  )
  for (const { content, start, end } of metas.toReversed()) {
    const url = urls.get(content)
    if (url) html = `${html.slice(0, start)}content="${url}"${html.slice(end)}`
  }
  return html
}

// Cache entries describe the files Chromium actually requested, including
// imported CSS, scripts, fonts and responsive images. Hash each file once
// per run; a changed dependency invalidates only the pages that loaded it.
export const generate = async (
  dist: string,
  {
    cacheDir = join(dirname(dist), "node_modules/.cache/fulldev-og"),
    render = draw,
  }: { cacheDir?: string; render?: typeof draw } = {}
) => {
  const work = plan(dist)
  const customBrowser = process.env.CHROME && statSync(process.env.CHROME)
  const fingerprint = digest(
    [
      readFileSync(fileURLToPath(import.meta.url), "utf8"),
      readFileSync(
        fileURLToPath(import.meta.resolve("playwright-core/package.json")),
        "utf8"
      ),
      process.platform,
      process.arch,
      customBrowser
        ? `${process.env.CHROME}:${customBrowser.size}:${customBrowser.mtimeMs}`
        : "managed-chromium",
    ].join("\n")
  )
  const inputs = new Map<string, string>()
  const inputHash = (path: string) => {
    let hash = inputs.get(path)
    if (hash !== undefined) return hash
    // Match sirv's file and directory-index resolution, including routes
    // without a trailing slash.
    const stem = path.replace(/\/$/, "")
    const file = ["", ".html", ".htm"]
      .flatMap((extension) => [
        ...(stem ? [`${stem}${extension}`] : []),
        `${stem}/index${extension}`,
      ])
      .map((name) => inside(dist, name))
      .find((name) => existsSync(name) && statSync(name).isFile())
    if (!file) hash = "missing"
    else
      hash = digest(
        file.endsWith(".html")
          ? normalize(readFileSync(file, "utf8"))
          : readFileSync(file)
      )
    inputs.set(path, hash)
    return hash
  }
  const jpegs = new Map<string, Buffer>()
  const missing: string[] = []
  mkdirSync(cacheDir, { recursive: true })
  for (const source of work.owners.keys()) {
    const entry = join(cacheDir, digest(source))
    try {
      const cached = JSON.parse(readFileSync(`${entry}.json`, "utf8")) as {
        renderer: string
        image: string
        resources: [string, string][]
      }
      if (
        cached.renderer !== fingerprint ||
        !cached.resources.some(([path]) => path === source) ||
        !cached.resources.every(([path, hash]) => inputHash(path) === hash)
      )
        throw new Error("Changed input")
      const jpeg = readFileSync(`${entry}.jpg`)
      if (digest(jpeg) !== cached.image) throw new Error("Changed cache image")
      jpegs.set(source, jpeg)
    } catch {
      missing.push(source)
    }
  }
  if (missing.length) {
    const drawings = await render(dist, missing)
    for (const source of missing) {
      const drawing = drawings.get(source)
      if (!drawing) throw new Error(`No image drawn for ${source}`)
      const entry = join(cacheDir, digest(source))
      writeFileSync(`${entry}.jpg`, drawing.jpeg)
      writeFileSync(
        `${entry}.json`,
        JSON.stringify({
          renderer: fingerprint,
          image: digest(drawing.jpeg),
          resources: [...new Set([source, ...drawing.resources])].map(
            (path) => [path, inputHash(path)]
          ),
        })
      )
      jpegs.set(source, drawing.jpeg)
    }
  }
  apply(dist, work, jpegs)
  const active = new Set([...work.owners.keys()].map(digest))
  for (const name of readdirSync(cacheDir))
    if (
      /^[a-f0-9]{64}\.(json|jpg)$/.test(name) &&
      !active.has(name.slice(0, 64))
    )
      rmSync(join(cacheDir, name))
  const result = {
    rendered: missing.length,
    reused: work.owners.size - missing.length,
  }
  console.log(
    `Open Graph: ${result.rendered} rendered, ${result.reused} reused`
  )
  return result
}

if (import.meta.main) await generate(resolve(process.argv[2] ?? "dist"))
