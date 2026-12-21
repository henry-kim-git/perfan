'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { loadAnime, type Anime } from '@/lib/motion/anime'
import { BANNER_MASK, BANNER_PROBE } from '@/lib/banner'
import { CHANNELS, FULL_BLEED_SIZES, VIEWPORT_WINDOW, veilLines, type Channel } from '@/lib/channels'
import {
  EXPAND_AT_MS,
  RISE_EASE,
  RISE_MS,
  bannerTarget,
  expansionTiming,
  isScrollKey,
  riseDelta,
  type FrameSnapshot,
} from '@/lib/channel-transition'
import { imageReady } from '@/lib/image-ready'
import { usePrefersReducedMotion } from '@/lib/motion/use-prefers-reduced-motion'
import { collapseSiblings, isStacked, restoreDeck } from './deck-collapse'
import { FRAME_BAND, GLASS_SHAPE, GLASS_SHEEN, VEIL_DIM, VEIL_LINES, veilLineClass } from './channel-veil'

const VEIL_FADE_MS = 700
const EXPAND_EASE = 'inOutCubic'
const DECK_FADE_MS = 650
const UNFRAME_AT_PROGRESS = 0.35
const DEPTH_FADE_PROGRESS = 0.5
const DEPARTING_ATTRIBUTE = 'data-channel-departing'
const ARRIVED_ATTRIBUTE = 'data-channel-arrived'
const CONTENT_FADE_MS = 450
const GLINT_ANGLE = '225deg'
const GLINT_BACKGROUND = `linear-gradient(${GLINT_ANGLE}, transparent 40%, rgb(255 255 255 / 0.7) 50%, transparent 60%)`
const GLINT_SIZE = '300% 300%'
const GLINT_FROM = '0% 100%'
const GLINT_TO = '100% 0%'
const PUSH_AT_MS = DECK_FADE_MS
const CONTENT_AT_PROGRESS = 0.8
const BANNER_WAIT_MS = 4000
const FADE_MS = 250
const TEXT_MS = 800
const TEXT_STAGGER_MS = 90
const TEXT_RISE_PX = 24
const MASK_FULL = 'linear-gradient(to bottom, black 100%, transparent 100%)'

type Departure = { channel: Channel; frame: FrameSnapshot }
type ChannelTransition = { depart: (channel: Channel, frame: FrameSnapshot) => void }

const ChannelTransitionContext = createContext<ChannelTransition | null>(null)

export function useChannelTransition() {
  const value = useContext(ChannelTransitionContext)
  if (!value) throw new Error('ChannelTransitionProvider 안에서만 쓸 수 있습니다')
  return value
}

function frameStyle({ from, ring }: FrameSnapshot) {
  return {
    top: from.top,
    right: from.right,
    bottom: from.bottom,
    left: from.left,
    transition: 'none',
    backgroundImage: 'none',
    '--arch': `${from.radius}px`,
    '--spacing-frame': `${ring}px`,
  } as CSSProperties
}

function veilBoxStyle({ from, ring }: FrameSnapshot) {
  return {
    top: from.top + ring,
    right: from.right + ring,
    bottom: from.bottom + ring,
    left: from.left + ring,
  }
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

function lockScroll() {
  const html = document.documentElement
  const previousOverflow = html.style.overflow
  const stop = (event: Event) => event.preventDefault()
  const stopKey = (event: KeyboardEvent) => {
    if (isScrollKey(event.key)) event.preventDefault()
  }
  let locked = true
  html.style.overflow = 'hidden'
  window.addEventListener('wheel', stop, { passive: false })
  window.addEventListener('touchmove', stop, { passive: false })
  window.addEventListener('keydown', stopKey)
  return () => {
    if (!locked) return
    locked = false
    html.style.overflow = previousOverflow
    window.removeEventListener('wheel', stop)
    window.removeEventListener('touchmove', stop)
    window.removeEventListener('keydown', stopKey)
  }
}

export function ChannelTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  const reduced = usePrefersReducedMotion()
  const [departure, setDeparture] = useState<Departure | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const bandRef = useRef<HTMLSpanElement>(null)
  const moldingRef = useRef<HTMLSpanElement>(null)
  const windowRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLDivElement>(null)
  const veilRef = useRef<HTMLDivElement>(null)
  const dimRef = useRef<HTMLSpanElement>(null)
  const glintRef = useRef<HTMLDivElement>(null)
  const depthRef = useRef<HTMLSpanElement>(null)
  const probeRef = useRef<HTMLDivElement>(null)

  const depart = useCallback(
    (channel: Channel, frame: FrameSnapshot) => {
      if (departure) return
      if (reduced) {
        router.push(channel.href)
        return
      }
      setDeparture({ channel, frame })
    },
    [departure, reduced, router],
  )

  useEffect(() => {
    const root = rootRef.current
    const frameBox = frameRef.current
    const band = bandRef.current
    const molding = moldingRef.current
    const imageWindow = windowRef.current
    const image = imageRef.current
    const veil = veilRef.current
    const dim = dimRef.current
    const glint = glintRef.current
    const depth = depthRef.current
    const probe = probeRef.current
    if (!departure || !root || !frameBox || !band || !molding || !imageWindow || !image || !veil || !dim || !glint || !depth || !probe) return
    const { channel, frame } = departure
    const { from, ring } = frame
    const overlayImage = image.querySelector<HTMLElement>('img')
    const deck = document.querySelector<HTMLElement>('[data-deck]')
    const box = root.getBoundingClientRect()
    const target = bannerTarget(probe.getBoundingClientRect(), box)
    const stacked = isStacked()
    const rise = deck && stacked ? riseDelta(from.top, deck.getBoundingClientRect().top - box.top) : 0
    const { at: expandAt, ms: expandMs } = expansionTiming(stacked, rise)
    let cancelled = false
    let bannerText: HTMLElement[] = []
    let bannerImage: HTMLElement | null = null
    let content: HTMLElement[] = []
    let contentFade: Promise<void> = Promise.resolve()
    const running: { pause: () => unknown }[] = []
    const unlockScroll = lockScroll()
    document.documentElement.setAttribute(DEPARTING_ATTRIBUTE, '')

    const hideBanner = (banner: HTMLElement | null) => {
      if (!banner) return null
      bannerText = Array.from(banner.querySelectorAll<HTMLElement>('[data-page-banner-rise]'))
      bannerImage = banner.querySelector<HTMLElement>('[data-page-banner-image]')
      bannerText.forEach((element) => {
        element.style.opacity = '0'
        element.style.willChange = 'transform, opacity'
      })
      if (bannerImage) bannerImage.style.opacity = '0'
      content = Array.from(banner.parentElement?.children ?? []).filter(
        (element): element is HTMLElement => element instanceof HTMLElement && element !== banner,
      )
      content.forEach((element) => {
        element.style.opacity = '0'
      })
      return banner
    }

    let animate!: Anime['animate']
    const startedAt = performance.now()
    const contentDelay = () =>
      Math.max(0, expandAt + expandMs * CONTENT_AT_PROGRESS - (performance.now() - startedAt))
    const revealContent = (banner: HTMLElement | null) => {
      if (!banner || cancelled || content.length === 0) return banner
      contentFade = finished((resolve) =>
        animate(content, { opacity: [0, 1], delay: contentDelay(), duration: CONTENT_FADE_MS, ease: 'outQuad', onComplete: resolve }),
      )
      if (deck) restoreDeck(deck)
      document.documentElement.removeAttribute(ARRIVED_ATTRIBUTE)
      return banner
    }

    const play = <T extends { pause: () => unknown }>(animation: T) => {
      running.push(animation)
      return animation
    }
    const finished = (start: (resolve: () => void) => { pause: () => unknown }) =>
      new Promise<void>((resolve) => play(start(resolve)))

    const run = async () => {
      const anime = await loadAnime()
      animate = anime.animate
      const { createTimeline, stagger } = anime
      if (cancelled) return
      const siblingIndex = CHANNELS.indexOf(channel)
      if (deck && stacked) collapseSiblings(animate, deck, siblingIndex).forEach(play)
      play(animate(glint, { backgroundPosition: [GLINT_FROM, GLINT_TO], duration: expandAt + expandMs, ease: 'inOutSine' }))
      play(animate(veil, { opacity: [1, 0], duration: VEIL_FADE_MS, ease: 'inOutSine' }))
      if (frame.zoom !== 1 && overlayImage) {
        play(
          animate(overlayImage, {
            scale: [frame.zoom, 1],
            duration: expandMs,
            ease: 'outCubic',
            onComplete: () => {
              overlayImage.style.transform = ''
            },
          }),
        )
      }
      play(animate(dim, { opacity: [frame.dim, 0], duration: EXPAND_AT_MS, ease: 'outSine' }))
      if (deck) play(animate(deck, { opacity: [1, 0], duration: DECK_FADE_MS, ease: 'inCubic' }))
      let hidden: Promise<HTMLElement | null> | null = null
      const bottom = box.height - target.top - target.height
      const unframeAt = expandAt + expandMs * UNFRAME_AT_PROGRESS
      const unframeMs = expandAt + expandMs - unframeAt
      await finished((resolve) => {
        const timeline = createTimeline({ onComplete: resolve })
        if (rise > 0) {
          timeline
            .add(frameBox, {
              top: [`${from.top}px`, `${from.top - rise}px`],
              bottom: [`${from.bottom}px`, `${from.bottom + rise}px`],
              duration: RISE_MS,
              ease: RISE_EASE,
            }, 0)
            .add(imageWindow, { top: ['0px', `${-rise}px`], duration: RISE_MS, ease: RISE_EASE }, 0)
        }
        return timeline
          .add(frameBox, {
            top: [`${from.top - rise}px`, `${target.top - ring}px`],
            right: [`${from.right}px`, `${target.right - ring}px`],
            bottom: [`${from.bottom + rise}px`, `${bottom - ring}px`],
            left: [`${from.left}px`, `${target.left - ring}px`],
            '--arch': [`${from.radius}px`, '0px'],
            duration: expandMs,
            ease: EXPAND_EASE,
          }, expandAt)
          .add(imageWindow, {
            top: [`${-rise}px`, `${target.top}px`],
            height: [`${box.height}px`, `${target.height}px`],
            left: ['0px', `${target.left}px`],
            right: ['0px', `${target.right}px`],
            duration: expandMs,
            ease: EXPAND_EASE,
          }, expandAt)
          .add([molding, band], { opacity: [1, 0], duration: unframeMs, ease: EXPAND_EASE }, unframeAt)
          .add(depth, { opacity: [1, 0], duration: unframeMs * DEPTH_FADE_PROGRESS, ease: 'outQuad' }, unframeAt)
          .add(image, { maskImage: [MASK_FULL, BANNER_MASK], duration: unframeMs, ease: EXPAND_EASE }, unframeAt)
          .call(() => {
            if (cancelled) return
            router.push(channel.href)
            document.documentElement.setAttribute(ARRIVED_ATTRIBUTE, '')
            hidden = untilBanner(channel.href).then(hideBanner).then(revealContent)
          }, PUSH_AT_MS)
      })
      if (cancelled) return
      const banner = await (hidden ?? untilBanner(channel.href).then(hideBanner).then(revealContent))
      if (cancelled) return
      if (banner) {
        await imageReady(banner.querySelector('img'))
        if (cancelled) return
        unlockScroll()
        if (bannerImage) bannerImage.style.opacity = ''
        root.style.opacity = '0'
      } else {
        await finished((resolve) => animate(root, { opacity: [1, 0], duration: FADE_MS, ease: 'outQuad', onComplete: resolve }))
        if (cancelled) return
      }
      if (deck) restoreDeck(deck)
      document.documentElement.removeAttribute(ARRIVED_ATTRIBUTE)
      if (bannerText.length > 0) {
        await finished((resolve) =>
          animate(bannerText, {
            opacity: [0, 1],
            translateY: [TEXT_RISE_PX, 0],
            delay: stagger(TEXT_STAGGER_MS),
            duration: TEXT_MS,
            ease: 'outExpo',
            onComplete: () => {
              bannerText.forEach((element) => {
                element.style.willChange = ''
              })
              resolve()
            },
          }),
        )
        if (cancelled) return
      }
      await contentFade
      if (cancelled) return
      setDeparture(null)
    }

    run()
    return () => {
      cancelled = true
      running.forEach((animation) => animation.pause())
      bannerText.forEach((element) => {
        element.style.opacity = ''
        element.style.transform = ''
        element.style.willChange = ''
      })
      if (bannerImage) bannerImage.style.opacity = ''
      content.forEach((element) => {
        element.style.opacity = ''
      })
      if (deck) restoreDeck(deck)
      document.documentElement.removeAttribute(ARRIVED_ATTRIBUTE)
      document.documentElement.removeAttribute(DEPARTING_ATTRIBUTE)
      unlockScroll()
    }
  }, [departure, router])

  const value = useMemo(() => ({ depart }), [depart])

  return (
    <ChannelTransitionContext.Provider value={value}>
      {children}
      {departure && (
        <div ref={rootRef} aria-hidden className={`pointer-events-none z-30 ${VIEWPORT_WINDOW}`}>
          <div ref={probeRef} className={BANNER_PROBE} />
          <div ref={frameRef} className="mirror-frame absolute" style={frameStyle(departure.frame)}>
            <span ref={moldingRef} className="absolute inset-0 [background-image:var(--frame-molding)]" />
            <span ref={bandRef} className={FRAME_BAND} />
            <div className={`${GLASS_SHAPE} bg-bg`}>
              <div ref={windowRef} className={VIEWPORT_WINDOW}>
                <div ref={imageRef} className="absolute inset-0" style={{ maskImage: MASK_FULL }}>
                  <Image
                    src={departure.channel.banner}
                    alt=""
                    fill
                    priority
                    sizes={FULL_BLEED_SIZES}
                    className="object-cover"
                    style={{ objectPosition: departure.channel.bannerPosition }}
                  />
                </div>
              </div>
              <div className={VIEWPORT_WINDOW}>
                <div className="absolute overflow-hidden" style={veilBoxStyle(departure.frame)}>
                  <div ref={veilRef} className="absolute inset-0">
                    <span ref={dimRef} className={VEIL_DIM} style={{ opacity: departure.frame.dim }} />
                    <span className={GLASS_SHEEN} />
                    <div className={VEIL_LINES}>
                      {veilLines(departure.channel).map((line, index) => (
                        <span key={line} className={veilLineClass(index)}>
                          <span className="block" style={{ translate: departure.frame.lineTranslates[index] }}>
                            {line}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div
                ref={glintRef}
                className="absolute inset-0"
                style={{ backgroundImage: GLINT_BACKGROUND, backgroundSize: GLINT_SIZE, backgroundPosition: GLINT_FROM }}
              />
              <span ref={depthRef} className="glass-depth" />
            </div>
          </div>
        </div>
      )}
    </ChannelTransitionContext.Provider>
  )
}
