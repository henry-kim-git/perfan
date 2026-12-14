'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { sendAdmin, toPlaylistInfoRequest } from '@/lib/admin-music'
import { PlaylistInfoInputs } from '../../playlist-info-fields'

export function PlaylistCreateForm() {
  const router = useRouter()
  const [slug, setSlug] = useState('')
  const [fields, setFields] = useState({ title: '', description: '', spotifyUrl: '', sortOrder: '0' })
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save(event: FormEvent) {
    event.preventDefault()
    setPending(true)
    setError(null)
    const body = { slug, ...toPlaylistInfoRequest(fields) }
    const failure = await sendAdmin('POST', '/api/admin/music/playlists', body)
    if (failure) {
      setError(failure)
      setPending(false)
    } else {
      router.push(`/admin/music/playlists/${slug}`)
    }
  }

  return (
    <form onSubmit={save}>
      <p>
        <label>
          slug(영문 소문자·숫자·하이픈, new 제외){' '}
          <input
            required
            maxLength={100}
            pattern="(?!new$)[a-z0-9]+(-[a-z0-9]+)*"
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
          />
        </label>
      </p>
      <PlaylistInfoInputs fields={fields} onChange={setFields} />
      <button type="submit" disabled={pending}>
        만들기
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
