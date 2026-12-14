import { readFile } from 'node:fs/promises'
import { findAsset } from '@/lib/content/assets'

export async function GET(_: Request, { params }: { params: Promise<{ slug: string; file: string[] }> }) {
  const { slug, file } = await params
  const asset = findAsset(slug, file)
  if (!asset) {
    return new Response(null, { status: 404 })
  }
  return new Response(new Uint8Array(await readFile(asset.path)), {
    headers: {
      'Content-Type': asset.contentType,
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
