import Link from 'next/link'
import { cardClass, PageTitle } from '@/components/admin/ui'
import { fetchPostStates } from '@/lib/admin-posts'
import { toAdminRows } from '@/lib/content/admin-rows'
import { listPosts } from '@/lib/content/posts'
import { PostControls } from './post-controls'

export default async function AdminPostsPage() {
  const rows = toAdminRows(listPosts(), await fetchPostStates())

  return (
    <>
      <PageTitle title="글 관리" />
      {rows.length === 0 ? (
        <p className="text-muted">글이 없습니다.</p>
      ) : (
        <ul className={`${cardClass} divide-y divide-border`}>
          {rows.map((row) => (
            <li key={row.slug} className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
              <h2 className="min-w-0 font-medium">
                {row.visible ? (
                  <Link href={`/blog/${row.slug}`} className="hover:text-active hover:underline">
                    {row.title}
                  </Link>
                ) : (
                  row.title
                )}
              </h2>
              <PostControls key={row.publishedDate} {...row} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
