'use client'

import { useSearchParams } from 'next/navigation'
import { useMemo, useRef } from 'react'
import { EmptyState } from '@/components/ui/state-panel'
import { Tabs } from '@/components/ui/tabs'
import { blogTabs, tagHref } from '@/lib/content/blog-tabs'
import type { CardPost } from '@/lib/content/blog'
import { BlogPostCard } from './blog-post-card'

export function BlogExplorer({ posts }: { posts: CardPost[] }) {
  const tag = useSearchParams().get('tag') || null
  const anchor = useRef<HTMLDivElement>(null)
  const tabs = useMemo(() => blogTabs(posts.flatMap((post) => post.tags), tag), [posts, tag])
  const shown = tag ? posts.filter((post) => post.tags.includes(tag)) : posts

  const go = (href: string) => {
    if (href !== window.location.pathname + window.location.search) {
      window.history.pushState(null, '', href)
    }
  }

  const selectTag = (name: string) => {
    go(tagHref(name))
    anchor.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <>
      <div ref={anchor} className="scroll-mt-24">
        <Tabs items={tabs} label="태그" onSelect={go} />
      </div>
      {shown.length === 0 ? (
        <EmptyState message="글이 없습니다." />
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-6">
          {shown.map((post, index) => (
            <BlogPostCard key={post.slug} post={post} index={index} onTagSelect={selectTag} />
          ))}
        </ul>
      )}
    </>
  )
}
