'use client'

import { useRouter } from 'next/navigation'
import { useId, useState, type FormEvent } from 'react'
import { Button, Field, FormSection, inputClass, Notice, SaveBar } from '@/components/admin/ui'
import { hasUnsavedChanges } from '@/lib/admin-form'
import {
  applyMusicBrainz,
  clearWorkMetadata,
  detachItunes,
  emptyTarget,
  fromItunesResult,
  isItunesLinked,
  renamesLinkedArtist,
  renamesLinkedItem,
  sendAdmin,
  toReviewCreateRequest,
  workKey,
  type ReviewFields,
  type TargetForm,
} from '@/lib/admin-music'
import { coverSource } from '@/lib/music'
import { submitByShortcut, useUnsavedChangesWarning } from '@/lib/use-admin-form'
import { CoverThumbnail } from '../../cover-thumbnail'
import { CreditsInput, ReviewFieldInputs } from '../../review-fields'
import { ItunesSearch } from '../../itunes-search'
import { MusicBrainzImport } from '../../musicbrainz-import'

const EMPTY_FIELDS: ReviewFields = { rating: '', body: '', tags: [], genres: '', credits: '', version: 0 }

export function ReviewCreateForm() {
  const router = useRouter()
  const [target, setTarget] = useState(emptyTarget('album'))
  const [picked, setPicked] = useState(target)
  const [fields, setFields] = useState(EMPTY_FIELDS)
  const [suggestedGenre, setSuggestedGenre] = useState('')
  const [imported, setImported] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isTrack = target.type === 'track'
  const formId = useId()
  useUnsavedChangesWarning(
    hasUnsavedChanges(emptyTarget(target.type), target) || hasUnsavedChanges(EMPTY_FIELDS, fields),
  )

  async function save(event: FormEvent) {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError(null)
    const failure = await sendAdmin('POST', '/api/admin/music/reviews', toReviewCreateRequest(target, fields))
    if (failure) {
      setError(failure)
      setPending(false)
    } else {
      router.push('/admin/music')
    }
  }

  function switchType(type: TargetForm['type']) {
    const empty = emptyTarget(type)
    setTarget(empty)
    setPicked(empty)
    setSuggestedGenre('')
    setImported(false)
    setFields(clearWorkMetadata)
  }

  function pickWork(selected: TargetForm, genre: string) {
    const replacesWork = workKey(picked) !== workKey(selected) && (imported || isItunesLinked(picked))
    setPicked(selected)
    setTarget(selected)
    setSuggestedGenre(genre)
    if (replacesWork) setImported(false)
    setFields((current) => {
      const kept = replacesWork ? clearWorkMetadata(current) : current
      return kept.genres === '' || kept.genres === suggestedGenre ? { ...kept, genres: genre } : kept
    })
  }

  function input(
    label: string,
    name: keyof TargetForm,
    { className, ...props }: { type?: string; required?: boolean; min?: number; className?: string } = {},
  ) {
    return (
      <Field label={label} className={className}>
        <input
          {...props}
          value={target[name]}
          onChange={(event) => setTarget({ ...target, [name]: event.target.value })}
          className={inputClass}
        />
      </Field>
    )
  }

  return (
    <div className="flex flex-col gap-6" onKeyDown={submitByShortcut(formId)}>
      <FormSection step={1} title="작품 찾기">
        <fieldset className="flex gap-2">
          <legend className="sr-only">종류</legend>
          {(['album', 'track'] as const).map((type) => (
            <label
              key={type}
              className="cursor-pointer rounded-full border border-border bg-white px-5 py-1.5 font-medium has-checked:border-active has-checked:bg-active has-checked:text-inverse has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-active"
            >
              <input
                type="radio"
                name="type"
                checked={target.type === type}
                onChange={() => switchType(type)}
                className="sr-only"
              />
              {type === 'album' ? '앨범' : '곡'}
            </label>
          ))}
        </fieldset>
        <ItunesSearch
          key={target.type}
          type={target.type}
          onSelect={(result) => pickWork(fromItunesResult(target.type, result), result.genre ?? '')}
        />
      </FormSection>
      <form id={formId} onSubmit={save} className="flex flex-col gap-6">
        <FormSection step={2} title="작품 정보">
          {isItunesLinked(target) && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-caption font-medium text-active">iTunes에 연결됨</span>
              <Button size="sm" onClick={() => setTarget(detachItunes(target))}>
                iTunes 연결 해제
              </Button>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {input('아티스트', 'artistName', { required: true })}
            {isTrack && input('곡 제목', 'trackTitle', { required: true })}
            {input('앨범 제목', 'albumTitle', {
              required: !isTrack || Boolean(target.releaseDate || target.coverUrl),
            })}
            {isTrack && input('트랙 번호', 'trackNo', { type: 'number', min: 1 })}
            {input('발매일', 'releaseDate', { type: 'date' })}
          </div>
          <div className="flex items-end gap-3">
            <CoverThumbnail url={coverSource(target.coverUrl)?.src} className="size-20" />
            {input('커버 이미지 URL', 'coverUrl', { type: 'url', className: 'flex-1' })}
          </div>
          {isItunesLinked(target) && (
            <p className="text-caption text-muted">발매일·커버·트랙 번호를 비우면 저장해 둔 값이 유지됩니다.</p>
          )}
          {isTrack && target.trackItunesId && (
            <p className="text-caption text-muted">이미 저장한 곡의 앨범은 비워도 그대로 남습니다.</p>
          )}
          {renamesLinkedItem(picked, target) && (
            <Notice>
              <label className="flex items-start gap-2">
                <input
                  key={[renamesLinkedArtist(picked, target), target.artistName, target.albumTitle, target.trackTitle].join('\n')}
                  type="checkbox"
                  required
                  className="mt-0.5 size-4 shrink-0 accent-active"
                />
                <span>
                  같은 작품의 표기 수정입니다.{' '}
                  {renamesLinkedArtist(picked, target)
                    ? '아티스트 이름은 이 아티스트의 모든 평론에 반영됩니다.'
                    : '이 항목의 기존 평론에도 반영됩니다.'}{' '}
                  다른 작품이면 iTunes 연결을 해제하세요.
                </span>
              </label>
            </Notice>
          )}
        </FormSection>
        <FormSection step={3} title="평론">
          <ReviewFieldInputs fields={fields} onChange={setFields} />
        </FormSection>
      </form>
      <FormSection step={4} title="참여자">
        <MusicBrainzImport
          key={workKey(picked)}
          type={target.type}
          artist={target.artistName}
          title={isTrack ? target.trackTitle : target.albumTitle}
          onImport={(details) => {
            setImported(true)
            setFields((current) => applyMusicBrainz(current, details))
          }}
        />
        <CreditsInput fields={fields} onChange={setFields} formId={formId} />
      </FormSection>
      <SaveBar formId={formId} pending={pending} error={error} />
    </div>
  )
}
