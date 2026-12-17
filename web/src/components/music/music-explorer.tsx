'use client'

import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef } from 'react'
import { EmptyState, StatePanel } from '@/components/ui/state-panel'
import {
  fetchReviewPage,
  isDefaultFilter,
  musicHref,
  parseMusicFilter,
  type Review,
  type ReviewPage,
} from '@/lib/music'
import { AlbumCard, AlbumCardSkeleton } from './album-card'
import { AlbumRow, AlbumRowSkeleton } from './album-row'
import { MusicToolbar } from './music-toolbar'
import { TopPicks } from './top-picks'
import { useViewMode } from './use-view-mode'

const PRELOAD_MARGIN = '400px'
const FRESH_FOR_MS = 30_000
const SKELETON_COUNT = 6
const GRID = 'grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-6 lg:grid-cols-4 xl:grid-cols-5 3xl:grid-cols-6'
const LIST = 'flex flex-col gap-3'

type MusicExplorerProps = { initialHref: string; initialPage: ReviewPage; years: number[]; topPicks: Review[] }

const currentFilter = () => parseMusicFilter(Object.fromEntries(new URLSearchParams(window.location.search)))

export function MusicExplorer({ initialHref, initialPage, years, topPicks }: MusicExplorerProps) {
  const filter = parseMusicFilter(Object.fromEntries(useSearchParams()))
  const href = musicHref(filter)
  const [view, setView] = useViewMode()
  const anchor = useRef<HTMLDivElement>(null)
  const sentinel = useRef<HTMLDivElement>(null)

  const { data, isPlaceholderData, isFetching, isFetchingNextPage, isError, hasNextPage, fetchNextPage, refetch } =
    useInfiniteQuery({
      queryKey: ['music-reviews', href],
      queryFn: ({ pageParam }) => fetchReviewPage(filter, pageParam),
      initialPageParam: 0,
      getNextPageParam: (last) => (last.page + 1 < last.totalPages ? last.page + 1 : undefined),
      initialData: href === initialHref ? { pages: [initialPage], pageParams: [0] } : undefined,
      placeholderData: keepPreviousData,
      staleTime: FRESH_FOR_MS,
    })

  const reviews = data?.pages.flatMap((page) => page.items) ?? []
  const loadsMore = hasNextPage && !isPlaceholderData && !isError

  useEffect(() => {
    const element = sentinel.current
    if (!loadsMore || isFetching || !element) {
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          fetchNextPage()
        }
      },
      { rootMargin: PRELOAD_MARGIN },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [loadsMore, isFetching, fetchNextPage])

  const select = (next: string) => {
    if (next !== window.location.pathname + window.location.search) {
      window.history.pushState(null, '', next)
    }
    anchor.current?.scrollIntoView({ block: 'start' })
  }

  const search = useCallback((q: string | null) => {
    window.history.replaceState(null, '', musicHref({ ...currentFilter(), q }))
  }, [])

  const Item = view === 'grid' ? AlbumCard : AlbumRow
  const Skeleton = view === 'grid' ? AlbumCardSkeleton : AlbumRowSkeleton
  const loading = !data && !isError

  return (
    <div className="flex flex-col gap-10">
      {isDefaultFilter(filter) && <TopPicks reviews={topPicks} />}
      <div ref={anchor} className="flex scroll-mt-header flex-col gap-6">
        <MusicToolbar
          filter={filter}
          years={years}
          total={data && !isPlaceholderData ? data.pages[0].totalElements : null}
          view={view}
          onViewChange={setView}
          onSelect={select}
          onSearch={search}
        />
        {data && reviews.length === 0 && <EmptyState message="평론이 없습니다." />}
        {(loading || reviews.length > 0) && (
          <ul
            aria-busy={isFetching}
            className={`${view === 'grid' ? GRID : LIST} transition-opacity ${isPlaceholderData ? 'opacity-50' : ''}`}
          >
            {reviews.map((review) => (
              <Item
                key={review.id}
                review={review}
                onArtistSelect={(q) => select(musicHref({ ...filter, q }))}
                onTagSelect={(tag) => select(musicHref({ ...filter, tag }))}
              />
            ))}
            {(loading || isFetchingNextPage) &&
              Array.from({ length: SKELETON_COUNT }, (_, index) => <Skeleton key={index} />)}
          </ul>
        )}
        {isError && (
          <StatePanel role="alert" title="불러오지 못했습니다." description="잠시 후 다시 시도해 주세요.">
            <button
              type="button"
              onClick={() => (reviews.length > 0 ? fetchNextPage() : refetch())}
              className="rounded-full bg-active px-6 py-3 text-body font-semibold text-inverse"
            >
              다시 시도
            </button>
          </StatePanel>
        )}
        {loadsMore && <div ref={sentinel} aria-hidden className="h-px" />}
      </div>
    </div>
  )
}
