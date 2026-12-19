'use client'

import { useEffect, useRef, type CSSProperties, type MouseEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { animate } from 'animejs/animation'
import { stagger } from 'animejs/utils'
import { CHANNELS, channelForKey, type Channel } from '@/lib/channels'
import { archRadius, radiusFromClip, shouldIntercept } from '@/lib/channel-transition'
import { usePrefersReducedMotion } from '@/lib/motion/use-prefers-reduced-motion'
import { useChannelTransition } from './channel-transition'

const ENTRY_DURATION_MS = 1200
const ENTRY_STAGGER_MS = 140
const CAPTION_DELAY_MS = 500
const REVEAL_CLIP = 'inset(0% 0% 0% 0%)'
const REVEAL_CLIP_HIDDEN = 'inset(100% 0% 0% 0%)'
const LINE_DELAY_BASE_MS = 250
const LINE_DELAY_STEP_MS = 130

const FRAME_SHAPE =
  '[clip-path:inset(0_round_var(--arch,0px)_var(--arch,0px)_0_0)] transition-[clip-path] duration-[900ms] ease-soft hover:[clip-path:inset(0_round_0_0_0_0)] group-focus-visible/panel:[clip-path:inset(0_round_0_0_0_0)]'
const REVEAL_ON_HOVER =
  'group-hover/frame:opacity-100 group-focus-visible/panel:opacity-100 touch:opacity-100'
const LINE_REVEAL =
  'block translate-y-full transition-transform duration-[1100ms] ease-soft group-hover/frame:translate-y-0 group-hover/frame:[transition-delay:var(--line-delay)] group-focus-visible/panel:translate-y-0 group-focus-visible/panel:[transition-delay:var(--line-delay)] touch:translate-y-0'

export function ChannelDeck() {
  const router = useRouter()
  const deckRef = useRef<HTMLUListElement>(null)
  const reduced = usePrefersReducedMotion()
  const { depart } = useChannelTransition()

  const departFrom = (channel: Channel) => {
    const frame = deckRef.current?.children[CHANNELS.indexOf(channel)]?.querySelector<HTMLElement>('[data-frame]')
    if (!frame) return router.push(channel.href)
    const rect = frame.getBoundingClientRect()
    depart(channel, rect, radiusFromClip(getComputedStyle(frame).clipPath, archRadius(rect)))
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
    const deck = deckRef.current
    if (!deck) return
    const observer = new ResizeObserver((entries) => {
      entries.forEach(({ target, contentRect }) => {
        const radius = archRadius({ top: 0, left: 0, right: contentRect.width, bottom: contentRect.height })
        ;(target as HTMLElement).style.setProperty('--arch', `${radius}px`)
      })
    })
    deck.querySelectorAll('[data-frame]').forEach((frame) => observer.observe(frame))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const deck = deckRef.current
    if (!deck || reduced) return
    const frames = animate(deck.querySelectorAll('[data-reveal]'), {
      clipPath: [REVEAL_CLIP_HIDDEN, REVEAL_CLIP],
      delay: stagger(ENTRY_STAGGER_MS),
      duration: ENTRY_DURATION_MS,
      ease: 'outQuart',
    })
    const captions = animate(deck.querySelectorAll('[data-caption]'), {
      opacity: [0, 1],
      translateY: [16, 0],
      delay: stagger(ENTRY_STAGGER_MS, { start: CAPTION_DELAY_MS }),
      duration: ENTRY_DURATION_MS,
      ease: 'outQuart',
    })
    return () => {
      frames.revert()
      captions.revert()
    }
  }, [reduced])

  return (
    <ul ref={deckRef} className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row lg:gap-6">
      {CHANNELS.map((channel) => (
        <li
          key={channel.href}
          data-fade-on-leave
          className="min-h-0 flex-1"
        >
          <Link
            href={channel.href}
            onClick={(event) => onPanelClick(event, channel)}
            onMouseEnter={() => router.prefetch(channel.href)}
            className="group/panel flex h-full flex-col gap-2 outline-none lg:gap-4"
          >
            <div data-reveal className="relative min-h-0 flex-1">
            <div data-frame className={`group/frame relative size-full ${FRAME_SHAPE}`}>
              <div aria-hidden className="fixed left-0 top-0 h-dvh w-screen">
                <Image
                  src={channel.banner}
                  alt=""
                  fill
                  sizes="100vw"
                  className="object-cover"
                  style={{ objectPosition: channel.bannerPosition }}
                />
              </div>
              <span
                aria-hidden
                className={`pointer-events-none absolute inset-0 bg-linear-to-t from-ink/80 via-ink/20 to-transparent opacity-0 transition-opacity duration-[1100ms] ease-soft ${REVEAL_ON_HOVER}`}
              />
              <div className="absolute inset-x-0 bottom-0 hidden flex-col px-8 pb-8 text-white lg:flex">
                {channel.lines.map((line, index) => (
                  <span key={line} className="block overflow-hidden text-body">
                    <span
                      className={LINE_REVEAL}
                      style={{ '--line-delay': `${LINE_DELAY_BASE_MS + index * LINE_DELAY_STEP_MS}ms` } as CSSProperties}
                    >
                      {line}
                    </span>
                  </span>
                ))}
              </div>
            </div>
            </div>
            <div data-caption className="flex items-baseline gap-3 px-1">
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
