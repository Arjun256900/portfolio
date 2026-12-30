// Loops over every file in the public Drive folder and saves new ones to media-source/.
// Run `npm run media:drive` after you add photos, then `npm run media`.
import { mkdir, readdir, writeFile } from 'node:fs/promises'

const folder = '18Q8f0NshHgMhylSJzZ-_imj1o6LdaxqA', out = 'media-source'
const types = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/heic': '.heic', 'image/heif': '.heif', 'video/mp4': '.mp4', 'video/quicktime': '.mov', 'video/webm': '.webm' }
const page = await (await fetch(`https://drive.google.com/embeddedfolderview?id=${folder}#list`)).text()
const files = [...page.matchAll(/id="entry-([\w-]+)"[\s\S]*?flip-entry-title">([^<]*)</g)]
await mkdir(out, { recursive: true })
const have = await readdir(out)
for (const [, id, title] of files) {
  const name = title.replace(/&#?\w+;/g, ' ').replace(/\.\w{3,4}$/, '').replace(/[^\w .-]+/g, '_')
  if (have.some(f => f.includes(id.slice(0, 8)))) continue
  const r = await fetch(`https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`)
  const type = (r.headers.get('content-type') ?? '').split(';')[0]
  const named = r.headers.get('content-disposition')?.match(/\.(\w{3,4})"/)?.[1]
  const ext = types[type] ?? (named && `.${named.toLowerCase()}`)
  if (!r.ok || type === 'text/html' || !ext) { console.error('Skipped', title, r.status, type); continue }
  await writeFile(`${out}/${name}__${id.slice(0, 8)}${ext}`, Buffer.from(await r.arrayBuffer()))
  console.log('Saved', title)
}
console.log(`${files.length} files in the folder`)
