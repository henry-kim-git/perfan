import type { MetadataRoute } from 'next'
import { buildRobots } from '@/lib/seo'
import { siteOrigin } from '@/lib/site-origin'

export default function robots(): MetadataRoute.Robots {
  return buildRobots(siteOrigin)
}
