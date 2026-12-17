'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import {
  applyMusicBrainz,
  detachItunes,
  emptyTarget,
  fromItunesResult,
  isItunesLinked,
  renamesLinkedArtist,
  renamesLinkedItem,
  sendAdmin,
  toReviewCreateRequest,
  type TargetForm,
} from '@/lib/admin-music'
import { ReviewFieldInputs } from '../../review-fields'
import { ItunesSearch } from '../../itunes-search'
import { MusicBrainzImport } from '../../musicbrainz-import'

export function ReviewCreateForm({ today }: { today: string }) {
  const router = useRouter()
  const [target, setTarget] = useState(emptyTarget('album'))
  const [picked, setPicked] = useState(target)
  const [fields, setFields] = useState({
    rating: '',
    body: '',
    tags: [] as string[],
    genres: '',
    credits: '',
    listenedOn: today,
  })
  const [suggestedGenre, setSuggestedGenre] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isTrack = target.type === 'track'

  async function save(event: FormEvent) {
    event.preventDefault()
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

  function input(label: string, name: keyof TargetForm, props: { type?: string; required?: boolean; min?: number } = {}) {
    return (
      <p>
        <label>
          {label}{' '}
          <input
            {...props}
            value={target[name]}
            onChange={(event) => setTarget({ ...target, [name]: event.target.value })}
          />
        </label>
      </p>
    )
  }

  return (
    <>
      <fieldset>
        <legend>종류</legend>
        {(['album', 'track'] as const).map((type) => (
          <label key={type}>
            <input type="radio" checked={target.type === type} onChange={() => setTarget(emptyTarget(type))} />
            {type === 'album' ? '앨범' : '곡'}{' '}
          </label>
        ))}
      </fieldset>
      <ItunesSearch
        key={target.type}
        type={target.type}
        onSelect={(result) => {
          const selected = fromItunesResult(target.type, result)
          setPicked(selected)
          setTarget(selected)
          const genre = result.genre ?? ''
          setSuggestedGenre(genre)
          setFields((current) =>
            current.genres === '' || current.genres === suggestedGenre ? { ...current, genres: genre } : current,
          )
        }}
      />
      <MusicBrainzImport
        key={`${target.type}:${picked.albumItunesId}:${picked.trackItunesId}`}
        type={target.type}
        artist={target.artistName}
        title={isTrack ? target.trackTitle : target.albumTitle}
        onImport={(details) => setFields((current) => applyMusicBrainz(current, details))}
      />
      <form onSubmit={save}>
        {isItunesLinked(target) && (
          <p>
            iTunes에 연결됨{' '}
            <button type="button" onClick={() => setTarget(detachItunes(target))}>
              iTunes 연결 해제
            </button>
          </p>
        )}
        {input('아티스트', 'artistName', { required: true })}
        {isTrack && input('곡 제목', 'trackTitle', { required: true })}
        {isTrack && input('트랙 번호', 'trackNo', { type: 'number', min: 1 })}
        {input('앨범 제목', 'albumTitle', { required: !isTrack || Boolean(target.releaseDate || target.coverUrl) })}
        {input('발매일', 'releaseDate', { type: 'date' })}
        {input('커버 이미지 URL', 'coverUrl', { type: 'url' })}
        {isItunesLinked(target) && <p>발매일·커버·트랙 번호를 비우면 저장해 둔 값이 유지됩니다.</p>}
        {isTrack && target.trackItunesId && <p>이미 저장한 곡의 앨범은 비워도 그대로 남습니다.</p>}
        {renamesLinkedItem(picked, target) && (
          <p>
            <label>
              <input
                key={[renamesLinkedArtist(picked, target), target.artistName, target.albumTitle, target.trackTitle].join('\n')}
                type="checkbox"
                required
              />{' '}
              같은 작품의 표기 수정입니다.{' '}
              {renamesLinkedArtist(picked, target)
                ? '아티스트 이름은 이 아티스트의 모든 평론에 반영됩니다.'
                : '이 항목의 기존 평론에도 반영됩니다.'}{' '}
              다른 작품이면 iTunes 연결을 해제하세요.
            </label>
          </p>
        )}
        <ReviewFieldInputs fields={fields} onChange={setFields} />
        <button type="submit" disabled={pending}>
          저장
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
    </>
  )
}
