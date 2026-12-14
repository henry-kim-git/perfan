import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { apiOrigin } from './api-origin'
import type { PostState } from './content/admin-rows'

const UNAUTHENTICATED_STATUSES = [401, 403]

export async function fetchPostStates(): Promise<PostState[]> {
  const cookieHeader = (await cookies()).toString()
  const response = await fetch(`${apiOrigin}/api/admin/posts`, {
    headers: { cookie: cookieHeader },
    cache: 'no-store',
  })
  if (UNAUTHENTICATED_STATUSES.includes(response.status)) {
    redirect('/admin/login')
  }
  if (!response.ok) {
    throw new Error(`GET /api/admin/posts failed with ${response.status}`)
  }
  return response.json()
}
