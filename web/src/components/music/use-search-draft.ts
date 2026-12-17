'use client'

import { useEffect, useState } from 'react'
import { normalizeKeyword } from '@/lib/music'

const SEARCH_DELAY_MS = 300

export function useSearchDraft(keyword: string | null, onSearch: (keyword: string | null) => void) {
  const [draft, setDraft] = useState(keyword ?? '')
  const [synced, setSynced] = useState(keyword)
  const [sent, setSent] = useState<(string | null)[]>([])
  if (synced !== keyword) {
    setSynced(keyword)
    const echo = sent.indexOf(keyword)
    setSent(echo < 0 ? [] : sent.slice(echo + 1))
    if (echo < 0 && normalizeKeyword(draft) !== keyword) {
      setDraft(keyword ?? '')
    }
  }

  useEffect(() => {
    const next = normalizeKeyword(draft)
    if (next === keyword) {
      return
    }
    const timer = setTimeout(() => {
      setSent((current) => [...current, next])
      onSearch(next)
    }, SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [draft, keyword, onSearch])

  return [draft, setDraft] as const
}
