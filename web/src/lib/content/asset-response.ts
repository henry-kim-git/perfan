import { readFile } from 'node:fs/promises'

const ASSET_CACHE_SECONDS = 60

export async function assetResponse(asset: { path: string; contentType: string }) {
  return new Response(new Uint8Array(await readFile(asset.path)), {
    headers: {
      'Content-Type': asset.contentType,
      'Cache-Control': `public, max-age=${ASSET_CACHE_SECONDS}`,
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
