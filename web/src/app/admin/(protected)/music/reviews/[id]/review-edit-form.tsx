'use client'

import { useRouter } from 'next/navigation'
import { useId, useState, useTransition, type FormEvent } from 'react'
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
    version: review.version,
  }))
  const [fields, setFields] = useState(initial)
  const [pending, setPending] = useState(false)
  const [failure, setFailure] = useState<{ message: string; conflict: boolean } | null>(null)
  const [refreshing, startRefresh] = useTransition()
  const path = `/api/admin/music/reviews/${review.id}`
  const formId = useId()
  useUnsavedChangesWarning(hasUnsavedChanges(initial, fields))

  async function submit(method: 'PUT' | 'DELETE', body?: object) {
    setPending(true)
    setFailure(null)
    let conflict = false
    const message = await sendAdmin(method, path, body, undefined, () => {
      conflict = true
    })
    if (message) {
      setFailure({ message, conflict })
      setPending(false)
    } else {
      router.push('/admin/music')
    }
  }

  function save(event: FormEvent) {
    event.preventDefault()
    if (pending) return
    void submit('PUT', toReviewUpdateRequest({ ...fields, version: review.version }))
  }

  function refresh() {
    startRefresh(() => {
      router.refresh()
      setFailure(null)
    })
  }

  function remove() {
    if (window.confirm('이 평론을 삭제할까요?')) {
      void submit('DELETE')
    }
  }

  const error = failure?.conflict ? (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span>
        {failure.message}. 저장하기 전에&nbsp;
        <a href={`/music/reviews/${review.id}`} target="_blank" rel="noreferrer" className="font-bold underline">
          보기
        </a>
        에서 최신 내용을 확인하세요.
      </span>
      <Button size="sm" disabled={refreshing} onClick={refresh}>
        새로고침
      </Button>
    </div>
  ) : (
    failure?.message
  )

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
