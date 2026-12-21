'use client'

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { loadAnime, type Anime } from '@/lib/motion/anime'
import { CHANNELS, FULL_BLEED_SIZES, VIEWPORT_WINDOW, channelForKey, veilLines, type Channel } from '@/lib/channels'
import {
  clipFromRect,
  frameRadius,
  radiusFromClip,
  scaleFromTransform,
  shouldIntercept,
  type FrameSnapshot,
} from '@/lib/channel-transition'
import { imageReady } from '@/lib/image-ready'
import { usePrefersReducedMotion } from '@/lib/motion/use-prefers-reduced-motion'
import { useChannelTransition } from './channel-transition'
import { isStacked } from './deck-collapse'
import { FRAME_BAND, GLASS_SHAPE, GLASS_SHEEN, VEIL_DIM, VEIL_LINES, veilLineClass } from './channel-veil'

const ENTRY_FADE_MS = 600
const ENTRY_FADE_EASE = 'inOutSine'
const ENTRY_ZOOM_MS = 1100
const ENTRY_ZOOM_EASE = 'outCubic'
const ENTRY_ZOOM_FROM = 1.15
const HOVER_QUERY = '(hover: hover)'
const ENTRY_STAGGER_MS = 80
const LINE_DELAY_BASE_MS = 150
const LINE_DELAY_STEP_MS = 90
const SQUARE_WAIT_MS = 1500
const ARCH_SIZING_ATTRIBUTE = 'data-arch-sizing'
const DEPARTURE_GUARD_MS = 4000
const NO_SCRIPT_STYLE = '[data-frame]{visibility:visible!important;pointer-events:auto!important}[data-reveal]{opacity:1!important}'
const ARCH_READY_ATTRIBUTE = 'data-arch-ready'
const DEPARTING_ATTRIBUTE = 'data-departing'

const CAPTION_PLATE =
  'lg:order-first lg:self-center lg:rounded-xs lg:border lg:border-gold-deep/70 lg:bg-linear-to-br lg:from-gold-light lg:to-gold lg:px-3 lg:py-0.5 lg:text-ink lg:[text-shadow:0_1px_0_rgb(255_255_255/0.6)] lg:shadow-[0_1px_3px_rgb(0_0_0/0.3),inset_0_1px_0_rgb(255_255_255/0.6)]'

const REVEAL_SHAPE = 'absolute inset-0 opacity-0 motion-reduce:opacity-100'
const FRAME_SHAPE =
  'mirror-frame not-data-[arch-ready]:invisible data-[arch-sizing]:transition-none hover:[--frame-radius:0px] group-focus-visible/panel:[--frame-radius:0px] data-[departing]:[--frame-radius:0px]'
const REVEAL_ON_HOVER =
  'group-hover/frame:opacity-100 group-focus-visible/panel:opacity-100 touch:lg:opacity-100'
const LINE_REVEAL =
  'block translate-y-full transition-transform duration-[800ms] ease-soft group-hover/frame:translate-y-0 group-hover/frame:[transition-delay:var(--line-delay)] group-focus-visible/panel:translate-y-0 group-focus-visible/panel:[transition-delay:var(--line-delay)] touch:translate-y-0'

function isSquaring(frame: HTMLElement) {
  const hovered = window.matchMedia(HOVER_QUERY).matches && frame.matches(':hover')
  return hovered || Boolean(frame.closest('a')?.matches(':focus-visible'))
}

function isSquare(frame: HTMLElement) {
  return radiusFromClip(getComputedStyle(frame).clipPath, Number.POSITIVE_INFINITY) === 0
}

function untilSquare(frame: HTMLElement) {
  return new Promise<void>((resolve) => {
    if (isSquare(frame)) return resolve()
    const finish = () => {
      window.clearTimeout(timer)
      frame.removeEventListener('transitionend', onTransitionEnd)
      resolve()
    }
    const onTransitionEnd = (event: TransitionEvent) => {
      if (event.target === frame && event.propertyName === '--frame-radius') finish()
    }
    const timer = window.setTimeout(finish, SQUARE_WAIT_MS)
    frame.addEventListener('transitionend', onTransitionEnd)
  })
}

function settleToSquare(frame: HTMLElement) {
  if (!isSquaring(frame)) return Promise.resolve()
  frame.setAttribute(DEPARTING_ATTRIBUTE, '')
  return untilSquare(frame)
}

function enter(animate: Anime['animate'], reveal: HTMLElement, delay: number) {
  const image = reveal.querySelector<HTMLElement>('img')
  const fade = animate(reveal, { opacity: [0, 1], delay, duration: ENTRY_FADE_MS, ease: ENTRY_FADE_EASE })
  const zoom = image
    ? animate(image, {
        scale: [ENTRY_ZOOM_FROM, 1],
        delay,
        duration: ENTRY_ZOOM_MS,
        ease: ENTRY_ZOOM_EASE,
        onComplete: () => {
          image.style.transform = ''
        },
      })
    : null
  const animations = zoom ? [fade, zoom] : [fade]
  return { animations, faded: fade.then(() => undefined) }
}

function setArchWithoutTransition(frame: HTMLElement, radius: number) {
  frame.setAttribute(ARCH_SIZING_ATTRIBUTE, '')
  frame.style.setProperty('--arch', `${radius}px`)
  getComputedStyle(frame).getPropertyValue('--frame-radius')
  frame.removeAttribute(ARCH_SIZING_ATTRIBUTE)
  frame.setAttribute(ARCH_READY_ATTRIBUTE, '')
}

function snapshotFrame(frame: HTMLElement): FrameSnapshot | null {
  const glass = frame.querySelector<HTMLElement>('[data-glass]')
  const viewportBox = frame.querySelector<HTMLElement>('[data-window]')
  const dim = frame.querySelector<HTMLElement>('[data-veil-dim]')
  const image = viewportBox?.querySelector<HTMLElement>('img')
  if (!glass || !viewportBox || !dim || !image) return null
  const frameRect = frame.getBoundingClientRect()
  const windowRect = viewportBox.getBoundingClientRect()
  const ring = glass.getBoundingClientRect().left - frameRect.left
  const radius = radiusFromClip(getComputedStyle(frame).clipPath, frameRadius(frameRect, isStacked()))
  return {
    from: clipFromRect(frameRect, windowRect, radius),
    ring,
    dim: Number(getComputedStyle(dim).opacity),
    zoom: scaleFromTransform(getComputedStyle(image).transform),
    lineTranslates: Array.from(frame.querySelectorAll('[data-veil-line]'), (line) => getComputedStyle(line).translate),
  }
}

export function ChannelDeck() {
  const router = useRouter()
  const deckRef = useRef<HTMLUListElement>(null)
  const reduced = usePrefersReducedMotion()
  const { depart } = useChannelTransition()
  const mountedRef = useRef(true)
  const departingRef = useRef(false)
  const [entering, setEntering] = useState(true)
  const locked = entering && !reduced

  const departFrom = async (channel: Channel) => {
    if (locked || departingRef.current) return
    departingRef.current = true
    const frame = deckRef.current?.children[CHANNELS.indexOf(channel)]?.querySelector<HTMLElement>('[data-frame]')
    if (frame) await settleToSquare(frame)
    if (!mountedRef.current) return
    const snapshot = frame ? snapshotFrame(frame) : null
    if (!snapshot) return router.push(channel.href)
    depart(channel, snapshot)
    window.setTimeout(() => {
      departingRef.current = false
    }, DEPARTURE_GUARD_MS)
  }

  const onPanelClick = (event: MouseEvent, channel: Channel) => {
    if (!shouldIntercept(event.nativeEvent)) return
    event.preventDefault()
    departFrom(channel)
  }

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const channel = channelForKey(event.key)
      if (channel) departFrom(channel)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  useEffect(() => {
    CHANNELS.forEach((channel) => router.prefetch(channel.href))
  }, [router])

  useEffect(() => {
    const deck = deckRef.current
    if (!deck) return
    const observer = new ResizeObserver((entries) => {
      entries.forEach(({ target, contentRect }) => {
        const radius = frameRadius({ top: 0, left: 0, right: contentRect.width, bottom: contentRect.height }, isStacked())
        setArchWithoutTransition(target as HTMLElement, radius)
      })
    })
    deck.querySelectorAll<HTMLElement>('[data-frame]').forEach((frame) => observer.observe(frame))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const deck = deckRef.current
    if (!deck || reduced) return
    const reveals = Array.from(deck.querySelectorAll<HTMLElement>('[data-reveal]'))
    const running: { revert: () => unknown }[] = []
    let cancelled = false

    const run = async () => {
      const [{ animate }] = await Promise.all([loadAnime(), ...reveals.map((reveal) => imageReady(reveal.querySelector('img')))])
      if (cancelled) return
      const entries = reveals.map((reveal, index) => enter(animate, reveal, index * ENTRY_STAGGER_MS))
      entries.forEach((entry) => running.push(...entry.animations))
      await Promise.all(entries.map((entry) => entry.faded))
      if (!cancelled) setEntering(false)
    }

    run()
    return () => {
      cancelled = true
      running.forEach((animation) => animation.revert())
    }
  }, [reduced])

  return (
    <>
      <noscript>
        <style>{NO_SCRIPT_STYLE}</style>
      </noscript>
      <ul ref={deckRef} data-deck className="flex min-h-0 flex-1 flex-col gap-8 lg:flex-row lg:gap-6">
      {CHANNELS.map((channel) => (
        <li key={channel.href} className="min-h-0 flex-1">
          <Link
            href={channel.href}
            onClick={(event) => onPanelClick(event, channel)}
            className="group/panel pointer-events-none flex h-full flex-col gap-2 outline-none lg:gap-4"
          >
            <div className="relative min-h-0 flex-1">
              <div
                data-frame
                className={`group/frame relative size-full cursor-pointer ${locked ? 'pointer-events-none' : 'pointer-events-auto'} ${FRAME_SHAPE}`}
              >
                <span aria-hidden className={FRAME_BAND} />
                <div data-glass className={`${GLASS_SHAPE} bg-bg`}>
                  <div data-reveal className={REVEAL_SHAPE}>
                    <div aria-hidden data-window className={VIEWPORT_WINDOW}>
                      <Image
                        src={channel.banner}
                        alt=""
                        fill
                        preload
                        sizes={FULL_BLEED_SIZES}
                        className="object-cover"
                        style={{ objectPosition: channel.bannerPosition }}
                      />
                    </div>
                    <span
                      aria-hidden
                      data-veil-dim
                      className={`${VEIL_DIM} opacity-0 transition-opacity duration-[800ms] ease-soft ${REVEAL_ON_HOVER}`}
                    />
                    <div className={VEIL_LINES}>
                      {veilLines(channel).map((line, index) => (
                        <span key={line} className={veilLineClass(index)}>
                          <span
                            data-veil-line
                            className={LINE_REVEAL}
                            style={{ '--line-delay': `${LINE_DELAY_BASE_MS + index * LINE_DELAY_STEP_MS}ms` } as CSSProperties}
                          >
                            {line}
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                  <span aria-hidden className={GLASS_SHEEN} />
                  <span aria-hidden className="glass-depth" />
                </div>
              </div>
            </div>
            <div data-caption className={`flex items-baseline gap-3 px-1 ${CAPTION_PLATE}`}>
              <span className="text-caption tabular-nums text-muted lg:hidden">{channel.number}</span>
              <span className="text-title leading-none lg:text-body lg:font-bold">{channel.label}</span>
              <span className="text-caption text-muted lg:hidden">{channel.tagline}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
    </>
  )
}
