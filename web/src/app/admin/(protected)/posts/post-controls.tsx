'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { DatePicker } from '@/components/admin/date-picker'
import { useToast } from '@/components/admin/toast'
import type { AdminPostRow } from '@/lib/content/admin-rows'

const EARLIEST_DATE = '1900-01-01'

type PostControlsProps = Pick<AdminPostRow, 'slug' | 'title' | 'visible' | 'publishedDate'>

export function PostControls({ slug, title, visible, publishedDate }: PostControlsProps) {
  const router = useRouter()
  const showToast = useToast()
  const [pending, setPending] = useState(false)

  async function change(resource: 'visibility' | 'published-date', body: object, done: string) {
    setPending(true)
    const failure = await patch(resource, body)
    setPending(false)
    if (failure) {
      showToast({ tone: 'error', message: failure })
      return
    }
    showToast({ tone: 'success', message: done })
    router.refresh()
  }

  async function patch(resource: string, body: object) {
    try {
      const response = await fetch(`/api/admin/posts/${slug}/${resource}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      return response.ok ? null : `변경에 실패했습니다 (${response.status})`
    } catch {
      return '서버에 연결할 수 없습니다'
    }
  }

  return (
    <div className="flex shrink-0 items-center justify-end gap-3">
      <DatePicker
        label={`${title} 게시일`}
        value={publishedDate}
        min={EARLIEST_DATE}
        disabled={pending}
        onChange={(date) => void change('published-date', { publishedDate: date }, '게시일을 저장했습니다')}
      />
      <button
        type="button"
        aria-label={`${title} 노출`}
        aria-pressed={visible}
        disabled={pending}
        onClick={() =>
          void change('visibility', { visible: !visible }, visible ? '미노출로 바꿨습니다' : '노출로 바꿨습니다')
        }
        className={`h-9 w-16 shrink-0 cursor-pointer rounded-full border text-caption font-bold transition disabled:opacity-40 ${
          visible ? 'border-active bg-active text-inverse' : 'border-border bg-surface text-muted'
        }`}
      >
        {visible ? 'ON' : 'OFF'}
      </button>
    </div>
  )
}
