'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { showsSiteChrome } from '@/lib/channels'

export function ChromeGate({ children }: { children: ReactNode }) {
  return showsSiteChrome(usePathname()) ? children : null
}
