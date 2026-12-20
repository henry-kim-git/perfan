import { Skeleton, SkeletonStatus } from '../ui/skeleton'

const COLUMN_COUNT = 2
const ROW_COUNT = 3

export function RecentActivitySkeleton() {
  return (
    <SkeletonStatus className="flex flex-col gap-10">
      {Array.from({ length: COLUMN_COUNT }, (_, column) => (
        <div key={column} aria-hidden className="flex flex-col gap-4">
          <Skeleton className="h-7 w-28" />
          <div className="flex flex-col gap-3">
            {Array.from({ length: ROW_COUNT }, (_, row) => (
              <Skeleton key={row} className="h-24 w-full rounded-2xl" />
            ))}
          </div>
        </div>
      ))}
    </SkeletonStatus>
  )
}
