import { join } from "node:path"

const directory = (inputs) =>
  join(inputs.directory, "node_modules/.cache/fulldev-og")

export async function onPreBuild({ inputs, utils }) {
  const restored = await utils.cache.restore(directory(inputs))
  console.log(`Open Graph cache: ${restored ? "restored" : "empty"}`)
}

export async function onBuild({ inputs, utils }) {
  await utils.cache.save(directory(inputs))
}
