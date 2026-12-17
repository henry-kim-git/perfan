'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { applyMusicBrainz, formatCredits, sendAdmin, toReviewUpdateRequest } from '@/lib/admin-music'
import type { Review } from '@/lib/music'
import { MusicBrainzImport } from '../../musicbrainz-import'
import { ReviewFieldInputs } from '../../review-fields'

export function ReviewEditForm({ review }: { review: Review }) {
  const router = useRouter()
  const [fields, setFields] = useState({
    rating: String(review.rating),
    body: review.body,
    tags: review.tags.join(', '),
    genres: review.genres.join(', '),
    credits: formatCredits(review.credits),
    listenedOn: review.listenedOn,
  })
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const path = `/api/admin/music/reviews/${review.id}`

  async function submit(method: 'PUT' | 'DELETE', body?: object) {
    setPending(true)
    setError(null)
    const failure = await sendAdmin(method, path, body)
    if (failure) {
      setError(failure)
      setPending(false)
    } else {
      router.push('/admin/music')
    }
  }

  function save(event: FormEvent) {
    event.preventDefault()
    void submit('PUT', toReviewUpdateRequest(fields))
  }

  function remove() {
    if (window.confirm('이 평론을 삭제할까요?')) {
      void submit('DELETE')
    }
  }

  return (
    <>
      <MusicBrainzImport
        type={review.type}
        artist={review.target.artistName}
        title={review.target.title}
        onImport={(details) => setFields((current) => applyMusicBrainz(current, details))}
      />
      <form onSubmit={save}>
        <ReviewFieldInputs fields={fields} onChange={setFields} />
        <button type="submit" disabled={pending}>
          저장
        </button>{' '}
        <button type="button" disabled={pending} onClick={remove}>
          삭제
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
    </>
  )
}
