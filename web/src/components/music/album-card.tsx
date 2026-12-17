import type { Review } from '@/lib/music'
import { ScoreBadge } from '../ui/score-badge'
import { AlbumCover, CoverGlow } from './album-cover'
import { ArtistLink, ReleaseInfo, ReviewTags, ReviewTitle, type ReviewActions } from './album-meta'

const IMAGE_SIZES = '(max-width: 768px) 50vw, (max-width: 1024px) 33vw, (max-width: 1280px) 25vw, 384px'

export function AlbumCard({ review, onArtistSelect, onTagSelect }: { review: Review } & ReviewActions) {
  const { target } = review
  return (
    <li className="group relative isolate transition duration-700 ease-soft hover:-translate-y-1.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <CoverGlow url={target.coverUrl} sizes={IMAGE_SIZES} />
      <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-shadow duration-700 group-hover:shadow-2xl">
        <AlbumCover url={target.coverUrl} sizes={IMAGE_SIZES} />
        <div className="flex flex-1 flex-col gap-2 p-3 md:p-4">
          <ArtistLink name={target.artistName} onSelect={onArtistSelect} />
          <ReviewTitle review={review} />
          <ReleaseInfo review={review} />
          <div className="mt-auto flex flex-col items-start gap-2 pt-1">
            <ScoreBadge rating={review.rating} stars={review.stars} />
            <ReviewTags tags={review.tags} onSelect={onTagSelect} />
          </div>
        </div>
      </article>
    </li>
  )
}

export function AlbumCardSkeleton() {
  return (
    <li aria-hidden className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="aspect-square animate-shimmer bg-linear-to-r from-active-soft via-border to-active-soft bg-[length:200%_100%] motion-reduce:animate-none" />
      <div className="flex flex-col gap-2 p-3 md:p-4">
        <div className="h-3 w-1/3 rounded bg-active-soft" />
        <div className="h-4 w-4/5 rounded bg-active-soft" />
        <div className="size-11 rounded-md bg-active-soft" />
      </div>
    </li>
  )
}
