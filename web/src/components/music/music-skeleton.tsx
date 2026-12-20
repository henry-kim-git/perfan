import { CARD_GRID_CLASS, cardSpanClass } from '@/lib/music-grid'
import { Skeleton, SkeletonStatus, TabsSkeleton } from '../ui/skeleton'
import { AlbumCardSkeleton } from './album-card'

const SHELF_TILE_COUNT = 6
const CARD_COUNT = 8

export function MusicListSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-10">
      <div aria-hidden className="flex flex-col gap-4">
        <Skeleton className="h-7 w-28" />
        <div className="flex gap-4 overflow-hidden py-2">
          {Array.from({ length: SHELF_TILE_COUNT }, (_, index) => (
            <Skeleton key={index} className="aspect-square w-36 shrink-0 rounded-xl sm:w-44" />
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-6">
        <TabsSkeleton />
        <Skeleton className="h-11 w-full md:w-72" />
        <ul aria-hidden className={CARD_GRID_CLASS}>
          {Array.from({ length: CARD_COUNT }, (_, index) => (
            <AlbumCardSkeleton key={index} className={cardSpanClass(index)} />
          ))}
        </ul>
      </div>
    </SkeletonStatus>
  )
}

export function ReviewSkeleton() {
  return (
    <SkeletonStatus className="mx-auto w-full max-w-content px-gutter pt-20 pb-24 md:pt-24">
      <div className="flex flex-col gap-8 md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
        <Skeleton className="mx-auto aspect-square w-full max-w-sm rounded-xl md:max-w-none" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="mt-4 h-24 w-full" />
        </div>
      </div>
    </SkeletonStatus>
  )
}
