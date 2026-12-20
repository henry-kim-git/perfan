import { Skeleton, SkeletonStatus, TabsSkeleton } from '../ui/skeleton'

const CARD_COUNT = 4

export function BlogListSkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-10">
      <TabsSkeleton />
      <ul aria-hidden className="grid gap-6 md:grid-cols-2">
        {Array.from({ length: CARD_COUNT }, (_, index) => (
          <li key={index} className="overflow-hidden rounded-2xl border border-border bg-surface">
            <Skeleton className="aspect-[4/3] w-full rounded-none sm:aspect-[12/5]" />
            <div className="flex flex-col gap-3 p-4 sm:p-6">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full max-sm:hidden" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          </li>
        ))}
      </ul>
    </SkeletonStatus>
  )
}

export function PostSkeleton() {
  return (
    <SkeletonStatus className="pb-24">
      <div className="prose-column flex flex-col gap-5 pt-20 pb-12 md:pt-24 md:pb-10">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-12 w-4/5" />
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="prose-column flex flex-col gap-4">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className={`h-5 ${index % 4 === 3 ? 'w-2/3' : 'w-full'}`} />
        ))}
      </div>
    </SkeletonStatus>
  )
}
