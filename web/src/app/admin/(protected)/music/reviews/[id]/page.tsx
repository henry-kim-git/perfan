import { notFound } from 'next/navigation'
import { PageTitle, ViewLink } from '@/components/admin/ui'
import { coverSource, fetchAdminReview } from '@/lib/music'
import { CoverThumbnail } from '../../cover-thumbnail'
import { ReviewEditForm } from './review-edit-form'

export default async function EditReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const review = await fetchAdminReview((await params).id)
  if (!review) {
    notFound()
  }
  const { target } = review

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageTitle title="평론 수정">
        <ViewLink href={`/music/reviews/${review.id}`} />
      </PageTitle>
      <div className="flex items-center gap-4">
        <CoverThumbnail url={coverSource(target.coverUrl)?.src} className="size-20" />
        <div className="min-w-0">
          <p className="font-bold break-words">{target.title}</p>
          <p className="text-caption text-muted">
            {review.type === 'album' ? '앨범' : '곡'} · {target.artistName}
          </p>
        </div>
      </div>
      <ReviewEditForm review={review} />
    </div>
  )
}
