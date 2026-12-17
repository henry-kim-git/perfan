'use client'

import Link from 'next/link'
import { useState } from 'react'
import { cardClass, ViewLink } from '@/components/admin/ui'
import { SearchField } from '@/components/ui/search-field'
import type { AdminPostRow } from '@/lib/content/admin-rows'
import { PostControls } from './post-controls'

const matches = ({ title, slug, tags }: AdminPostRow, keyword: string) =>
  [title, slug, ...tags].some((text) => text.toLowerCase().includes(keyword))

export function PostList({ rows }: { rows: AdminPostRow[] }) {
  const [draft, setDraft] = useState('')
  const keyword = draft.trim().toLowerCase()
  const found = rows.filter((row) => matches(row, keyword))

  return (
    <>
      <SearchField value={draft} onChange={setDraft} label="글 검색" placeholder="제목, 태그 검색" className="w-full md:w-72" />
      <p className="text-caption text-muted tabular-nums">{found.length}개</p>
      {found.length === 0 ? (
        <p className="text-muted">검색 결과가 없습니다.</p>
      ) : (
        <ul className={`${cardClass} divide-y divide-border`}>
          {found.map((row) => (
            <li key={row.slug} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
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
