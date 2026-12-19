'use client'

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { animate } from 'animejs/animation'
import { cubicBezier } from 'animejs/easings/cubic-bezier'
import { CHANNELS, FULL_BLEED_SIZES, VIEWPORT_WINDOW, channelForKey, type Channel } from '@/lib/channels'
import {
  clipFromRect,
  expandedRing,
  frameRadius,
  radiusFromClip,
  shouldIntercept,
  type FrameSnapshot,
} from '@/lib/channel-transition'
import { usePrefersReducedMotion } from '@/lib/motion/use-prefers-reduced-motion'
import { useChannelTransition } from './channel-transition'
import { FRAME_BAND, GLASS_SHAPE, GLASS_SHEEN, VEIL_DIM, VEIL_LINE, VEIL_LINES } from './channel-veil'

const ENTRY_DURATION_MS = 1300
const ENTRY_EASE = cubicBezier(0.25, 0.4, 0.1, 1)
const REVEAL_FROM = 'inset(100% 0px 0px 0px)'
const REVEAL_TO = 'inset(0% 0px 0px 0px)'
const DESKTOP_QUERY = '(min-width: 64rem)'
const ENTRY_STAGGER_MS = 120
const LINE_DELAY_BASE_MS = 250
const LINE_DELAY_STEP_MS = 130
const ARCH_SIZING_ATTRIBUTE = 'data-arch-sizing'
const ARCH_READY_ATTRIBUTE = 'data-arch-ready'

const REVEAL_SHAPE = 'absolute inset-0 [clip-path:inset(100%_0_0_0)] motion-reduce:[clip-path:none]'
const FRAME_SHAPE =
  'mirror-frame not-data-[arch-ready]:invisible data-[arch-sizing]:transition-none hover:[--frame-radius:0px] group-focus-visible/panel:[--frame-radius:0px]'
const REVEAL_ON_HOVER =
  'group-hover/frame:opacity-100 group-focus-visible/panel:opacity-100 touch:opacity-100'
const LINE_REVEAL =
  'block translate-y-full transition-transform duration-[1100ms] ease-soft group-hover/frame:translate-y-0 group-hover/frame:[transition-delay:var(--line-delay)] group-focus-visible/panel:translate-y-0 group-focus-visible/panel:[transition-delay:var(--line-delay)] touch:translate-y-0'

function isStacked() {
  return !window.matchMedia(DESKTOP_QUERY).matches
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
  if (!glass || !viewportBox || !dim) return null
  const frameRect = frame.getBoundingClientRect()
  const windowRect = viewportBox.getBoundingClientRect()
  const ring = glass.getBoundingClientRect().left - frameRect.left
  const radius = radiusFromClip(getComputedStyle(frame).clipPath, frameRadius(frameRect, isStacked()))
  return {
    from: clipFromRect(frameRect, windowRect, radius),
    ring,
    ringEnd: expandedRing(frameRect, windowRect, ring),
    dim: Number(getComputedStyle(dim).opacity),
    lineTranslates: Array.from(frame.querySelectorAll('[data-veil-line]'), (line) => getComputedStyle(line).translate),
  }
}

export function ChannelDeck() {
  const router = useRouter()
  const deckRef = useRef<HTMLUListElement>(null)
  const reduced = usePrefersReducedMotion()
  const { depart } = useChannelTransition()
  const [entering, setEntering] = useState(true)
  const locked = entering && !reduced

  const departFrom = (channel: Channel) => {
    if (locked) return
    const frame = deckRef.current?.children[CHANNELS.indexOf(channel)]?.querySelector<HTMLElement>('[data-frame]')
    const snapshot = frame ? snapshotFrame(frame) : null
    if (!snapshot) return router.push(channel.href)
    depart(channel, snapshot)
  }

  const onPanelClick = (event: MouseEvent, channel: Channel) => {
    if (!shouldIntercept(event.nativeEvent)) return
    event.preventDefault()
    departFrom(channel)
  }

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
    const animations = reveals.map((reveal, index) => {
      const last = index === reveals.length - 1
      return animate(reveal, {
        clipPath: [REVEAL_FROM, REVEAL_TO],
        delay: index * ENTRY_STAGGER_MS,
        duration: ENTRY_DURATION_MS,
        ease: ENTRY_EASE,
        onComplete: () => {
          reveal.style.clipPath = 'none'
          if (last) setEntering(false)
        },
      })
    })
    return () => {
      animations.forEach((animation) => animation.revert())
    }
  }, [reduced])

  return (
    <ul ref={deckRef} className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row lg:gap-6">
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
                        sizes={FULL_BLEED_SIZES}
                        className="object-cover"
                        style={{ objectPosition: channel.bannerPosition }}
                      />
                    </div>
                    <span
                      aria-hidden
                      data-veil-dim
                      className={`${VEIL_DIM} opacity-0 transition-opacity duration-[1100ms] ease-soft ${REVEAL_ON_HOVER}`}
                    />
                    <div className={VEIL_LINES}>
                      {channel.lines.map((line, index) => (
                        <span key={line} className={VEIL_LINE}>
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
            <div className="flex items-baseline gap-3 px-1">
              <span className="text-caption tabular-nums text-muted">{channel.number}</span>
              <span className="text-title leading-none">{channel.label}</span>
              <span className="text-caption text-muted">{channel.tagline}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
