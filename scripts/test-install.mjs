// Build outside the workspace so the docs site's dependencies cannot
// satisfy an import that a fresh shadcn install would miss.
import { spawn } from "node:child_process"
import { once } from "node:events"
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { join } from "node:path"

const read = (file) => JSON.parse(readFileSync(file, "utf8"))
const { packageManager, devDependencies } = read("package.json")
const config = read("components.json")
const cwd = mkdtempSync(join(tmpdir(), "fulldev-ui-"))
const write = (file, content) => writeFileSync(join(cwd, file), content)
const run = async (command, ...args) => {
  const child = spawn(command, args, { cwd, stdio: "inherit" })
  const [code] = await once(child, "exit")
  if (code !== 0) throw new Error(`${command} failed (${code})`)
}

const registry = createServer((request, response) => {
  const item = /^\/([\w-]+)\.json$/.exec(request.url)?.[1]
  try {
    const json = readFileSync(`public/r/styles/${config.style}/${item}.json`)
    response.setHeader("Content-Type", "application/json")
    response.end(json)
  } catch {
    response.writeHead(404).end()
  }
})
try {
  registry.listen(0, "127.0.0.1")
  await once(registry, "listening")
  config.registries["@fulldev"] =
    `http://127.0.0.1:${registry.address().port}/{name}.json`
  mkdirSync(join(cwd, "src/pages"), { recursive: true })
  mkdirSync(join(cwd, "src/styles"))
  write("components.json", JSON.stringify(config))
  write(
    "package.json",
    JSON.stringify({
      name: "registry-consumer",
      private: true,
      type: "module",
      packageManager,
      dependencies: {
        astro: devDependencies.astro,
        tailwindcss: devDependencies.tailwindcss,
        "@tailwindcss/vite": devDependencies["@tailwindcss/vite"],
      },
    })
  )
  write(
    "pnpm-workspace.yaml",
    "ignoreScripts: true\nignorePnpmfile: true\nminimumReleaseAgeStrict: true\ntrustPolicy: no-downgrade\n"
  )
  write(
    "tsconfig.json",
    JSON.stringify({ compilerOptions: { paths: { "@/*": ["./src/*"] } } })
  )
  write(
    "astro.config.mjs",
    'import tailwind from "@tailwindcss/vite"\nexport default { vite: { plugins: [tailwind()] } }'
  )
  write(config.tailwind.css, '@import "tailwindcss";\n')
  write(
    "src/pages/index.astro",
    `---
import "../styles/global.css"
import { Toaster } from "@/components/ui/toast"
const components = import.meta.glob(["../components/ui/*/index.ts", "../components/blocks/*.astro"], { eager: true })
---
<p>{Object.keys(components).length}</p>
<Toaster />`
  )
  await run("vp", "install")
  await run(
    "shadcn",
    "add",
    "-y",
    "@fulldev/base",
    "@fulldev/components",
    "@fulldev/blocks"
  )
  await run("vp", "exec", "astro", "build")
} finally {
  registry.close()
  rmSync(cwd, { recursive: true, force: true })
}
