'use client'

import type { PlaylistInfoFields } from '@/lib/admin-music'

export function PlaylistInfoInputs({
  fields,
  onChange,
}: {
  fields: PlaylistInfoFields
  onChange: (fields: PlaylistInfoFields) => void
}) {
  const change = (name: keyof PlaylistInfoFields, value: string) => onChange({ ...fields, [name]: value })

  return (
    <>
      <p>
        <label>
          제목 <input required value={fields.title} onChange={(event) => change('title', event.target.value)} />
        </label>
      </p>
      <p>
        <label>
          설명
          <br />
          <textarea
            rows={4}
            cols={60}
            value={fields.description}
            onChange={(event) => change('description', event.target.value)}
          />
        </label>
      </p>
      <p>
        <label>
          Spotify URL{' '}
          <input type="url" value={fields.spotifyUrl} onChange={(event) => change('spotifyUrl', event.target.value)} />
        </label>
      </p>
      <p>
        <label>
          정렬 순서(작을수록 먼저){' '}
          <input
            type="number"
            required
            value={fields.sortOrder}
            onChange={(event) => change('sortOrder', event.target.value)}
          />
        </label>
      </p>
    </>
  )
}
