// Скачивает фотографии (Unsplash License) по закреплённым ID, кадрирует и сжимает в webp.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const list = JSON.parse(fs.readFileSync('scripts/photos.json', 'utf8'))
const out = 'public/photos'
fs.mkdirSync(out, { recursive: true })
const isScene = (k) => /^(place|hands|beans|display|espresso-|table|pistachio$|chocolate$|steam)/.test(k)

async function one([key, p]) {
  const scene = isScene(key)
  const big = path.join(out, `${key}.webp`)
  if (fs.existsSync(big)) return
  const q = scene ? 'w=2000&fit=max' : 'w=1120&h=1400&fit=crop&crop=focalpoint'
  const res = await fetch(`${p.raw}?${q}&fm=jpg&q=88`, { signal: AbortSignal.timeout(40000) })
  if (!res.ok) throw new Error(`${key}: ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  await sharp(buf).webp({ quality: 78 }).toFile(big)
  await sharp(buf).resize(scene ? 900 : 480).webp({ quality: 74 }).toFile(path.join(out, `${key}-s.webp`))
}
const queue = Object.entries(list)
const errs = []
await Promise.all(Array.from({ length: 8 }, async () => {
  while (queue.length) await one(queue.shift()).catch((e) => errs.push(e.message))
}))
fs.writeFileSync('PHOTO-CREDITS.md', '# Фотографии\n\nВсе снимки — Unsplash License (свободное коммерческое использование).\n\n' +
  Object.entries(list).map(([k, p]) => `- ${k}: ${p.by}, ${p.link}`).join('\n') + '\n')
console.log('ошибки:', errs)
