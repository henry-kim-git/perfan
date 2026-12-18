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
  'Minimal single-weight line illustration drawn with thin dark green strokes on a flat pale blue-grey background.',
  'Match the line weight, color, background and level of detail of the reference image exactly.',
  'No shading, no fills, no text, letters, numbers, logos or watermarks.',
].join(' ')
const LINE_ART_SIZE = 800
const COVER_ONLY = 'Do not include any text, letters, numbers, logos or watermarks.'

const args = process.argv.slice(2)
const refIndex = args.indexOf('--ref')
const referencePath = refIndex < 0 ? null : args.splice(refIndex, 2)[1]
const [slug, name, subject] = args
const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/
if (!kebab.test(slug ?? '') || !kebab.test(name ?? '') || !subject) {
  fail('usage: npm run image -- <slug> <name> "<subject>" [--ref <png>]')
}
const apiKey = process.env.GEMINI_API_KEY
if (!apiKey) {
  fail('GEMINI_API_KEY가 없습니다. web/.env.local에 GEMINI_API_KEY=... 줄을 추가합니다')
}

const isCover = name.startsWith('cover')
const prompt = [referencePath ? LINE_ART_STYLE : STYLE, isCover && !referencePath ? COVER_ONLY : '', `Subject: ${subject}`]
  .filter(Boolean)
  .join('\n')
const referenceParts = referencePath
  ? [{ inlineData: { mimeType: 'image/png', data: readFileSync(referencePath).toString('base64') } }]
  : []
const response = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'x-goog-api-key': apiKey, 'content-type': 'application/json' },
  body: JSON.stringify({
    contents: [{ parts: [...referenceParts, { text: prompt }] }],
    generationConfig: {
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig: { aspectRatio: referencePath ? '1:1' : '16:9', imageSize: '2K' },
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

const directory = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'content', 'assets', slug)
mkdirSync(directory, { recursive: true })
const size = referencePath ? { width: LINE_ART_SIZE } : isCover ? { width: 1200, height: 630 } : { width: 1200 }
const { width, height } = await sharp(Buffer.from(image.inlineData.data, 'base64'))
  .resize(size)
  .png({ palette: true, quality: 90 })
  .toFile(path.join(directory, `${name}.png`))
console.log(`${name}.png ${width}x${height}`)

function fail(message) {
  console.error(message)
  process.exit(1)
}
