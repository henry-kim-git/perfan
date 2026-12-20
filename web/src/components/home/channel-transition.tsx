'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { animate } from 'animejs/animation'
import { createTimeline } from 'animejs/timeline'
import { stagger } from 'animejs/utils'
import { BANNER_MASK, BANNER_PROBE } from '@/lib/banner'
import { FULL_BLEED_SIZES, VIEWPORT_WINDOW, veilLines, type Channel } from '@/lib/channels'
import { bannerTarget, isScrollKey, withinBox, type FrameSnapshot } from '@/lib/channel-transition'
import { imageReady } from '@/lib/image-ready'
import { usePrefersReducedMotion } from '@/lib/motion/use-prefers-reduced-motion'
import { FRAME_BAND, GLASS_SHAPE, GLASS_SHEEN, VEIL_DIM, VEIL_LINES, veilLineClass } from './channel-veil'

const VEIL_FADE_MS = 700
const EXPAND_AT_MS = 200
const EXPAND_MS = 1000
const EXPAND_EASE = 'inOutCubic'
const DECK_FADE_MS = 650
const UNFRAME_MS = 700
const UNFRAME_EASE = 'inOutSine'
const DEPTH_FADE_MS = 300
const DEPARTING_ATTRIBUTE = 'data-channel-departing'
const ARRIVED_ATTRIBUTE = 'data-channel-arrived'
const CONTENT_FADE_MS = 900
const CONTENT_FADE_DELAY_MS = 150
const GLINT_MS = EXPAND_AT_MS + EXPAND_MS
const GLINT_ANGLE = '225deg'
const GLINT_BACKGROUND = `linear-gradient(${GLINT_ANGLE}, transparent 40%, rgb(255 255 255 / 0.7) 50%, transparent 60%)`
const GLINT_SIZE = '300% 300%'
const GLINT_FROM = '0% 100%'
const GLINT_TO = '100% 0%'
const PUSH_AT_PROGRESS = 0.92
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
    const framed = withinBox(target)
    let cancelled = false
    let bannerText: HTMLElement[] = []
    let bannerImage: HTMLElement | null = null
    let content: HTMLElement[] = []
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

    const play = <T extends { pause: () => unknown }>(animation: T) => {
      running.push(animation)
      return animation
    }
    const finished = (start: (resolve: () => void) => { pause: () => unknown }) =>
      new Promise<void>((resolve) => play(start(resolve)))

    const run = async () => {
      play(animate(glint, { backgroundPosition: [GLINT_FROM, GLINT_TO], duration: GLINT_MS, ease: 'inOutSine' }))
      play(animate(veil, { opacity: [1, 0], duration: VEIL_FADE_MS, ease: 'inOutSine' }))
      if (frame.zoom !== 1 && overlayImage) {
        play(
          animate(overlayImage, {
            scale: [frame.zoom, 1],
            duration: EXPAND_MS,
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
      await finished((resolve) =>
        createTimeline({ onComplete: resolve })
          .add(frameBox, {
            top: [`${from.top}px`, `${framed.top}px`],
            right: [`${from.right}px`, `${framed.right}px`],
            bottom: [`${from.bottom}px`, `${bottom}px`],
            left: [`${from.left}px`, `${framed.left}px`],
            '--arch': [`${from.radius}px`, '0px'],
            duration: EXPAND_MS,
            ease: EXPAND_EASE,
          }, EXPAND_AT_MS)
          .add(imageWindow, {
            top: ['0px', `${target.top}px`],
            height: [`${box.height}px`, `${target.height}px`],
            left: ['0px', `${target.left}px`],
            right: ['0px', `${target.right}px`],
            duration: EXPAND_MS,
            ease: EXPAND_EASE,
          }, EXPAND_AT_MS)
          .call(() => {
            if (cancelled) return
            router.push(channel.href)
            document.documentElement.setAttribute(ARRIVED_ATTRIBUTE, '')
            hidden = untilBanner(channel.href).then(hideBanner)
          }, EXPAND_AT_MS + EXPAND_MS * PUSH_AT_PROGRESS),
      )
      if (cancelled) return
      await finished((resolve) =>
        createTimeline({ onComplete: resolve })
          .add(frameBox, {
            left: [`${framed.left}px`, `${target.left}px`],
            right: [`${framed.right}px`, `${target.right}px`],
            '--spacing-frame': [`${ring}px`, '0px'],
            duration: UNFRAME_MS,
            ease: UNFRAME_EASE,
          }, 0)
          .add([molding, band], { opacity: [1, 0], duration: UNFRAME_MS, ease: UNFRAME_EASE }, 0)
          .add(depth, { opacity: [1, 0], duration: DEPTH_FADE_MS, ease: 'outQuad' }, 0)
          .add(image, { maskImage: [MASK_FULL, BANNER_MASK], duration: UNFRAME_MS, ease: UNFRAME_EASE }, 0),
      )
      if (cancelled) return
      const banner = await (hidden ?? untilBanner(channel.href).then(hideBanner))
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
      const contentFade =
        content.length > 0
          ? finished((resolve) =>
              animate(content, {
                opacity: [0, 1],
                delay: CONTENT_FADE_DELAY_MS,
                duration: CONTENT_FADE_MS,
                ease: 'outQuad',
                onComplete: resolve,
              }),
            )
          : Promise.resolve()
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
