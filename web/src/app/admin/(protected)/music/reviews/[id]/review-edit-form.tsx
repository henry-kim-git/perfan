'use client'

import { useRouter } from 'next/navigation'
import { useId, useState, type FormEvent } from 'react'
import { Button, FormSection, SaveBar } from '@/components/admin/ui'
import { hasUnsavedChanges } from '@/lib/admin-form'
import { applyMusicBrainz, formatCredits, sendAdmin, toReviewUpdateRequest } from '@/lib/admin-music'
import type { Review } from '@/lib/music'
import { submitByShortcut, useUnsavedChangesWarning } from '@/lib/use-admin-form'
import { MusicBrainzImport } from '../../musicbrainz-import'
import { CreditsInput, ReviewFieldInputs } from '../../review-fields'

export function ReviewEditForm({ review }: { review: Review }) {
  const router = useRouter()
  const [initial] = useState(() => ({
    rating: String(review.rating),
    body: review.body,
    tags: review.tags,
    genres: review.genres.join(', '),
    credits: formatCredits(review.credits),
  }))
  const [fields, setFields] = useState(initial)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const path = `/api/admin/music/reviews/${review.id}`
  const formId = useId()
  useUnsavedChangesWarning(hasUnsavedChanges(initial, fields))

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
    if (pending) return
    void submit('PUT', toReviewUpdateRequest(fields))
  }

  function remove() {
    if (window.confirm('이 평론을 삭제할까요?')) {
      void submit('DELETE')
    }
  }

  return (
    <div className="flex flex-col gap-6" onKeyDown={submitByShortcut(formId)}>
      <form id={formId} onSubmit={save}>
        <FormSection step={1} title="평론">
          <ReviewFieldInputs fields={fields} onChange={setFields} />
        </FormSection>
      </form>
      <FormSection step={2} title="참여자">
        <MusicBrainzImport
          type={review.type}
          artist={review.target.artistName}
          title={review.target.title}
          onImport={(details) => setFields((current) => applyMusicBrainz(current, details))}
        />
        <CreditsInput fields={fields} onChange={setFields} formId={formId} />
      </FormSection>
      <SaveBar formId={formId} pending={pending} error={error}>
        <Button variant="danger" disabled={pending} onClick={remove} className="mr-auto">
          삭제
        </Button>
      </SaveBar>
    </div>
  )
}
