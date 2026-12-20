import { Skeleton, SkeletonStatus } from '@/components/ui/skeleton'

const ROW_COUNT = 8

export default function Loading() {
  return (
    <SkeletonStatus className="flex flex-col gap-3">
      {Array.from({ length: ROW_COUNT }, (_, index) => (
        <Skeleton key={index} className="h-14 w-full rounded-lg" />
      ))}
    </SkeletonStatus>
  )
}
