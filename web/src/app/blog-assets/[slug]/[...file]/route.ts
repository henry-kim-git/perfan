import { assetResponse } from '@/lib/content/asset-response'
import { findAsset } from '@/lib/content/assets'
import { fetchVisibleSlugs, isDraftPreview } from '@/lib/content/visibility'

export async function GET(_: Request, { params }: { params: Promise<{ slug: string; file: string[] }> }) {
  const { slug, file } = await params
  const asset = findAsset(slug, file)
  if (!asset || !(isDraftPreview() || (await fetchVisibleSlugs()).has(slug))) {
    return new Response(null, { status: 404 })
  }
  return assetResponse(asset)
}
