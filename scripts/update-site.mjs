// Bring the Fulldev UI items installed in a client site up to date, keeping the
// site's own edits. Run it inside a worktree of the site, on a fresh branch from
// main, after installing its dependencies, with this ui checkout on an
// up-to-date main:
//
//   node ~/projects/ui/scripts/update-site.mjs                  # dry run, changes nothing
//   node ~/projects/ui/scripts/update-site.mjs --write          # update the site
//   node ~/projects/ui/scripts/update-site.mjs --report <file>  # also save the report
//
// 1. Finds installed registry items and classifies each installed file as
//    current, old (an unmodified earlier Fulldev UI release), or custom (edited).
//    It compares against the built registry in public/r for the site's style,
//    not the source files, which have cn-* placeholders since 0.17. Source
//    versions without placeholders still count, for installs from before then.
// 2. With --write, reinstalls those items with the shadcn CLI from the live
//    registry, which also adds new files, registry dependencies, and npm
//    dependencies. It needs a clean git worktree, so every change shows in git.
// 3. Re-applies local edits to custom files with a three-way merge, using the
//    closest earlier release as the base. A conflict, or equally close releases
//    that merge differently, keeps the local file and writes the new version
//    next to it as <file>.upstream.
// 4. Any other existing file the install changed, also git-ignored ones, apart
//    from package manifests, lockfiles and components.json, is restored the
//    same way, and a deleted file comes back, so a client edit is never lost
//    silently. This also runs when the install fails partway; the report then
//    has an `error`.
//
// Review every file in `merged` and `conflicts`, and delete the .upstream files.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const UI = fileURLToPath(new URL("..", import.meta.url))
const ITEM_TYPES = ["registry:ui", "registry:block"]
// Where a file lands in the site; ~/ is the site's root, as for scripts/og.ts.
const sitePath = (f) => (f.target ?? f.path).replace(/^~\//, "")
const LOCKFILES = new Set([
  "pnpm-lock.yaml",
  "package-lock.json",
  "yarn.lock",
  "bun.lock",
  "bun.lockb",
])
// Files the install is expected to change.
const EXPECTED = new Set(["components.json", "package.json", ...LOCKFILES])

const run = (cmd, args, cwd, options = {}) =>
  execFileSync(cmd, args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 1 << 28,
    stdio: ["ignore", "pipe", "pipe"],
    ...options,
  })
const git = (args, cwd) => run("git", args, cwd)

// Exact comparison, apart from line endings and surrounding blank lines.
// Formatting differences are handled by formatting with the site's formatter
// first; without one a file is custom, which is the safe side.
const same = (a, b) =>
  a.replace(/\r\n/g, "\n").trim() === b.replace(/\r\n/g, "\n").trim()

const lineDiff = (a, b) => {
  const A = a.split("\n")
  const B = b.split("\n")
  const setA = new Set(A)
  const setB = new Set(B)
  return (
    A.filter((l) => !setB.has(l)).length + B.filter((l) => !setA.has(l)).length
  )
}

// The site's style decides which built registry it installed from. Before 0.17
// every install got the vega output at public/r/{name}.json, which Netlify now
// serves from public/r/styles/base-vega; git keeps the history of both paths.
const builtPaths = (name, style) => [
  `public/r/styles/${style?.startsWith("base-") ? style : "base-vega"}/${name}.json`,
  `public/r/${name}.json`,
]

// Every released version of one file of an item, newest first. --full-history
// keeps versions from merged branches that a later merge replaced. The first entry
// is the current version when the item is still in the registry.
const createHistory = (ui) => {
  const shown = new Map()
  const show = (commit, file) => {
    const key = `${commit}:${file}`
    if (!shown.has(key)) {
      try {
        shown.set(key, git(["show", key], ui))
      } catch {
        shown.set(key, null)
      }
    }
    return shown.get(key)
  }
  const fileOf = (json, source) => {
    try {
      const entry = JSON.parse(json).files?.find((f) => f.path === source)
      return typeof entry?.content === "string" ? entry.content : null
    } catch {
      return null
    }
  }
  return (name, source, style) => {
    const built = builtPaths(name, style)
    const commits = git(
      ["log", "--format=%H", "--full-history", "HEAD", "--", ...built, source],
      ui
    )
      .split("\n")
      .filter(Boolean)
    const out = []
    const add = (text) => {
      if (text !== null && !out.includes(text)) out.push(text)
    }
    const current = show("HEAD", built[0])
    add(current === null ? null : fileOf(current, source))
    for (const commit of commits) {
      for (const file of built) {
        const json = show(commit, file)
        if (json !== null) add(fileOf(json, source))
      }
      // Sources with cn-* placeholders were never installed as they are.
      const text = show(commit, source)
      if (text !== null && !/\bcn-[a-z]/.test(text)) add(text)
    }
    return out
  }
}

// The site's formatter with its own config: Vite+ (`vp fmt`, configured in
// vite.config.ts) on sites from the current Astro template, Oxfmt or Prettier
// on older ones. Each reads stdin with --stdin-filepath and skips the paths
// its config ignores. That path is relative to the site: an absolute one
// through a symlink, such as ~/projects, would bypass the ignores.
const FORMATTERS = [
  {
    name: "Vite+",
    bin: "vp",
    args: ["fmt"],
    write: ["--no-error-on-unmatched-pattern"],
  },
  { name: "Oxfmt", bin: "oxfmt", write: ["--no-error-on-unmatched-pattern"] },
  { name: "Prettier", bin: "prettier", write: ["--write", "--ignore-unknown"] },
]

// Format like the site, so comparisons ignore formatting.
const createFormat = (cwd) => {
  const formatter = FORMATTERS.map((f) => ({
    args: [],
    ...f,
    bin: path.join(cwd, "node_modules/.bin", f.bin),
  })).find((f) => fs.existsSync(f.bin))
  const cache = new Map()
  // Without a formatter, files that differ only in formatting count as custom.
  let warned = false
  const warn = (reason) => {
    if (warned) return
    warned = true
    console.error(
      `${reason}. Files that differ only in formatting count as custom; install the site's dependencies first.`
    )
  }
  const format = (text, file) => {
    if (!formatter) {
      warn("No Vite+, Oxfmt or Prettier in node_modules")
      return text
    }
    const key = `${file}\0${text}`
    if (!cache.has(key)) {
      try {
        cache.set(
          key,
          run(
            formatter.bin,
            [...formatter.args, "--stdin-filepath", file],
            cwd,
            { input: text, stdio: ["pipe", "pipe", "pipe"] }
          )
        )
      } catch (error) {
        warn(
          `${formatter.name} failed on ${file}: ${error.stderr?.split("\n").find(Boolean)}`
        )
        cache.set(key, text)
      }
    }
    return cache.get(key)
  }
  // Formats files in place, as the site's own fix script would.
  format.write = formatter
    ? (files) =>
        run(
          formatter.bin,
          [...formatter.args, ...formatter.write, ...files],
          cwd
        )
    : null
  return format
}

const repoName = (cwd) => {
  try {
    return git(["remote", "get-url", "origin"], cwd)
      .trim()
      .replace(/\.git$/, "")
      .split("/")
      .pop()
  } catch {
    return path.basename(cwd)
  }
}

// 1. Classify. Read-only.
export const classify = ({ cwd = process.cwd(), ui = UI } = {}) => {
  const registry = JSON.parse(
    fs.readFileSync(path.join(ui, "registry.json"), "utf8")
  )
  const config = JSON.parse(
    fs.readFileSync(path.join(cwd, "components.json"), "utf8")
  )
  const history = createHistory(ui)
  const format = createFormat(cwd)
  const installed = []
  const files = []
  const seen = new Set()
  for (const item of registry.items) {
    const present = (item.files ?? []).filter((f) =>
      fs.existsSync(path.join(cwd, sitePath(f)))
    )
    // Shared assets such as placeholder.svg do not mean the item is installed;
    // a site file item counts by its first file, such as scripts/og.ts, so a
    // file it gains later still reaches the site.
    if (
      (ITEM_TYPES.includes(item.type) &&
        present.some((f) => sitePath(f).startsWith("src/components/"))) ||
      (item.type === "registry:file" && present.includes(item.files[0]))
    ) {
      installed.push(item.name)
    }
    // Still classify every file the install can write, also of dependencies.
    for (const f of present) {
      const file = sitePath(f)
      if (seen.has(file)) continue
      seen.add(file)
      const local = fs.readFileSync(path.join(cwd, file), "utf8")
      const versions = history(item.name, f.path, config.style)
      // Formatting is slow, so only when the plain comparison finds nothing.
      let match = versions.findIndex((v) => same(v, local))
      const formatted =
        match === -1 ? versions.map((v) => format(v, file)) : versions
      if (match === -1) {
        match = formatted.findIndex((v) => same(v, local))
      }
      let status = "custom"
      if (match === 0) status = "current"
      else if (match > 0) status = "old"
      let bases = []
      if (status === "custom" && formatted.length) {
        const distance = formatted.map((v) => lineDiff(v, local))
        const closest = Math.min(...distance)
        bases = formatted.filter((_, i) => distance[i] === closest)
      }
      files.push({ item: item.name, file, status, local, bases })
    }
  }
  return {
    report: {
      repo: repoName(cwd),
      ui: git(["rev-parse", "--short", "HEAD"], ui).trim(),
      style: config.style ?? null,
      items: installed,
      counts: Object.fromEntries(
        ["current", "old", "custom"].map((s) => [
          s,
          files.filter((f) => f.status === s).length,
        ])
      ),
      custom: files.filter((f) => f.status === "custom").map((f) => f.file),
    },
    files,
    format,
  }
}

// Reinstall from the live registry in the project's style.
const shadcnAdd = ({ cwd, items }) => {
  const file = path.join(cwd, "components.json")
  const config = JSON.parse(fs.readFileSync(file, "utf8"))
  config.registries = {
    ...config.registries,
    "@fulldev": config.style?.startsWith("base-")
      ? "https://ui.full.dev/r/styles/{style}/{name}.json"
      : "https://ui.full.dev/r/{name}.json",
  }
  fs.writeFileSync(file, JSON.stringify(config, null, 2) + "\n")
  execFileSync(
    "npx",
    [
      "-y",
      "shadcn@latest",
      "add",
      ...items.map((n) => `@fulldev/${n}`),
      "--overwrite",
      "--yes",
    ],
    { cwd, stdio: "inherit" }
  )
}

const changed = (cwd) =>
  git(["diff", "--name-only", "-z", "HEAD"], cwd).split("\0").filter(Boolean)
const untracked = (cwd) =>
  git(["ls-files", "--others", "--exclude-standard", "-z"], cwd)
    .split("\0")
    .filter(Boolean)

// Three-way merge, or null on a conflict.
const mergeFile = (ours, base, theirs) => {
  const dir = fs.mkdtempSync(
    path.join(fs.realpathSync(os.tmpdir()), "fd-merge-")
  )
  fs.writeFileSync(`${dir}/ours`, ours)
  fs.writeFileSync(`${dir}/base`, base)
  fs.writeFileSync(`${dir}/theirs`, theirs)
  try {
    return run("git", [
      "merge-file",
      "-p",
      `${dir}/ours`,
      `${dir}/base`,
      `${dir}/theirs`,
    ])
  } catch {
    return null
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

// Readable regular files only: symlinks and unreadable files cannot be kept.
const snapshot = (file) => {
  try {
    return fs.lstatSync(file).isFile() ? fs.readFileSync(file) : null
  } catch {
    return null
  }
}

// Ignored files outside dependencies and build output, which git diff misses.
const ignored = (cwd) =>
  new Map(
    git(
      [
        "ls-files",
        "--others",
        "--ignored",
        "--exclude-standard",
        "-z",
        "--",
        ".",
        ":!:**/node_modules/**",
        ":!:dist/**",
        ":!:.astro/**",
        ":!:.netlify/**",
      ],
      cwd
    )
      .split("\0")
      .filter(Boolean)
      .map((file) => [file, snapshot(path.join(cwd, file))])
      .filter(([, content]) => content !== null)
  )

// Keep the local file and put the new version, if any, next to it for review.
const keepLocal = (cwd, file, local, theirs) => {
  const target = path.join(cwd, file)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, local)
  if (theirs !== null) fs.writeFileSync(`${target}.upstream`, theirs)
}
const readOrNull = (file, encoding) =>
  fs.existsSync(file) ? fs.readFileSync(file, encoding) : null

// 2 to 4. Writes to the site.
export const update = ({
  cwd = process.cwd(),
  ui = UI,
  install = shadcnAdd,
} = {}) => {
  if (git(["status", "--porcelain"], cwd).trim()) {
    throw new Error(
      "--write needs a clean git worktree, so every change shows in git. Commit or stash first."
    )
  }
  const { report, files, format } = classify({ cwd, ui })
  Object.assign(report, { merged: [], conflicts: [], added: [] })
  if (!report.items.length) return report

  const before = ignored(cwd)
  try {
    install({ cwd, items: report.items })
  } catch (error) {
    // Still restore and merge what it wrote before failing.
    report.error = `Install failed: ${error.message}`
  }

  // One file failing to recover must not stop the others.
  const recover = (file, step) => {
    try {
      step()
    } catch (error) {
      report.error = [report.error, `${file}: ${error.message}`]
        .filter(Boolean)
        .join("; ")
    }
  }
  const conflict = (file, local, theirs) => {
    keepLocal(cwd, file, local, theirs)
    report.conflicts.push(file)
  }

  // 3. Re-apply local edits.
  for (const f of files.filter((f) => f.status === "custom")) {
    recover(f.file, () => {
      const raw = readOrNull(path.join(cwd, f.file), "utf8")
      if (raw === null) return conflict(f.file, f.local, null)
      const theirs = format(raw, f.file)
      if (same(theirs, f.local)) return
      // Equally close releases must give the same merge, or the base is a guess.
      const merges = f.bases.map((base) => mergeFile(f.local, base, theirs))
      const merged = merges[0]
      if (!merges.length || merges.some((m) => m === null || m !== merged)) {
        return conflict(f.file, f.local, theirs)
      }
      fs.writeFileSync(path.join(cwd, f.file), merged)
      report.merged.push(f.file)
    })
  }

  // 4. Restore every other changed or deleted file, unless it was a known
  // unmodified registry file that the install updated.
  const known = new Set(files.map((f) => f.file))
  const custom = new Set(report.custom)
  for (const file of changed(cwd)) {
    if (EXPECTED.has(file) || custom.has(file)) continue
    recover(file, () => {
      const theirs = readOrNull(path.join(cwd, file))
      if (known.has(file) && theirs !== null) return
      const local = execFileSync("git", ["show", `HEAD:${file}`], {
        cwd,
        maxBuffer: 1 << 28,
      })
      conflict(file, local, theirs)
    })
  }
  for (const [file, local] of before) {
    if (custom.has(file)) continue
    recover(file, () => {
      const theirs = readOrNull(path.join(cwd, file))
      if (theirs !== null && (known.has(file) || theirs.equals(local))) return
      conflict(file, local, theirs)
    })
  }

  report.added = untracked(cwd).filter((f) => !f.endsWith(".upstream"))

  // Format only what the update wrote, not the site's other files.
  const touched = [...changed(cwd), ...report.added].filter(
    (f) => !LOCKFILES.has(f)
  )
  if (format.write && touched.length) {
    try {
      format.write(touched)
    } catch {
      // Formatting is a convenience; the report still lists every file.
    }
  }
  return report
}

// realpath, because /tmp and other paths can be symlinks.
if (
  process.argv[1] &&
  fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const args = process.argv.slice(2)
  const write = args.includes("--write")
  const reportFile = args.includes("--report")
    ? args[args.indexOf("--report") + 1]
    : null
  const unknown = args.filter(
    (a, i) => !["--write", "--report"].includes(a) && args[i - 1] !== "--report"
  )
  if (unknown.length || (args.includes("--report") && !reportFile)) {
    console.error(
      "Usage: node scripts/update-site.mjs [--write] [--report <file>]"
    )
    process.exit(1)
  }
  try {
    const report = write ? update() : { ...classify().report, dryRun: true }
    const json = JSON.stringify(report, null, 1)
    if (reportFile) fs.writeFileSync(reportFile, json + "\n")
    console.log(json)
    if (report.error) process.exit(1)
  } catch (error) {
    console.error(error.message)
    process.exit(1)
  }
}
