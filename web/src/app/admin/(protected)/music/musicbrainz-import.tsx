'use client'

import { useState, type FormEvent } from 'react'
import { CONNECTION_ERROR, errorMessage, type MusicBrainzCandidate, type MusicBrainzDetails } from '@/lib/admin-music'
import type { ReviewType } from '@/lib/music'

const API_PATH = '/api/admin/musicbrainz'

export function MusicBrainzImport({
  type,
  artist,
  title,
  onImport,
}: {
  type: ReviewType
  artist: string
  title: string
  onImport: (details: MusicBrainzDetails) => void
}) {
  const [typed, setTyped] = useState<{ artist?: string; title?: string }>({})
  const [candidates, setCandidates] = useState<MusicBrainzCandidate[] | null>(null)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const query = { artist: typed.artist ?? artist, title: typed.title ?? title }

  async function request<T>(path: string, onSuccess: (body: T) => void) {
    setPending(true)
    setMessage(null)
    try {
      const response = await fetch(path)
      if (response.ok) {
        onSuccess(await response.json())
      } else {
        setMessage(await errorMessage(response))
      }
    } catch {
      setMessage(CONNECTION_ERROR)
    } finally {
      setPending(false)
    }
  }

  function search(event: FormEvent) {
    event.preventDefault()
    setCandidates(null)
    void request<MusicBrainzCandidate[]>(
      `${API_PATH}/search?${new URLSearchParams({ type, ...query })}`,
      setCandidates,
    )
  }

  function select(mbid: string) {
    void request<MusicBrainzDetails>(`${API_PATH}/${type}/${mbid}`, (details) => {
      setCandidates(null)
      onImport(details)
      setMessage(`장르 ${details.genres.length}개, 참여자 ${details.credits.length}명을 불러왔습니다.`)
    })
  }

  return (
    <search>
      <form onSubmit={search}>
        MusicBrainz에서 불러오기{' '}
        <label>
          아티스트{' '}
          <input required value={query.artist} onChange={(event) => setTyped({ ...typed, artist: event.target.value })} />
        </label>{' '}
        <label>
          {type === 'album' ? '앨범 제목' : '곡 제목'}{' '}
          <input required value={query.title} onChange={(event) => setTyped({ ...typed, title: event.target.value })} />
        </label>{' '}
        <button type="submit" disabled={pending}>
          검색
        </button>
      </form>
      {message && <p role="status">{message}</p>}
      {candidates?.length === 0 && <p>검색 결과가 없습니다.</p>}
      {candidates && candidates.length > 0 && (
        <ul>
          {candidates.map((candidate) => (
            <li key={candidate.mbid}>
              <button type="button" disabled={pending} onClick={() => select(candidate.mbid)}>
                {[candidate.title, candidate.artist, candidate.date, candidate.country, candidate.detail]
                  .filter(Boolean)
                  .join(' · ')}
              </button>
            </li>
          ))}
        </ul>
      )}
    </search>
  )
}
