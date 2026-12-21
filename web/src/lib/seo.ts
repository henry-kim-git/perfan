import type { Metadata, MetadataRoute } from 'next'
import { CHANNELS, type Channel } from './channels'

export const SITE_NAME = 'perfan'

export const SITE_DESCRIPTION = CHANNELS.map((channel) => `${channel.label} ${channel.tagline}`).join(' · ')

export const OPEN_GRAPH_BASE = { type: 'website', siteName: SITE_NAME, locale: 'ko_KR' } as const

export const TWITTER_LARGE_IMAGE = { card: 'summary_large_image' } as const

const BLOCKED_PATHS = ['/admin', '/internal']

export function channelMetadata(channel: Channel): Metadata {
  const description = [channel.tagline, ...channel.lines].join(' ')
  return {
    title: channel.label,
    description,
    openGraph: {
      ...OPEN_GRAPH_BASE,
      title: `${channel.label} | ${SITE_NAME}`,
      description,
      images: [channel.banner],
    },
    twitter: TWITTER_LARGE_IMAGE,
  }
}

export function buildRobots(origin: string): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: BLOCKED_PATHS },
    sitemap: `${origin}/sitemap.xml`,
  }
}
