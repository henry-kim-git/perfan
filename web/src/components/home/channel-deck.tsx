'use client'

import { useEffect, useRef, type MouseEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { animate } from 'animejs/animation'
import { stagger } from 'animejs/utils'
import { CHANNELS, channelForKey, type Channel } from '@/lib/channels'
import { shouldIntercept } from '@/lib/channel-transition'
import { usePrefersReducedMotion } from '@/lib/motion/use-prefers-reduced-motion'
import { useChannelTransition } from './channel-transition'

const ENTRY_DURATION_MS = 1100
const ENTRY_STAGGER_MS = 120
const PANEL_RADIUS_PX = 16

export function ChannelDeck() {
  const router = useRouter()
  const deckRef = useRef<HTMLUListElement>(null)
  const reduced = usePrefersReducedMotion()
  const { leaving, depart } = useChannelTransition()

  const departFrom = (channel: Channel) => {
    const panel = deckRef.current?.children[CHANNELS.indexOf(channel)]
    if (!panel) return router.push(channel.href)
    depart(channel, panel.getBoundingClientRect(), PANEL_RADIUS_PX)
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
    if (!deck || reduced) return
    const panels = deck.querySelectorAll('[data-panel]')
    const animation = animate(panels, {
      clipPath: ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'],
      delay: stagger(ENTRY_STAGGER_MS),
      duration: ENTRY_DURATION_MS,
      ease: 'outExpo',
    })
    return () => {
      animation.revert()
    }
  }, [reduced])

  return (
    <ul ref={deckRef} className="flex min-h-0 flex-1 flex-col gap-2 lg:flex-row lg:gap-3">
      {CHANNELS.map((channel) => (
        <li
          key={channel.href}
          data-panel
          className={`group/panel relative min-h-0 flex-1 overflow-hidden rounded-2xl transition-[flex-grow,opacity,scale] duration-700 ease-out-expo lg:hover:grow-[3] lg:focus-within:grow-[3] ${leaving && leaving !== channel ? 'scale-95 opacity-0' : ''}`}
        >
          <Link
            href={channel.href}
            onClick={(event) => onPanelClick(event, channel)}
            onMouseEnter={() => router.prefetch(channel.href)}
            className="absolute inset-0 flex flex-col justify-end gap-2 p-5 outline-none lg:p-8"
          >
            <Image
              src={channel.banner}
              alt=""
              fill
              sizes="(min-width: 64rem) 60vw, 100vw"
              className="object-cover transition-transform duration-700 ease-out-expo group-hover/panel:scale-105 group-focus-within/panel:scale-105"
              style={{ objectPosition: channel.bannerPosition }}
            />
            <span aria-hidden className="absolute inset-0 bg-ink/35 transition-colors duration-500 group-hover/panel:bg-ink/15 group-focus-within/panel:bg-ink/15" />
            <span className="relative text-caption tracking-widest text-white/80">CH {channel.number}</span>
            <span className="relative text-heading leading-none text-white">{channel.label}</span>
            <span className="relative text-body text-white/90 lg:hidden">{channel.tagline}</span>
            <span className="relative hidden max-w-prose overflow-hidden text-body text-white/90 opacity-0 transition-opacity duration-500 lg:block lg:max-h-0 lg:group-hover/panel:max-h-40 lg:group-hover/panel:opacity-100 lg:group-focus-within/panel:max-h-40 lg:group-focus-within/panel:opacity-100 touch:max-h-40 touch:opacity-100">
              <strong className="mb-1 block font-semibold">{channel.tagline}</strong>
              {channel.description}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
