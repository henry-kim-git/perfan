'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { EmptyState } from '@/components/ui/state-panel'
import { Tabs } from '@/components/ui/tabs'
import type { CardPost } from '@/lib/content/blog'
import { blogTabs, tagHref, visibleCount } from '@/lib/content/blog-tabs'
import { usePrefersReducedMotion } from '@/lib/motion/use-prefers-reduced-motion'
import { BlogPostCard } from './blog-post-card'

const PRELOAD_MARGIN = '400px'

export function BlogExplorer({ posts }: { posts: CardPost[] }) {
  const tag = useSearchParams().get('tag') || null
  const reduced = usePrefersReducedMotion()
  const anchor = useRef<HTMLDivElement>(null)
  const sentinel = useRef<HTMLDivElement>(null)
  const [paging, setPaging] = useState({ tag, page: 0 })
  const page = paging.tag === tag ? paging.page : 0
  const tabs = useMemo(() => blogTabs(posts.flatMap((post) => post.tags), tag), [posts, tag])
  const matching = tag ? posts.filter((post) => post.tags.includes(tag)) : posts
  const count = visibleCount(page)
  const shown = matching.slice(0, count)
  const hasMore = matching.length > count

  useEffect(() => {
    const element = sentinel.current
    if (!hasMore || !element) {
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPaging({ tag, page: page + 1 })
        }
      },
      { rootMargin: PRELOAD_MARGIN },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [hasMore, tag, page])

  const go = (href: string) => {
    if (href !== window.location.pathname + window.location.search) {
      window.history.pushState(null, '', href)
    }
  }

  const selectTag = (name: string) => {
    go(tagHref(name))
    anchor.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <div ref={anchor} className="flex scroll-mt-header flex-col gap-10">
      <div className="sticky top-header z-30 -mx-gutter pt-2 before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:bg-bg md:mx-0">
        <Tabs items={tabs} label="태그" onSelect={go} pinFirst />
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
      {hasMore && <div ref={sentinel} aria-hidden className="h-px" />}
    </div>
  )
}
