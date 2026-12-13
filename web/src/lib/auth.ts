import { cookies } from 'next/headers'

export type Me = { email: string; role: string }

const apiOrigin = process.env.API_ORIGIN ?? 'http://localhost:8080'
const UNAUTHENTICATED_STATUSES = [401, 403]

export async function fetchMe(): Promise<Me | null> {
  const cookieHeader = (await cookies()).toString()
  const response = await fetch(`${apiOrigin}/api/auth/me`, {
    headers: { cookie: cookieHeader },
    cache: 'no-store',
  })
  if (UNAUTHENTICATED_STATUSES.includes(response.status)) {
    return null
  }
  if (!response.ok) {
    throw new Error(`GET /api/auth/me failed with ${response.status}`)
  }
  return response.json()
}
