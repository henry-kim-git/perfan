'use client'

import { useRouter } from 'next/navigation'
import { useCallback } from 'react'
import { stickyFilterClass } from '@/components/admin/ui'
import { useSearchDraft } from '@/components/music/use-search-draft'
import { SearchField } from '@/components/ui/search-field'
import { Select } from '@/components/ui/select'
import { Tabs } from '@/components/ui/tabs'
import { Tag } from '@/components/ui/tag'
import { musicHref, SORT_OPTIONS, TYPE_FILTERS, type MusicFilter, type ReviewSort } from '@/lib/music'

export function AdminMusicFilters({ filter, years }: { filter: MusicFilter; years: number[] }) {
  const router = useRouter()
  const hrefFor = useCallback((next: Partial<MusicFilter>) => musicHref({ ...filter, ...next }, '/admin/music'), [filter])
  const select = useCallback((href: string) => router.replace(href, { scroll: false }), [router])
  const search = useCallback((q: string | null) => select(hrefFor({ q })), [select, hrefFor])
  const [draft, setDraft] = useSearchDraft(filter.q, search)
  const tabs = TYPE_FILTERS.map(({ type, label }) => ({ label, href: hrefFor({ type }), active: filter.type === type }))
  const yearOptions = filter.year && !years.includes(filter.year) ? [filter.year, ...years] : years

  return (
    <div className={stickyFilterClass}>
      <Tabs items={tabs} label="종류" onSelect={select} />
      <div className="flex flex-col gap-2 px-gutter md:flex-row md:items-center md:gap-8 md:px-0">
        <SearchField
          value={draft}
          onChange={setDraft}
          label="평론 검색"
          placeholder="제목, 아티스트 검색"
          className="w-full md:w-72"
        />
        <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-1">
          <Select
            label="발매연도"
            value={String(filter.year ?? '')}
            options={[{ value: '', label: '전체 연도' }, ...yearOptions.map((year) => ({ value: String(year), label: `${year}년` }))]}
            onChange={(year) => select(hrefFor({ year: year ? Number(year) : null }))}
          />
          <Select
            label="정렬"
            value={filter.sort}
            options={[...SORT_OPTIONS]}
            onChange={(sort) => select(hrefFor({ sort: sort as ReviewSort }))}
          />
          {filter.tag && (
            <Tag href={hrefFor({ tag: null })} active onSelect={() => select(hrefFor({ tag: null }))}>
              #{filter.tag} ×
            </Tag>
          )}
        </div>
      </div>
    </div>
  )
}
