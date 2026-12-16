/**
 * npm run optimize
 *
 * Phone photos are often 4000+ px and several MB – far more than a screen needs, and slow
 * on mobile data. This shrinks every photo in public/images to at most 1800 px on its longest
 * side (JPEG ~82 %, auto-rotated, metadata stripped). Aspect ratio is never changed.
 * Your untouched originals are copied to /.originals first (git-ignored).
 *
 * Only files that are over 1800 px or over 700 KB are touched; everything else is left alone.
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const DIR = path.resolve('public/images')
const BACKUP = path.resolve('.originals/images')
const MAX = 1800
const MAX_BYTES = 700 * 1024
const EXT = /\.(jpe?g|png|webp)$/i

if (!fs.existsSync(DIR)) {
  console.log('No public/images folder yet – nothing to do.')
  process.exit(0)
}

let changed = 0
for (const name of fs.readdirSync(DIR).filter((f) => EXT.test(f))) {
  const file = path.join(DIR, name)
  const input = fs.readFileSync(file) // read into memory: on Windows sharp would keep the file locked
  const size = input.length
  const meta = await sharp(input).metadata()
  const long = Math.max(meta.width ?? 0, meta.height ?? 0)
  if (long <= MAX && size <= MAX_BYTES) continue

  fs.mkdirSync(BACKUP, { recursive: true })
  fs.copyFileSync(file, path.join(BACKUP, name))

  const pipeline = sharp(input).rotate().resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true })
  const buf = /\.png$/i.test(name)
    ? await pipeline.png({ compressionLevel: 9 }).toBuffer()
    : /\.webp$/i.test(name)
      ? await pipeline.webp({ quality: 82 }).toBuffer()
      : await pipeline.jpeg({ quality: 82, mozjpeg: true }).toBuffer()
  fs.writeFileSync(file, buf)
  changed++
  console.log(`✓ ${name}: ${(size / 1024).toFixed(0)} KB → ${(buf.length / 1024).toFixed(0)} KB`)
}
console.log(changed ? `\nOptimised ${changed} photo(s). Originals saved in .originals/images` : 'All photos are already web-sized. ✦')
