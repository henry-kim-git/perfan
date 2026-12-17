'use client'

import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useRef } from 'react'
import { EmptyState, StatePanel } from '@/components/ui/state-panel'
import {
  fetchReviewPage,
  musicHref,
  parseMusicFilter,
  type Review,
  type ReviewPage,
} from '@/lib/music'
import { CARD_GRID_COLUMNS, cardSpanClass } from '@/lib/music-grid'
import { AlbumCard, AlbumCardSkeleton } from './album-card'
import { AlbumRow, AlbumRowSkeleton } from './album-row'
import { MusicToolbar } from './music-toolbar'
import { AlbumShelf } from './album-shelf'
import { useViewMode } from './use-view-mode'

const PRELOAD_MARGIN = '400px'
const FRESH_FOR_MS = 30_000
const SKELETON_COUNT = 6
const GRID = `-mx-1.5 grid gap-y-3 md:-mx-3 md:gap-y-6 ${CARD_GRID_COLUMNS}`
const LIST = 'grid grid-cols-1 gap-3'
const LIST_PAIRED = 'lg:grid-cols-2'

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
    const list = anchor.current
    if (list && list.getBoundingClientRect().top < parseFloat(getComputedStyle(list).scrollMarginTop)) {
      list.scrollIntoView({ block: 'start' })
    }
  }

  const search = useCallback((q: string | null) => {
    window.history.replaceState(null, '', musicHref({ ...currentFilter(), q }))
  }, [])

  const loading = !data && !isError
  const grid = view === 'grid'
  const Item = grid ? AlbumCard : AlbumRow
  const Skeleton = grid ? AlbumCardSkeleton : AlbumRowSkeleton
  const layout = grid ? GRID : `${LIST} ${reviews.length === 1 ? '' : LIST_PAIRED}`

  return (
    <div className="flex flex-col gap-10">
      <AlbumShelf title="Top picks" reviews={topPicks} />
      <div ref={anchor} className="flex min-h-svh scroll-mt-header flex-col gap-6">
        <MusicToolbar
          filter={filter}
          years={years}
          view={view}
          onViewChange={setView}
          onSelect={select}
          onSearch={search}
        />
        <p role="status" className="-mb-3 min-h-[1lh] text-caption text-muted">
          {data && !isPlaceholderData && `${data.pages[0].totalElements.toLocaleString('ko-KR')}개의 평론`}
        </p>
        {data && reviews.length === 0 && <EmptyState message="평론이 없습니다." />}
        {(loading || reviews.length > 0) && (
          <ul
            aria-busy={isFetching}
            className={`${layout} transition-opacity ${isPlaceholderData ? 'opacity-50' : ''}`}
          >
            {reviews.map((review, index) => (
              <Item
                key={review.id}
                className={cardSpanClass(index)}
                review={review}
                onArtistSelect={(q) => select(musicHref({ ...filter, q }))}
                onTagSelect={(tag) => select(musicHref({ ...filter, tag }))}
              />
            ))}
            {(loading || isFetchingNextPage) &&
              Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <Skeleton key={index} className={cardSpanClass(reviews.length + index)} />
              ))}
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
