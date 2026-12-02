// Resolves a public-folder asset against Vite's BASE_URL so the site works from a sub-path
// (surge77.github.io/TJ3D/). A leading slash is treated as "public root", not "domain root":
// a raw `/works/x.jpg` would otherwise resolve to surge77.github.io/works/x.jpg and 404.

export function assetUrl(path: string, base: string = import.meta.env.BASE_URL): string {
  if (/^(https?:|data:|mailto:|#)/.test(path)) return path
  const prefix = base.endsWith('/') ? base : `${base}/`
  return prefix + path.replace(/^\.?\/+/, '')
}
