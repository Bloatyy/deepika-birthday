import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'
import { imageSize } from 'image-size'

/**
 * Scans /public at build/dev time and exposes `virtual:media-manifest`:
 *   - files:  every file in public/ (so the site knows which photos / videos / music actually exist)
 *   - images: the real pixel size of every image (so frames always match the photo's true aspect ratio)
 * Drop a file into public/ and the dev server reloads by itself.
 */
function mediaManifest() {
  const ID = 'virtual:media-manifest'
  const RESOLVED = '\0' + ID
  const IMG = /\.(jpe?g|png|webp|avif|gif)$/i
  let publicDir = path.resolve('public')

  const walk = (dir, base = dir) =>
    !fs.existsSync(dir)
      ? []
      : fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
          const full = path.join(dir, e.name)
          return e.isDirectory() ? walk(full, base) : [path.relative(base, full).split(path.sep).join('/')]
        })

  const build = () => {
    const files = walk(publicDir)
    const images = {}
    for (const f of files) {
      if (!IMG.test(f)) continue
      try {
        const info = imageSize(fs.readFileSync(path.join(publicDir, f)))
        const swap = info.orientation >= 5 && info.orientation <= 8 // EXIF-rotated photos
        images[f] = { width: swap ? info.height : info.width, height: swap ? info.width : info.height }
      } catch {
        /* unreadable image – the component falls back to measuring it in the browser */
      }
    }
    return { files, images }
  }

  return {
    name: 'media-manifest',
    configResolved(cfg) {
      publicDir = cfg.publicDir
    },
    resolveId(id) {
      return id === ID ? RESOLVED : null
    },
    load(id) {
      return id === RESOLVED ? `export default ${JSON.stringify(build())}` : null
    },
    configureServer(server) {
      server.watcher.add(publicDir)
      const onChange = (file) => {
        if (!path.resolve(file).startsWith(path.resolve(publicDir))) return
        const mod = server.moduleGraph.getModuleById(RESOLVED)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', onChange).on('unlink', onChange)
    },
  }
}

export default defineConfig({
  // './' keeps every asset path relative, so the build works from any host or sub-folder.
  base: './',
  plugins: [react(), mediaManifest()],
  build: { target: 'es2020', chunkSizeWarningLimit: 900 },
})
