import { Skeleton } from '@/components/ui/skeleton'

export default function AdminLoginLoading() {
  return (
    <main className="px-gutter py-section">
      <Skeleton className="mx-auto h-48 max-w-sm rounded-2xl" />
    </main>
  )
}
