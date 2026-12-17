'use client'

import { useState, type FormEvent } from 'react'
import { Button, Field, inputClass, Notice } from '@/components/admin/ui'
import { CONNECTION_ERROR, errorMessage, type ItunesSearchResult } from '@/lib/admin-music'
import type { ReviewType } from '@/lib/music'
import { CoverThumbnail } from './cover-thumbnail'

export function ItunesSearch({
  type,
  onSelect,
}: {
  type: ReviewType
  onSelect: (result: ItunesSearchResult) => void
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<ItunesSearchResult[] | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function search(event: FormEvent) {
    event.preventDefault()
    setPending(true)
    setError(null)
    setResults(null)
    try {
      const response = await fetch(`/api/admin/itunes/search?${new URLSearchParams({ type, q: query })}`)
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

  function select(result: ItunesSearchResult) {
    setResults(null)
    onSelect(result)
  }

  return (
    <search className="flex flex-col gap-3">
      <form onSubmit={search} className="flex items-end gap-2">
        <Field label="iTunes 검색" className="flex-1">
          <input
            type="search"
            required
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className={inputClass}
          />
        </Field>
        <Button type="submit" disabled={pending}>
          검색
        </Button>
      </form>
      {error && <Notice tone="error">{error}</Notice>}
      {results?.length === 0 && <p className="text-caption text-muted">검색 결과가 없습니다.</p>}
      {results && results.length > 0 && (
        <ul className="max-h-80 divide-y divide-border overflow-y-auto rounded-lg border border-border bg-white">
          {results.map((result, index) => (
            <li key={result.track?.itunesId ?? result.album?.itunesId ?? index}>
              <button
                type="button"
                onClick={() => select(result)}
                className="flex w-full items-center gap-3 p-2 text-left hover:bg-active-soft"
              >
                <CoverThumbnail url={result.album?.coverUrl ?? undefined} />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{result.track?.title ?? result.album?.title}</span>
                  <span className="block truncate text-caption text-muted">
                    {result.artist.name}
                    {result.album?.releaseDate && ` · ${result.album.releaseDate.slice(0, 4)}`}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </search>
  )
}
