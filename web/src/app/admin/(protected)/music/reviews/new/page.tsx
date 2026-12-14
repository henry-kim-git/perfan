import Link from 'next/link'
import { todayInSeoul } from '@/lib/admin-music'
import { ReviewCreateForm } from './review-create-form'

export default function NewReviewPage() {
  return (
    <main>
      <h1>새 평론</h1>
      <p>
        <Link href="/admin/music">음악 관리</Link>
      </p>
      <ReviewCreateForm today={todayInSeoul()} />
    </main>
  )
}
