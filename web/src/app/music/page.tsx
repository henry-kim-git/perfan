import { Suspense } from 'react'
import { MusicExplorer } from '@/components/music/music-explorer'
import { MusicListSkeleton } from '@/components/music/music-skeleton'
import { PageBanner } from '@/components/ui/page-banner'
import { channelByHref } from '@/lib/channels'
import { channelMetadata } from '@/lib/seo'
import {
  fetchReleaseYears,
  fetchReviews,
  musicHref,
  parseMusicFilter,
  type MusicSearchParams,
} from '@/lib/music'

const CHANNEL = channelByHref('/music')

export const metadata = channelMetadata(CHANNEL)

const TOP_PICK_COUNT = 8

async function MusicContent({ searchParams }: { searchParams: Promise<MusicSearchParams> }) {
  const filter = parseMusicFilter(await searchParams)
  const [initialPage, years, topPicks] = await Promise.all([
    fetchReviews(filter),
    fetchReleaseYears(),
    fetchReviews(parseMusicFilter({ sort: 'rating-desc' }), 0, TOP_PICK_COUNT),
  ])
  return (
    <MusicExplorer
      initialHref={musicHref(filter)}
      initialPage={initialPage}
      years={years}
      topPicks={topPicks.items}
    />
  )
}

export default function MusicPage({ searchParams }: { searchParams: Promise<MusicSearchParams> }) {
  return (
    <main className="mx-auto flex w-full max-w-wide flex-col gap-6 px-gutter py-10 md:gap-6">
      <PageBanner image={CHANNEL.banner} title={CHANNEL.label} description={CHANNEL.tagline} />
      <Suspense fallback={<MusicListSkeleton />}>
        <MusicContent searchParams={searchParams} />
      </Suspense>
    </main>
  )
}
