import type { Review } from '@/lib/music'
import { ScoreBadge } from '../ui/score-badge'
import { AlbumCover } from './album-cover'
import { ArtistLink, ReleaseInfo, ReviewTags, ReviewTitle, type ReviewActions } from './album-meta'

const FRAME = 'relative flex h-24 items-center overflow-hidden rounded-2xl border border-border bg-surface md:h-36'
const AFTER_COVER = 'pl-[6.75rem] md:pl-[calc(9rem+1.25rem)]'
const COVER_AREA = 'absolute inset-y-0 left-0 aspect-square'

export function AlbumRow({ review, onArtistSelect, onTagSelect }: { review: Review } & ReviewActions) {
  return (
    <li className="group relative min-w-0">
      <article
        className={`${FRAME} ${AFTER_COVER} gap-3 pr-3 transition-shadow duration-500 group-hover:shadow-md motion-reduce:transition-none md:gap-5 md:pr-5`}
      >
        <div className={COVER_AREA}>
          <AlbumCover url={review.target.coverUrl} sizes="144px" className="h-full" />
        </div>
        <div className="z-[1] flex min-w-0 flex-1 flex-col gap-0.5 md:gap-1">
          <ArtistLink name={review.target.artistName} onSelect={onArtistSelect} />
          <ReviewTitle review={review} className="line-clamp-1 text-body" />
          <ReleaseInfo review={review} />
          <ReviewTags tags={review.tags} onSelect={onTagSelect} className="flex-nowrap overflow-hidden py-px" />
        </div>
        <span className="z-[1] ml-auto shrink-0">
          <ScoreBadge rating={review.rating} stars={review.stars} />
        </span>
      </article>
    </li>
  )
}

export function AlbumRowSkeleton() {
  return (
    <li aria-hidden className={`${FRAME} ${AFTER_COVER}`}>
      <div className={`${COVER_AREA} animate-shimmer bg-linear-to-r from-active-soft via-border to-active-soft bg-[length:200%_100%] motion-reduce:animate-none`} />
      <div className="flex flex-1 flex-col gap-2 pr-5">
        <div className="h-3 w-1/4 rounded bg-active-soft" />
        <div className="h-4 w-1/2 rounded bg-active-soft" />
      </div>
    </li>
  )
}
