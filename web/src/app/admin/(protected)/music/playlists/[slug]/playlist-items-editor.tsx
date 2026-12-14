'use client'

import { useRef, useState, type FormEvent } from 'react'
import {
  detachItunes,
  emptyTarget,
  fromItunesResult,
  isItunesLinked,
  moveItem,
  sendAdmin,
  toItemDrafts,
  toPlaylistItemsRequest,
  type ItemDraft,
  type TargetForm,
} from '@/lib/admin-music'
import type { PlaylistDetail, PlaylistItem } from '@/lib/music'
import { ItunesSearch } from '../../itunes-search'

export function PlaylistItemsEditor({ slug, items }: { slug: string; items: PlaylistItem[] }) {
  const [drafts, setDrafts] = useState(() => toItemDrafts(items))
  const [manual, setManual] = useState(emptyTarget('track'))
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const addedCount = useRef(0)

  function change(next: ItemDraft[]) {
    setStatus('저장하지 않은 변경이 있습니다.')
    setDrafts(next)
  }

  function add(target: TargetForm) {
    addedCount.current += 1
    change([...drafts, { key: `added-${addedCount.current}`, comment: '', target }])
  }

  function addManual(event: FormEvent) {
    event.preventDefault()
    add(manual)
    setManual(emptyTarget('track'))
  }

  function comment(key: string, value: string) {
    change(drafts.map((draft) => (draft.key === key ? { ...draft, comment: value } : draft)))
  }

  async function save() {
    setPending(true)
    setError(null)
    const failure = await sendAdmin(
      'PUT',
      `/api/admin/music/playlists/${slug}/items`,
      toPlaylistItemsRequest(drafts),
      async (response) => {
        const playlist: PlaylistDetail = await response.json()
        setDrafts(toItemDrafts(playlist.items))
        setStatus('저장했습니다.')
      },
    )
    setError(failure)
    setPending(false)
  }

  function input(label: string, name: 'artistName' | 'trackTitle' | 'albumTitle', required: boolean) {
    return (
      <label>
        {label}{' '}
        <input
          required={required}
          value={manual[name]}
          onChange={(event) => setManual({ ...manual, [name]: event.target.value })}
        />
      </label>
    )
  }

  return (
    <>
      <fieldset disabled={pending}>
        {drafts.length === 0 ? (
          <p>곡이 없습니다.</p>
        ) : (
          <ol>
            {drafts.map((draft, index) => {
              const title = 'trackId' in draft ? draft.title : draft.target.trackTitle
              const artistName = 'trackId' in draft ? draft.artistName : draft.target.artistName
              return (
                <li key={draft.key}>
                  {title} · {artistName}{' '}
                  <input
                    aria-label={`${title} 코멘트`}
                    placeholder="코멘트"
                    maxLength={500}
                    value={draft.comment}
                    onChange={(event) => comment(draft.key, event.target.value)}
                  />{' '}
                  <button
                    type="button"
                    aria-label={`${title} 위로`}
                    disabled={index === 0}
                    onClick={() => change(moveItem(drafts, index, -1))}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label={`${title} 아래로`}
                    disabled={index === drafts.length - 1}
                    onClick={() => change(moveItem(drafts, index, 1))}
                  >
                    ↓
                  </button>{' '}
                  <button type="button" onClick={() => change(drafts.filter((other) => other.key !== draft.key))}>
                    빼기
                  </button>
                </li>
              )
            })}
          </ol>
        )}
        <h3>곡 추가</h3>
        <ItunesSearch type="track" onSelect={(result) => setManual(fromItunesResult('track', result))} />
        <form onSubmit={addManual}>
          {input('아티스트', 'artistName', true)} {input('곡 제목', 'trackTitle', true)}{' '}
          {input('앨범 제목', 'albumTitle', false)} <button type="submit">추가</button>
          {isItunesLinked(manual) && (
            <p>
              iTunes에 연결됨{' '}
              <button type="button" onClick={() => setManual(detachItunes(manual))}>
                iTunes 연결 해제
              </button>
            </p>
          )}
        </form>
        <p>
          <button type="button" onClick={save}>
            곡 목록 저장
          </button>
        </p>
      </fieldset>
      {status && <p role="status">{status}</p>}
      {error && <p role="alert">{error}</p>}
    </>
  )
}
