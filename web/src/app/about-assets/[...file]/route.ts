import { ABOUT_SLUG } from '@/lib/content/about'
import { assetResponse } from '@/lib/content/asset-response'
import { findAsset } from '@/lib/content/assets'

export async function GET(_: Request, { params }: { params: Promise<{ file: string[] }> }) {
  const { file } = await params
  const asset = findAsset(ABOUT_SLUG, file)
  return asset ? assetResponse(asset) : new Response(null, { status: 404 })
}
