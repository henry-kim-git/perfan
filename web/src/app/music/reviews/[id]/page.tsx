import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AlbumShelf } from '@/components/music/album-shelf'
import { ReviewDetail } from '@/components/music/review-detail'
import { fetchRelatedReviews, fetchReview } from '@/lib/music'

type Params = Promise<{ id: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const review = await fetchReview((await params).id)
  if (!review) {
    notFound()
  }
  const { title, artistName, coverUrl } = review.target
  const heading = `${title} - ${artistName}`
  const description = review.body || undefined
  return {
    title: `${heading} | perfan`,
    description,
    openGraph: { title: heading, description, images: coverUrl ? [coverUrl] : [] },
  }
}

export default async function ReviewPage({ params }: { params: Params }) {
  const { id } = await params
  const [review, related] = await Promise.all([fetchReview(id), fetchRelatedReviews(id)])
  if (!review) {
    notFound()
  }

  return (
    <main className="pb-24">
      <ReviewDetail review={review} />
      <div className="mx-auto w-full max-w-content px-gutter">
        <AlbumShelf title="다른 평론" reviews={related} />
      </div>
    </main>
  )
}
