'use client'

import { useEffect, useRef, useState } from 'react'
import { musicHref, normalizeKeyword, SORT_OPTIONS, type MusicFilter, type ReviewSort } from '@/lib/music'
import { Tag } from '../ui/tag'
import { Tabs } from '../ui/tabs'
import type { ViewMode } from './use-view-mode'

const SEARCH_DELAY_MS = 300
const TYPING_TARGETS = 'input, textarea, select, [contenteditable="true"]'
const FIELD = 'h-10 rounded-full border border-border bg-surface px-4 text-caption focus:border-active focus:outline-none'

const TYPE_TABS = [
  { type: null, label: '전체' },
  { type: 'album', label: '앨범' },
  { type: 'track', label: '싱글' },
] as const

const VIEW_OPTIONS = [
  { mode: 'grid', label: '그리드' },
  { mode: 'list', label: '리스트' },
] as const

type MusicToolbarProps = {
  filter: MusicFilter
  years: number[]
  total: number | null
  view: ViewMode
  onViewChange: (view: ViewMode) => void
  onSelect: (href: string) => void
  onSearch: (keyword: string | null) => void
}

function useSearchDraft(keyword: string | null, onSearch: (keyword: string | null) => void) {
  const [draft, setDraft] = useState(keyword ?? '')
  const [synced, setSynced] = useState(keyword)
  if (synced !== keyword) {
    setSynced(keyword)
    if (normalizeKeyword(draft) !== keyword) {
      setDraft(keyword ?? '')
    }
  }

  useEffect(() => {
    const next = normalizeKeyword(draft)
    if (next === keyword) {
      return
    }
    const timer = setTimeout(() => onSearch(next), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [draft, keyword, onSearch])

  return [draft, setDraft] as const
}

function useSlashFocus() {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const focus = (event: KeyboardEvent) => {
      const typing = event.target instanceof Element && event.target.closest(TYPING_TARGETS)
      if (event.key !== '/' || typing || event.ctrlKey || event.metaKey || event.altKey) {
        return
      }
      event.preventDefault()
      input.current?.focus()
    }
    window.addEventListener('keydown', focus)
    return () => window.removeEventListener('keydown', focus)
  }, [])
  return input
}

export function MusicToolbar({ filter, years, total, view, onViewChange, onSelect, onSearch }: MusicToolbarProps) {
  const [draft, setDraft] = useSearchDraft(filter.q, onSearch)
  const searchInput = useSlashFocus()
  const tabs = TYPE_TABS.map(({ type, label }) => ({
    label,
    href: musicHref({ ...filter, type }),
    active: filter.type === type,
  }))
  const yearOptions = filter.year && !years.includes(filter.year) ? [filter.year, ...years] : years

  return (
    <div className="sticky top-header z-30 -mx-gutter flex flex-col gap-3 pt-2 pb-3 before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:bg-bg md:mx-0">
      <div className="relative">
        <Tabs items={tabs} label="종류" onSelect={onSelect} />
        {total !== null && (
          <p role="status" className="absolute right-gutter bottom-3 text-caption text-muted md:right-0">
            {total.toLocaleString('ko-KR')}개의 평론
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 px-gutter md:px-0">
        <input
          ref={searchInput}
          type="search"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          aria-label="평론 검색"
          aria-keyshortcuts="/"
          placeholder="제목, 아티스트 검색 ( / )"
          maxLength={100}
          className={`${FIELD} w-full sm:w-72`}
        />
        <select
          value={filter.year ?? ''}
          onChange={(event) =>
            onSelect(musicHref({ ...filter, year: event.target.value ? Number(event.target.value) : null }))
          }
          aria-label="발매연도"
          className={FIELD}
        >
          <option value="">전체 연도</option>
          {yearOptions.map((year) => (
            <option key={year} value={year}>
              {year}년
            </option>
          ))}
        </select>
        <select
          value={filter.sort}
          onChange={(event) => onSelect(musicHref({ ...filter, sort: event.target.value as ReviewSort }))}
          aria-label="정렬"
          className={FIELD}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {filter.tag && (
          <Tag href={musicHref({ ...filter, tag: null })} active onSelect={() => onSelect(musicHref({ ...filter, tag: null }))}>
            #{filter.tag} ×
          </Tag>
        )}
        <div role="group" aria-label="보기 방식" className="ml-auto flex rounded-full border border-border bg-surface p-1">
          {VIEW_OPTIONS.map(({ mode, label }) => (
            <button
              key={mode}
              type="button"
              aria-pressed={view === mode}
              onClick={() => onViewChange(mode)}
              className={`rounded-full px-3 py-1 text-caption font-medium ${view === mode ? 'bg-active text-inverse' : 'text-muted'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
