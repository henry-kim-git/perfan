'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { animate } from 'animejs/animation'
import type { Channel } from '@/lib/channels'
import { FULL_INSET, insetFromRect, type PanelRect } from '@/lib/channel-transition'
import { usePrefersReducedMotion } from '@/lib/motion/use-prefers-reduced-motion'

const EXPAND_DURATION_MS = 900
const FADE_DURATION_MS = 400
const STUCK_TIMEOUT_MS = 4000

type Departure = { channel: Channel; from: string }
type ChannelTransition = { leaving: Channel | null; depart: (channel: Channel, rect: PanelRect, radius: number) => void }

const ChannelTransitionContext = createContext<ChannelTransition | null>(null)

export function useChannelTransition() {
  const value = useContext(ChannelTransitionContext)
  if (!value) throw new Error('ChannelTransitionProvider 안에서만 쓸 수 있습니다')
  return value
}

export function ChannelTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const reduced = usePrefersReducedMotion()
  const [departure, setDeparture] = useState<Departure | null>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  const depart = useCallback(
    (channel: Channel, rect: PanelRect, radius: number) => {
      if (departure) return
      if (reduced) {
        router.push(channel.href)
        return
      }
      const viewport = { width: window.innerWidth, height: window.innerHeight }
      setDeparture({ channel, from: insetFromRect(rect, viewport, radius) })
    },
    [departure, reduced, router],
  )

  useEffect(() => {
    const overlay = overlayRef.current
    if (!departure || !overlay) return
    const { channel, from } = departure
    const expansion = animate(overlay, {
      clipPath: [from, FULL_INSET],
      duration: EXPAND_DURATION_MS,
      ease: 'inOutExpo',
      onComplete: () => router.push(channel.href),
    })
    const stuckTimer = window.setTimeout(() => setDeparture(null), EXPAND_DURATION_MS + STUCK_TIMEOUT_MS)
    return () => {
      expansion.pause()
      window.clearTimeout(stuckTimer)
    }
  }, [departure, router])

  useEffect(() => {
    const overlay = overlayRef.current
    if (!departure || !overlay || pathname !== departure.channel.href) return
    const fade = animate(overlay, {
      opacity: [1, 0],
      duration: FADE_DURATION_MS,
      ease: 'outQuad',
      onComplete: () => setDeparture(null),
    })
    return () => {
      fade.pause()
    }
  }, [departure, pathname])

  const value = useMemo(() => ({ leaving: departure?.channel ?? null, depart }), [departure, depart])

  return (
    <ChannelTransitionContext.Provider value={value}>
      {children}
      {departure && (
        <div
          ref={overlayRef}
          aria-hidden
          className="pointer-events-none fixed inset-0 z-50 bg-ink"
          style={{ clipPath: departure.from }}
        >
          <Image
            src={departure.channel.banner}
            alt=""
            fill
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: departure.channel.bannerPosition }}
          />
        </div>
      )}
    </ChannelTransitionContext.Provider>
  )
}
