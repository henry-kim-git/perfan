import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchReview } from '@/lib/music'
import { ReviewEditForm } from './review-edit-form'

export default async function EditReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const review = await fetchReview((await params).id)
  if (!review) {
    notFound()
  }
  const { target } = review

  return (
    <main>
      <h1>평론 수정</h1>
      <p>
        <Link href="/admin/music">음악 관리</Link>
      </p>
      <p>
        {review.type === 'album' ? '앨범' : '곡'} · {target.title} · {target.artistName}
      </p>
      <ReviewEditForm review={review} />
    </main>
  )
}
