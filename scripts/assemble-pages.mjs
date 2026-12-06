import { cp, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = join(root, 'dist')
const pages = join(root, 'pages')
const spot = process.argv[2]
if (!spot) throw new Error('Provide the directory containing the compiled Spot demo')
const { base } = JSON.parse(await readFile(join(dist, 'deployment.json'), 'utf8'))
if (base !== '/Today-public-candidate/today/') {
  throw new Error('Build Today with TODAY_WEB_BASE=/Today-public-candidate/today/ first')
}
await readFile(join(spot, 'index.html'))

const stage = await mkdtemp(join(root, '.pages-'))
try {
  const site = join(stage, 'site')
  await cp(pages, site, { recursive: true })
  await cp(spot, join(site, 'spot'), { recursive: true })
  await cp(dist, join(site, 'today'), { recursive: true })

  // Keep installed Today PWAs associated with their original manifest URL and identity.
  const legacyManifest = JSON.parse(await readFile(join(dist, 'manifest.webmanifest'), 'utf8'))
  legacyManifest.id = './'
  legacyManifest.start_url = './today/'
  legacyManifest.scope = './today/'
  legacyManifest.icons = legacyManifest.icons.map((icon) => ({ ...icon, src: './today/icon.svg' }))
  await writeFile(
    join(site, 'manifest.webmanifest'),
    JSON.stringify(legacyManifest, null, 2) + '\n',
  )

  const previous = join(stage, 'previous')
  await rename(dist, previous)
  try {
    await rename(site, dist)
  } catch (error) {
    await rename(previous, dist)
    throw error
  }
} finally {
  await rm(stage, { recursive: true, force: true })
}
