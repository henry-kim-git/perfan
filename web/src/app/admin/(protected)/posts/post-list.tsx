'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { stickyFilterClass, ViewLink } from '@/components/admin/ui'
import { SearchField } from '@/components/ui/search-field'
import { Tabs } from '@/components/ui/tabs'
import type { AdminPostRow } from '@/lib/content/admin-rows'
import { blogTabs } from '@/lib/content/blog-tabs'
import { PostControls } from './post-controls'

export function PostList({ rows }: { rows: AdminPostRow[] }) {
  const [draft, setDraft] = useState('')
  const tag = useSearchParams().get('tag')
  const keyword = draft.trim().toLowerCase()
  const found = rows.filter((row) => (!tag || row.tags.includes(tag)) && row.title.toLowerCase().includes(keyword))
  const tabs = blogTabs(
    rows.flatMap((row) => row.tags),
    tag,
    '/admin/posts',
  )

  return (
    <>
      <div className={stickyFilterClass}>
        <Tabs items={tabs} label="태그" pinFirst onSelect={(href) => window.history.replaceState(null, '', href)} />
        <div className="px-gutter md:px-0">
          <SearchField value={draft} onChange={setDraft} label="글 검색" placeholder="제목 검색" className="w-full md:w-72" />
        </div>
      </div>
      <p className="text-caption text-muted tabular-nums">{found.length}개</p>
      {found.length === 0 ? (
        <p className="text-muted">검색 결과가 없습니다.</p>
      ) : (
        <ul className="divide-y divide-border border-y border-border">
          {found.map((row) => (
            <li key={row.slug} className="flex flex-col gap-3 px-2 py-4 transition-colors hover:bg-surface lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 items-center justify-between gap-3 lg:justify-start">
                <h2 className="min-w-0 font-medium break-words">
                  {row.visible ? (
                    <Link href={`/blog/${row.slug}`} className="hover:text-active hover:underline">
                      {row.title}
                    </Link>
                  ) : (
                    row.title
                  )}
                </h2>
                <ViewLink href={`/blog/${row.slug}`} disabled={!row.visible} />
              </div>
              <PostControls key={row.publishedDate} {...row} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
