// Loops over media-source/ (a copy of the Drive folder), makes web-sized photos and
// videos in public/media/, and writes the list the site reads to src/media.json.
// Files that start with "Syncorb" go to the Syncorb project; everything else to the gallery.
// Location data and other EXIF is dropped from every file.
import { readdir, mkdir, writeFile, rm } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import sharp from 'sharp'

const src = process.argv[2] ?? 'media-source', out = 'public/media'
await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true })
const list = []
const files = (await readdir(src, { recursive: true })).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
for (const f of files) {
  const file = path.join(src, f), ext = path.extname(f).toLowerCase()
  const kind = /^\.(jpe?g|png|webp|heic|heif)$/.test(ext) ? 'photo' : /^\.(mp4|mov|m4v|webm)$/.test(ext) ? 'video' : null
  if (!kind) continue
  const id = String(list.length + 1).padStart(3, '0'), base = path.basename(f)
  const place = /shanghai/i.test(f) ? 'Shanghai' : /taipei|taiwan/i.test(f) ? 'Taipei' : undefined
  try {
    let still = file
    if (kind === 'video') {
      still = `${out}/${id}-poster.png`
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-map_metadata', '-1', '-vf', "scale='min(1280,iw)':'min(1280,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2", '-c:v', 'libx264', '-crf', '27', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', `${out}/${id}.mp4`])
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', '0.5', '-i', `${out}/${id}.mp4`, '-frames:v', '1', still])
    }
    const big = await sharp(still).rotate().resize(1800, 1800, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toFile(`${out}/${id}.webp`)
    await sharp(still).rotate().resize(720, 720, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 74 }).toFile(`${out}/${id}-s.webp`)
    if (kind === 'video') await rm(still)
    // A few names mark a photo for a fixed place on the page.
    const role = /me_coding/i.test(f) ? 'hero' : /avatar/i.test(f) ? 'portrait' : undefined
    list.push({ id, kind, role, w: big.width, h: big.height, place, syncorb: /^syncorb/i.test(base) })
  } catch (e) { console.error('Skipped', f, e.message.split('\n')[0]) }
}
await writeFile('src/media.json', JSON.stringify(list, null, 1))
console.log(`${list.length} of ${files.length} files ready`)
