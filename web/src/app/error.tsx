'use client'

import { RetryPanel } from '@/lib/retry-panel'

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return <RetryPanel retry={retry} />
}
