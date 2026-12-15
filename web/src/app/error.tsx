'use client'

import { RetryPanel } from '@/components/ui/retry-panel'

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return <RetryPanel retry={retry} />
}
