'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { animate } from 'animejs/animation'
import { createTimeline } from 'animejs/timeline'
import { stagger } from 'animejs/utils'
import type { Channel } from '@/lib/channels'
import { bannerTarget, clipFromRect, type ClipStart, type PanelRect } from '@/lib/channel-transition'
import { usePrefersReducedMotion } from '@/lib/motion/use-prefers-reduced-motion'

const FADE_OUT_MS = 500
const EXPAND_MS = 1100
const RADIUS_DELAY_MS = 150
const RADIUS_MS = 900
const FLASH_AT_MS = 800
const FLASH_PEAK = 0.8
const CHARS_AT_MS = 700
const CHAR_STAGGER_MS = 50
const CHAR_MS = 800
const BANNER_WAIT_MS = 4000
const MORPH_MS = 900
const HANDOFF_MS = 250
const TITLE_COLOR_END = '#222222'
const MASK_FULL = 'linear-gradient(to bottom, black 100%, transparent 100%)'
const MASK_BANNER = 'linear-gradient(to bottom, black 40%, transparent 100%)'
const FADE_TARGETS = '[data-fade-on-leave]'

type Departure = { channel: Channel; from: ClipStart }
type ChannelTransition = { depart: (channel: Channel, rect: PanelRect) => void }

const ChannelTransitionContext = createContext<ChannelTransition | null>(null)

export function useChannelTransition() {
  const value = useContext(ChannelTransitionContext)
  if (!value) throw new Error('ChannelTransitionProvider 안에서만 쓸 수 있습니다')
  return value
}

function clipVars({ top, right, bottom, left, radius }: ClipStart) {
  return {
    '--clip-top': `${top}px`,
    '--clip-right': `${right}px`,
    '--clip-bottom': `${bottom}px`,
    '--clip-left': `${left}px`,
    '--clip-radius': `${radius}px`,
  } as CSSProperties
}

function untilBanner(href: string) {
  return new Promise<HTMLElement | null>((resolve) => {
    const startedAt = performance.now()
    const poll = () => {
      const banner = window.location.pathname === href ? document.querySelector<HTMLElement>('[data-page-banner]') : null
      if (banner) return resolve(banner)
      if (performance.now() - startedAt > BANNER_WAIT_MS) return resolve(null)
      requestAnimationFrame(poll)
    }
    poll()
  })
}

function restoreFaded() {
  document.querySelectorAll<HTMLElement>(FADE_TARGETS).forEach((element) => {
    element.style.opacity = ''
  })
}

export function ChannelTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const reduced = usePrefersReducedMotion()
  const [departure, setDeparture] = useState<Departure | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  const flashRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLParagraphElement>(null)

  const depart = useCallback(
    (channel: Channel, rect: PanelRect) => {
      if (departure) return
      if (reduced) {
        router.push(channel.href)
        return
      }
      setDeparture({ channel, from: clipFromRect(rect, { width: window.innerWidth, height: window.innerHeight }) })
    },
    [departure, reduced, router],
  )

  useEffect(() => {
    const root = rootRef.current
    const image = imageRef.current
    const flash = flashRef.current
    const title = titleRef.current
    if (!departure || !root || !image || !flash || !title) return
    const { channel, from } = departure
    const chars = title.querySelectorAll('[data-char]')
    let cancelled = false
    const running: { pause: () => unknown }[] = []

    const play = <T extends { pause: () => unknown }>(animation: T) => {
      running.push(animation)
      return animation
    }
    const finished = (start: (resolve: () => void) => { pause: () => unknown }) =>
      new Promise<void>((resolve) => play(start(resolve)))

    const run = async () => {
      play(animate(FADE_TARGETS, { opacity: 0, duration: FADE_OUT_MS, ease: 'outQuad' }))
      await finished((resolve) =>
        createTimeline({ onComplete: resolve })
          .add(root, {
            '--clip-top': [`${from.top}px`, '0px'],
            '--clip-right': [`${from.right}px`, '0px'],
            '--clip-bottom': [`${from.bottom}px`, '0px'],
            '--clip-left': [`${from.left}px`, '0px'],
            duration: EXPAND_MS,
            ease: 'outQuart',
          }, 0)
          .add(root, { '--clip-radius': [`${from.radius}px`, '0px'], duration: RADIUS_MS, ease: 'inOutQuad' }, RADIUS_DELAY_MS)
          .add(flash, {
            opacity: [
              { to: FLASH_PEAK, duration: 160, ease: 'outQuad' },
              { to: 0, duration: 380, ease: 'inQuad' },
            ],
          }, FLASH_AT_MS)
          .add(chars, {
            opacity: [0, 1],
            rotateX: [90, 0],
            delay: stagger(CHAR_STAGGER_MS),
            duration: CHAR_MS,
            ease: 'outExpo',
          }, CHARS_AT_MS),
      )
      if (cancelled) return
      router.push(channel.href)
      const banner = await untilBanner(channel.href)
      if (cancelled) return
      if (banner) {
        const target = bannerTarget(banner.getBoundingClientRect())
        await finished((resolve) =>
          createTimeline({ onComplete: resolve })
            .add(root, { top: [0, target.top], height: [window.innerHeight, target.height], duration: MORPH_MS, ease: 'inOutCubic' }, 0)
            .add(image, { maskImage: [MASK_FULL, MASK_BANNER], duration: MORPH_MS, ease: 'inOutCubic' }, 0)
            .add(title, { color: ['#ffffff', TITLE_COLOR_END], duration: MORPH_MS, ease: 'inOutCubic' }, 0),
        )
        if (cancelled) return
      }
      await finished((resolve) => animate(root, { opacity: [1, 0], duration: HANDOFF_MS, ease: 'outQuad', onComplete: resolve }))
      if (cancelled) return
      restoreFaded()
      setDeparture(null)
    }

    run()
    return () => {
      cancelled = true
      running.forEach((animation) => animation.pause())
      restoreFaded()
    }
  }, [departure, router])

  const value = useMemo(() => ({ depart }), [depart])

  return (
    <ChannelTransitionContext.Provider value={value}>
      {children}
      {departure && (
        <div
          ref={rootRef}
          aria-hidden
          className="pointer-events-none fixed inset-x-0 z-50 overflow-hidden bg-ink [clip-path:inset(var(--clip-top)_var(--clip-right)_var(--clip-bottom)_var(--clip-left)_round_var(--clip-radius)_var(--clip-radius)_0_0)]"
          style={{ top: 0, height: '100dvh', ...clipVars(departure.from) }}
        >
          <div ref={imageRef} className="absolute inset-0" style={{ maskImage: MASK_FULL }}>
            <Image
              src={departure.channel.banner}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover"
              style={{ objectPosition: departure.channel.bannerPosition }}
            />
          </div>
          <div ref={flashRef} className="absolute inset-0 bg-white opacity-0" />
          <div className="relative mx-auto flex h-full w-full max-w-wide flex-col justify-end gap-2 px-gutter pb-2">
            <p ref={titleRef} className="text-display leading-none text-white [perspective:800px]">
              {[...departure.channel.label].map((char, index) => (
                <span key={index} data-char className="inline-block opacity-0 [transform-origin:50%_100%]">
                  {char}
                </span>
              ))}
            </p>
            <p className="invisible text-body">&nbsp;</p>
          </div>
        </div>
      )}
    </ChannelTransitionContext.Provider>
  )
}
