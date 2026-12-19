import { mkdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const MODEL = 'gemini-nano-banana-3'
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`
const STYLE = [
  'Detailed editorial illustration for a developer blog.',
  'Layered composition with foreground, midground and background, subtle paper grain and soft lighting.',
  'Palette: deep navy background, warm coral, mint and cream.',
  'One clear focal point, nothing important near the edges.',
].join(' ')
const LINE_ART_STYLE = [
  'Minimal single-weight line illustration drawn with thin dark strokes on a plain pure white background.',
  'Match the line weight and level of detail of the reference image exactly.',
  'No shading, no fills, no text, letters, numbers, logos or watermarks.',
].join(' ')
const LINE_ART_SIZE = 800
const LINE_COLOR = [19, 61, 10]
const GRAY_LEVELS = 256
const DARKEST_PERCENTILE = 0.005
const BANNER_STYLE = [
  'Re-render the reference banner illustration at much higher resolution and detail.',
  'Keep the exact composition, subjects, palette and illustration style of the reference.',
  'Keep important content away from the top and bottom edges because the image is cropped to wide ratios.',
  'No text, letters, numbers, logos, stars, sparkle marks or watermarks anywhere, especially in the corners.',
].join(' ')
const BANNER_WEBP_QUALITY = 82
const COVER_ONLY = 'Do not include any text, letters, numbers, logos or watermarks.'

const args = process.argv.slice(2)
const referencePath = takeOption('--ref')
const tracePath = takeOption('--trace')
const [slug, name, subject] = args
const isBanner = slug === 'banner'
const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/
if (!kebab.test(slug ?? '') || !kebab.test(name ?? '') || !(subject || tracePath)) {
  fail('usage: npm run image -- <slug> <name> "<subject>" [--ref <png>]  |  <slug> <name> --trace <png>  |  banner <name> "<subject>" --ref <webp>')
}

if (isBanner && !referencePath) {
  fail('banner 모드는 --ref <webp>가 필요합니다')
}

const webRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const directory = isBanner ? path.join(webRoot, 'public', 'images') : path.join(webRoot, 'content', 'assets', slug)
mkdirSync(directory, { recursive: true })
const target = path.join(directory, isBanner ? `${name}-banner.webp` : `${name}.png`)

if (tracePath) {
  await saveLineArt(readFileSync(tracePath), target)
  process.exit(0)
}

const apiKey = process.env.GEMINI_API_KEY
if (!apiKey) {
  fail('GEMINI_API_KEY가 없습니다. web/.env.local에 GEMINI_API_KEY=... 줄을 추가합니다')
}

const isCover = name.startsWith('cover')
const prompt = [isBanner ? BANNER_STYLE : referencePath ? LINE_ART_STYLE : STYLE, isCover && !referencePath ? COVER_ONLY : '', `Subject: ${subject}`]
  .filter(Boolean)
  .join('\n')
const referenceParts = referencePath
  ? [{ inlineData: { mimeType: 'image/png', data: (await referenceBytes(referencePath)).toString('base64') } }]
  : []
const response = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'x-goog-api-key': apiKey, 'content-type': 'application/json' },
  body: JSON.stringify({
    contents: [{ parts: [...referenceParts, { text: prompt }] }],
    generationConfig: {
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig: { aspectRatio: referencePath && !isBanner ? '1:1' : '16:9', imageSize: isBanner ? '4K' : '2K' },
    },
  }),
})
const body = await response.json()
if (!response.ok) {
  fail(`Gemini 요청 실패 (${response.status}): ${body.error?.message ?? '알 수 없는 오류'}`)
}
const parts = body.candidates?.[0]?.content?.parts ?? []
const image = parts.findLast((part) => !part.thought && part.inlineData)
if (!image) {
  fail(`이미지가 오지 않았습니다: ${parts.map((part) => part.text).join(' ') || body.candidates?.[0]?.finishReason}`)
}

const generated = Buffer.from(image.inlineData.data, 'base64')
if (isBanner) {
  const { width, height } = await sharp(generated).webp({ quality: BANNER_WEBP_QUALITY }).toFile(target)
  console.log(`${name}-banner.webp ${width}x${height}`)
} else if (referencePath) {
  await saveLineArt(generated, target)
} else {
  const size = isCover ? { width: 1200, height: 630 } : { width: 1200 }
  const { width, height } = await sharp(generated).resize(size).png({ palette: true, quality: 90 }).toFile(target)
  console.log(`${name}.png ${width}x${height}`)
}

async function referenceBytes(file) {
  return isBanner ? sharp(readFileSync(file)).png().toBuffer() : readFileSync(file)
}

function takeOption(flag) {
  const index = args.indexOf(flag)
  return index < 0 ? null : args.splice(index, 2)[1]
}

async function saveLineArt(source, destination) {
  const { data, info } = await sharp(source)
    .resize({ width: LINE_ART_SIZE })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const histogram = new Array(GRAY_LEVELS).fill(0)
  data.forEach((gray) => (histogram[gray] += 1))
  const background = histogram.indexOf(Math.max(...histogram))
  const darkest = percentile(histogram, data.length * DARKEST_PERCENTILE)
  const output = Buffer.alloc(data.length * 4)
  data.forEach((gray, index) => {
    const alpha = Math.round(Math.min(1, Math.max(0, (background - gray) / (background - darkest))) * 255)
    output.set([...LINE_COLOR, alpha], index * 4)
  })
  await sharp(output, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toFile(destination)
  console.log(`${path.basename(destination)} ${info.width}x${info.height} (transparent)`)
}

function percentile(histogram, count) {
  let seen = 0
  return histogram.findIndex((value) => (seen += value) >= count)
}

function fail(message) {
  console.error(message)
  process.exit(1)
}
