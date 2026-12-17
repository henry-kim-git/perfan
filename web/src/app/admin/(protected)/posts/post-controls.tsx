'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { Button, inputClass, Notice } from '@/components/admin/ui'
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
    <div className="flex shrink-0 flex-col gap-2">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-caption font-medium ${visible ? 'bg-active-soft text-active' : 'border border-border text-muted'}`}
          >
            {visible ? '노출 중' : '미노출'}
          </span>
          <Button size="sm" disabled={pending} onClick={() => change('visibility', { visible: !visible })}>
            {visible ? '숨기기' : '노출하기'}
          </Button>
        </div>
        <form onSubmit={saveDate} className="flex items-center gap-2">
          <input
            type="date"
            required
            aria-label="게시일"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className={`${inputClass} max-w-44 py-1`}
          />
          <Button type="submit" size="sm" disabled={pending}>
            저장
          </Button>
        </form>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
    </div>
  )
}
