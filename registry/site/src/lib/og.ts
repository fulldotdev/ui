// The Open Graph image of a page path, generated from dist during the build (scripts/og.ts):
// /og/index.jpg for the homepage, /og/<path>.jpg for the others.
export const ogImage = (path: string) =>
  path === "/" ? "/og/index.jpg" : `/og${path.replace(/\/$/, "")}.jpg`
