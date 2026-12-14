'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import {
  detachSpotify,
  emptyTarget,
  fromSpotifyResult,
  isSpotifyLinked,
  sendAdmin,
  toReviewCreateRequest,
  type TargetForm,
} from '@/lib/admin-music'
import { ReviewFieldInputs } from '../../review-fields'
import { SpotifySearch } from '../../spotify-search'

export function ReviewCreateForm({ today }: { today: string }) {
  const router = useRouter()
  const [target, setTarget] = useState(emptyTarget('album'))
  const [fields, setFields] = useState({ rating: '', body: '', tags: '', listenedOn: today })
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
      <SpotifySearch
        key={target.type}
        type={target.type}
        onSelect={(result) => setTarget(fromSpotifyResult(target.type, result))}
      />
      <form onSubmit={save}>
        {isSpotifyLinked(target) && (
          <p>
            Spotify에 연결됨{' '}
            <button type="button" onClick={() => setTarget(detachSpotify(target))}>
              Spotify 연결 해제
            </button>
          </p>
        )}
        {input('아티스트', 'artistName', { required: true })}
        {isTrack && input('곡 제목', 'trackTitle', { required: true })}
        {isTrack && input('트랙 번호', 'trackNo', { type: 'number', min: 1 })}
        {input('앨범 제목', 'albumTitle', { required: !isTrack })}
        {input('발매일', 'releaseDate', { type: 'date' })}
        {input('커버 이미지 URL', 'coverUrl', { type: 'url' })}
        <ReviewFieldInputs fields={fields} onChange={setFields} />
        <button type="submit" disabled={pending}>
          저장
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
    </>
  )
}
