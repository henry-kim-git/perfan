'use client'

import { useState, type FormEvent } from 'react'
import { CONNECTION_ERROR, errorMessage, type SpotifySearchResult } from '@/lib/admin-music'
import type { ReviewType } from '@/lib/music'

const COVER_SIZE = 48

export function SpotifySearch({
  type,
  onSelect,
}: {
  type: ReviewType
  onSelect: (result: SpotifySearchResult) => void
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SpotifySearchResult[] | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function search(event: FormEvent) {
    event.preventDefault()
    setPending(true)
    setError(null)
    setResults(null)
    try {
      const response = await fetch(`/api/admin/spotify/search?${new URLSearchParams({ type, q: query })}`)
      if (response.ok) {
        setResults(await response.json())
      } else {
        setError(`${await errorMessage(response)} 아래 칸에 직접 입력할 수 있습니다.`)
      }
    } catch {
      setError(`${CONNECTION_ERROR}. 아래 칸에 직접 입력할 수 있습니다.`)
    } finally {
      setPending(false)
    }
  }

  function select(result: SpotifySearchResult) {
    setResults(null)
    onSelect(result)
  }

  return (
    <search>
      <form onSubmit={search}>
        <label>
          Spotify 검색 <input type="search" required value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>{' '}
        <button type="submit" disabled={pending}>
          검색
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
      {results?.length === 0 && <p>검색 결과가 없습니다.</p>}
      {results && results.length > 0 && (
        <ul>
          {results.map((result, index) => (
            <li key={result.track?.spotifyId ?? result.album?.spotifyId ?? index}>
              <button type="button" onClick={() => select(result)}>
                {result.album?.coverUrl && (
                  <img src={result.album.coverUrl} alt="" width={COVER_SIZE} height={COVER_SIZE} />
                )}{' '}
                {result.track?.title ?? result.album?.title} · {result.artist.name}
                {result.album?.releaseDate && ` · ${result.album.releaseDate.slice(0, 4)}`}
              </button>
            </li>
          ))}
        </ul>
      )}
    </search>
  )
}
