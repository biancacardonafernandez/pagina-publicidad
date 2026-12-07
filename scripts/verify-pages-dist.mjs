import { access, readFile } from 'node:fs/promises'
import { resolve, sep } from 'node:path'

const base = '/pagina-publicidad/'
const routes = ['servicios', 'proyectos', 'proceso', 'nosotros', 'contacto', 'admin']
const entrypoints = ['index.html', '404.html', ...routes.map((route) => `${route}/index.html`)]
const distDirectory = resolve('dist')

for (const entrypoint of entrypoints) {
  const html = await readFile(resolve(distDirectory, entrypoint), 'utf8')
  const references = [...html.matchAll(/\b(?:src|href)="([^"]+)"/g)].map((match) => match[1])
  const localReferences = references.filter((reference) => reference.startsWith('/'))

  if (!localReferences.some((reference) => /\.js(?:[?#]|$)/.test(reference))
    || !localReferences.some((reference) => /\.css(?:[?#]|$)/.test(reference))) {
    throw new Error(`${entrypoint} must reference the generated JavaScript and CSS bundles`)
  }

  for (const reference of localReferences) {
    if (!reference.startsWith(base)) {
      throw new Error(`${entrypoint} contains a local resource outside ${base}: ${reference}`)
    }

    const relativeAsset = decodeURIComponent(reference.slice(base.length).split(/[?#]/, 1)[0])
    const assetPath = resolve(distDirectory, relativeAsset)
    if (!assetPath.startsWith(`${distDirectory}${sep}`)) {
      throw new Error(`${entrypoint} contains an invalid resource path: ${reference}`)
    }
    await access(assetPath)
  }
}

console.log(`Verified ${entrypoints.length} GitHub Pages entrypoints and their local assets.`)
