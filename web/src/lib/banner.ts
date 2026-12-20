export const BANNER_MASK = 'linear-gradient(to bottom, black 65%, transparent 100%)'

const BANNER_HEIGHT =
  'h-[calc(clamp(7rem,min(26svh,34vw),18rem)+var(--spacing-header)+1px)]'

export const BANNER_PROBE = `pointer-events-none invisible absolute top-0 left-[calc(50%-50vw)] ${BANNER_HEIGHT} w-screen`

export const BANNER_BOX = `relative mx-[calc(50%-50vw)] -mt-[calc(2.5rem+var(--spacing-header)+1px)] flex ${BANNER_HEIGHT} w-screen flex-col justify-end`
