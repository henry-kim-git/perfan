'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import type { AdminPostRow } from '@/lib/content/admin-rows'

export function PostControls({ slug, visible, publishedDate }: AdminPostRow) {
  const router = useRouter()
  const [date, setDate] = useState(publishedDate)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function change(resource: 'visibility' | 'published-date', body: object) {
    setPending(true)
    setError(null)
    try {
      const response = await fetch(`/api/admin/posts/${slug}/${resource}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (response.ok) {
        router.refresh()
      } else {
        setError(`변경에 실패했습니다 (${response.status})`)
      }
    } catch {
      setError('서버에 연결할 수 없습니다')
    } finally {
      setPending(false)
    }
  }

  function saveDate(event: FormEvent) {
    event.preventDefault()
    void change('published-date', { publishedDate: date })
  }

  return (
    <>
      <p>
        {visible ? '노출 중' : '미노출'}{' '}
        <button type="button" disabled={pending} onClick={() => change('visibility', { visible: !visible })}>
          {visible ? '숨기기' : '노출하기'}
        </button>
      </p>
      <form onSubmit={saveDate}>
        <label>
          게시일 <input type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
        </label>{' '}
        <button type="submit" disabled={pending}>
          저장
        </button>
      </form>
      {error && <p role="alert">{error}</p>}
    </>
  )
}
