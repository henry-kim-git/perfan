import type { Review } from '@/lib/music'
import { ScoreBadge } from '../ui/score-badge'
import { AlbumCover, CoverGlow } from './album-cover'
import { ArtistLink, ReleaseInfo, ReviewTags, ReviewTitle, type ReviewActions } from './album-meta'

const IMAGE_SIZES = '(max-width: 768px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 384px'
const CELL = 'px-1.5 md:px-3'

type AlbumCardProps = { review: Review; className?: string } & ReviewActions

export function AlbumCard({ review, className = '', onArtistSelect, onTagSelect }: AlbumCardProps) {
  const { target } = review
  return (
    <li className={`${CELL} ${className}`}>
      <div className="group @container relative isolate h-full transition duration-700 ease-soft hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
        <CoverGlow url={target.coverUrl} sizes={IMAGE_SIZES} />
        <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-shadow duration-700 group-hover:shadow-md">
          <AlbumCover url={target.coverUrl} sizes={IMAGE_SIZES} fade="bottom" />
          <span className="absolute top-2 right-2 z-10 rounded-md shadow-md">
            <ScoreBadge rating={review.rating} stars={review.stars} size="fluid" />
          </span>
          <div className="z-[1] -mt-4 flex flex-1 flex-col gap-1 px-3 pb-3 @min-[13rem]:-mt-5 @min-[13rem]:gap-2 @min-[13rem]:px-4 @min-[13rem]:pb-4">
            <ArtistLink name={target.artistName} onSelect={onArtistSelect} />
            <ReviewTitle review={review} className="line-clamp-2 text-caption @min-[13rem]:text-body" />
            <ReleaseInfo review={review} />
            <div className="mt-auto pt-1">
              <ReviewTags tags={review.tags} onSelect={onTagSelect} />
            </div>
          </div>
        </article>
      </div>
    </li>
  )
}

export function AlbumCardSkeleton({ className = '' }: { className?: string }) {
  return (
    <li aria-hidden className={`${CELL} ${className}`}>
      <div className="h-full overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="aspect-square animate-shimmer bg-linear-to-r from-active-soft via-border to-active-soft bg-[length:200%_100%] motion-reduce:animate-none" />
        <div className="flex flex-col gap-2 p-3">
          <div className="h-3 w-1/3 rounded bg-active-soft" />
          <div className="h-4 w-4/5 rounded bg-active-soft" />
          <div className="h-3 w-1/4 rounded bg-active-soft" />
        </div>
      </div>
    </li>
  )
}
