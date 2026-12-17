'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button, Field, inputClass, Notice } from '@/components/admin/ui'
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
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const query = { artist: typed.artist ?? artist, title: typed.title ?? title }

  async function request<T>(path: string, onSuccess: (body: T) => void) {
    setPending(true)
    setMessage(null)
    try {
      const response = await fetch(path)
      if (response.ok) {
        const body = await response.json()
        if (mounted.current) onSuccess(body)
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
    <search className="flex flex-col gap-3">
      <form onSubmit={search} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Field label="아티스트" className="flex-1">
          <input
            required
            value={query.artist}
            onChange={(event) => setTyped({ ...typed, artist: event.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label={type === 'album' ? '앨범 제목' : '곡 제목'} className="flex-1">
          <input
            required
            value={query.title}
            onChange={(event) => setTyped({ ...typed, title: event.target.value })}
            className={inputClass}
          />
        </Field>
        <Button type="submit" disabled={pending}>
          MusicBrainz 검색
        </Button>
      </form>
      {message && <Notice>{message}</Notice>}
      {candidates?.length === 0 && <p className="text-caption text-muted">검색 결과가 없습니다.</p>}
      {candidates && candidates.length > 0 && (
        <ul className="max-h-80 divide-y divide-border overflow-y-auto rounded-lg border border-border bg-white">
          {candidates.map((candidate) => (
            <li key={candidate.mbid}>
              <button
                type="button"
                disabled={pending}
                onClick={() => select(candidate.mbid)}
                className="w-full px-3 py-2 text-left text-caption break-words hover:bg-active-soft disabled:opacity-40"
              >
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
