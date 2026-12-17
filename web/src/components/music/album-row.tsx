import type { Review } from '@/lib/music'
import { ScoreBadge } from '../ui/score-badge'
import { AlbumCover } from './album-cover'
import { ArtistLink, ReleaseInfo, ReviewTags, ReviewTitle, type ReviewActions } from './album-meta'

export function AlbumRow({ review, onArtistSelect, onTagSelect }: { review: Review } & ReviewActions) {
  return (
    <li className="group relative">
      <article className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-3 transition-shadow duration-500 group-hover:shadow-xl motion-reduce:transition-none md:gap-5">
        <AlbumCover url={review.target.coverUrl} sizes="128px" className="w-20 shrink-0 rounded-lg md:w-32" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <ArtistLink name={review.target.artistName} onSelect={onArtistSelect} />
          <ReviewTitle review={review} />
          <ReleaseInfo review={review} />
          <ReviewTags tags={review.tags} onSelect={onTagSelect} />
        </div>
        <ScoreBadge rating={review.rating} stars={review.stars} />
      </article>
    </li>
  )
}

export function AlbumRowSkeleton() {
  return (
    <li aria-hidden className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-3 md:gap-5">
      <div className="aspect-square w-20 shrink-0 animate-shimmer rounded-lg bg-linear-to-r from-active-soft via-border to-active-soft bg-[length:200%_100%] motion-reduce:animate-none md:w-32" />
      <div className="flex flex-1 flex-col gap-2">
        <div className="h-3 w-1/4 rounded bg-active-soft" />
        <div className="h-4 w-1/2 rounded bg-active-soft" />
      </div>
      <div className="size-11 rounded-md bg-active-soft" />
    </li>
  )
}
