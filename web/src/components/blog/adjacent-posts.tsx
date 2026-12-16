import Link from 'next/link'

type Neighbor = { slug: string; title: string }

function NeighborCard({ label, post, align }: { label: string; post: Neighbor; align: 'left' | 'right' }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`flex flex-col gap-1 rounded-2xl border border-border bg-surface p-5 transition duration-500 ease-soft hover:-translate-y-1 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
        align === 'right' ? 'sm:col-start-2 sm:text-right' : ''
      }`}
    >
      <span className="text-caption text-muted">{label}</span>
      <span className="font-semibold text-prose-strong">{post.title}</span>
    </Link>
  )
}

export function AdjacentPosts({ older, newer }: { older: Neighbor | null; newer: Neighbor | null }) {
  return (
    <nav aria-label="이전/다음 글" className="prose-column flex flex-col gap-6 pt-16">
      {(older || newer) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {older && <NeighborCard label="이전 글" post={older} align="left" />}
          {newer && <NeighborCard label="다음 글" post={newer} align="right" />}
        </div>
      )}
      <Link href="/blog" className="self-center text-caption text-muted underline underline-offset-4 hover:text-fg">
        목록으로
      </Link>
    </nav>
  )
}
