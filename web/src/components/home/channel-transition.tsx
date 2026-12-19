'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { animate } from 'animejs/animation'
import { createTimeline } from 'animejs/timeline'
import { stagger } from 'animejs/utils'
import { BANNER_MASK } from '@/lib/banner'
import { FULL_BLEED_SIZES, VIEWPORT_WINDOW, type Channel } from '@/lib/channels'
import { bannerTarget, isScrollKey, type ClipStart, type FrameSnapshot } from '@/lib/channel-transition'
import { usePrefersReducedMotion } from '@/lib/motion/use-prefers-reduced-motion'
import { GLASS_SHADOW, GLASS_SHEEN, VEIL_DIM, VEIL_LINE, VEIL_LINES } from './channel-veil'

const GLINT_MS = 700
const GLINT_ANGLE = '225deg'
const GLINT_BACKGROUND = `linear-gradient(${GLINT_ANGLE}, transparent 40%, rgb(255 255 255 / 0.7) 50%, transparent 60%)`
const GLINT_SIZE = '300% 300%'
const GLINT_FROM = '0% 100%'
const GLINT_TO = '100% 0%'
const EXPAND_AT_MS = 200
const EXPAND_MS = 950
const RADIUS_MS = 800
const PUSH_AT_PROGRESS = 0.92
const BANNER_WAIT_MS = 4000
const IMAGE_WAIT_MS = 2000
const MORPH_MS = 800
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

function imageReady(image: HTMLImageElement | null) {
  if (!image) return Promise.resolve()
  const decoded = image.decode().then(() => undefined, () => undefined)
  const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, IMAGE_WAIT_MS))
  return Promise.race([decoded, timeout])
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
  const imageRef = useRef<HTMLDivElement>(null)
  const veilRef = useRef<HTMLDivElement>(null)
  const glintRef = useRef<HTMLDivElement>(null)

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
    const image = imageRef.current
    const veil = veilRef.current
    const glint = glintRef.current
    if (!departure || !root || !image || !veil || !glint) return
    const { channel, frame } = departure
    const { from } = frame
    let cancelled = false
    let bannerText: HTMLElement[] = []
    let bannerImage: HTMLElement | null = null
    const running: { pause: () => unknown }[] = []
    const unlockScroll = lockScroll()

    const play = <T extends { pause: () => unknown }>(animation: T) => {
      running.push(animation)
      return animation
    }
    const finished = (start: (resolve: () => void) => { pause: () => unknown }) =>
      new Promise<void>((resolve) => play(start(resolve)))

    const run = async () => {
      play(animate(glint, { backgroundPosition: [GLINT_FROM, GLINT_TO], duration: GLINT_MS, ease: 'inOutSine' }))
      play(animate(veil, { opacity: [1, 0], duration: GLINT_MS, ease: 'inOutSine' }))
      await finished((resolve) =>
        createTimeline({ onComplete: resolve })
          .add(root, {
            '--clip-top': [`${from.top}px`, '0px'],
            '--clip-right': [`${from.right}px`, '0px'],
            '--clip-bottom': [`${from.bottom}px`, '0px'],
            '--clip-left': [`${from.left}px`, '0px'],
            duration: EXPAND_MS,
            ease: 'inOutCubic',
          }, EXPAND_AT_MS)
          .add(root, { '--clip-radius': [`${from.radius}px`, '0px'], duration: RADIUS_MS, ease: 'inOutCubic' }, EXPAND_AT_MS)
          .call(() => {
            if (!cancelled) router.push(channel.href)
          }, EXPAND_AT_MS + EXPAND_MS * PUSH_AT_PROGRESS),
      )
      if (cancelled) return
      const banner = await untilBanner(channel.href)
      if (cancelled) return
      if (banner) {
        bannerText = Array.from(banner.querySelectorAll<HTMLElement>('[data-page-banner-text] > *'))
        bannerImage = banner.querySelector<HTMLElement>('[data-page-banner-image]')
        bannerText.forEach((element) => {
          element.style.opacity = '0'
        })
        if (bannerImage) bannerImage.style.opacity = '0'
        const box = root.getBoundingClientRect()
        const target = bannerTarget(banner.getBoundingClientRect(), box)
        const ready = imageReady(banner.querySelector('img'))
        await finished((resolve) =>
          createTimeline({ onComplete: resolve })
            .add(root, {
              top: ['0px', `${target.top}px`],
              height: [`${box.height}px`, `${target.height}px`],
              left: ['0px', `${target.left}px`],
              right: ['0px', `${target.right}px`],
              duration: MORPH_MS,
              ease: 'outCubic',
            }, 0)
            .add(image, { maskImage: [MASK_FULL, BANNER_MASK], duration: MORPH_MS, ease: 'outCubic' }, 0),
        )
        await ready
        if (cancelled) return
        unlockScroll()
        if (bannerImage) bannerImage.style.opacity = ''
        root.style.opacity = '0'
      } else {
        await finished((resolve) => animate(root, { opacity: [1, 0], duration: FADE_MS, ease: 'outQuad', onComplete: resolve }))
        if (cancelled) return
      }
      if (bannerText.length > 0) {
        await finished((resolve) =>
          animate(bannerText, {
            opacity: [0, 1],
            translateY: [TEXT_RISE_PX, 0],
            delay: stagger(TEXT_STAGGER_MS),
            duration: TEXT_MS,
            ease: 'outExpo',
            onComplete: resolve,
          }),
        )
        if (cancelled) return
      }
      setDeparture(null)
    }

    run()
    return () => {
      cancelled = true
      running.forEach((animation) => animation.pause())
      bannerText.forEach((element) => {
        element.style.opacity = ''
        element.style.transform = ''
      })
      if (bannerImage) bannerImage.style.opacity = ''
      unlockScroll()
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
          className={`pointer-events-none z-50 overflow-hidden [clip-path:inset(var(--clip-top)_var(--clip-right)_var(--clip-bottom)_var(--clip-left)_round_var(--clip-radius)_var(--clip-radius)_0_0)] ${VIEWPORT_WINDOW}`}
          style={clipVars(departure.frame.from)}
        >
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
          <div
            className="absolute overflow-hidden"
            style={{
              top: departure.frame.from.top,
              right: departure.frame.from.right,
              bottom: departure.frame.from.bottom,
              left: departure.frame.from.left,
            }}
          >
            <div ref={veilRef} className="absolute inset-0" style={{ '--glass-radius': `${departure.frame.from.radius}px` } as CSSProperties}>
              <span className={VEIL_DIM} style={{ opacity: departure.frame.dim }} />
              <span className={GLASS_SHEEN} />
              <span className={GLASS_SHADOW} />
              <div className={VEIL_LINES}>
                {departure.channel.lines.map((line, index) => (
                  <span key={line} className={VEIL_LINE}>
                    <span className="block" style={{ translate: departure.frame.lineTranslates[index] }}>
                      {line}
                    </span>
                  </span>
                ))}
              </div>
            </div>
            <div
              ref={glintRef}
              className="absolute inset-0"
              style={{ backgroundImage: GLINT_BACKGROUND, backgroundSize: GLINT_SIZE, backgroundPosition: GLINT_FROM }}
            />
          </div>
        </div>
      )}
    </ChannelTransitionContext.Provider>
  )
}
