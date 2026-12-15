import { useEffect, useRef } from 'react'
import { animate } from 'animejs/animation'
import { usePrefersReducedMotion } from './use-prefers-reduced-motion'

const DEFAULT_DISTANCE_PX = 32
const DEFAULT_DURATION_MS = 900
const VISIBLE_RATIO = 0.15

type ScrollRevealOptions = { distance?: number; delay?: number; duration?: number }

export function useScrollReveal<T extends HTMLElement>({
  distance = DEFAULT_DISTANCE_PX,
  delay = 0,
  duration = DEFAULT_DURATION_MS,
}: ScrollRevealOptions = {}) {
  const ref = useRef<T>(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const element = ref.current
    if (!element || reduced) return
    element.style.opacity = '0'
    element.style.transform = `translateY(${distance}px)`
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        animate(element, { opacity: 1, translateY: [distance, 0], delay, duration, ease: 'outExpo' })
      },
      { threshold: VISIBLE_RATIO },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      element.style.opacity = ''
      element.style.transform = ''
    }
  }, [reduced, distance, delay, duration])

  return ref
}
