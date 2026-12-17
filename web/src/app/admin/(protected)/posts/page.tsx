import { PageTitle } from '@/components/admin/ui'
import { fetchPostStates } from '@/lib/admin-posts'
import { toAdminRows } from '@/lib/content/admin-rows'
import { listPosts } from '@/lib/content/posts'
import { PostList } from './post-list'

export default async function AdminPostsPage() {
  const rows = toAdminRows(listPosts(), await fetchPostStates())

  return (
    <>
      <PageTitle title="글 관리" />
      {rows.length === 0 ? <p className="text-muted">글이 없습니다.</p> : <PostList rows={rows} />}
    </>
  )
}
