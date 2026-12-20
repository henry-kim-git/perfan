export const VEIL_DIM = 'pointer-events-none absolute inset-0 bg-linear-to-t from-ink/80 via-ink/20 to-transparent'
export const VEIL_LINES = 'absolute inset-x-0 bottom-0 hidden flex-col px-8 pb-8 text-white lg:flex'
export const VEIL_LINE = 'block overflow-hidden text-body'
export const VEIL_TITLE_LINE = 'block overflow-hidden pb-2 text-title leading-tight font-bold'

export function veilLineClass(index: number) {
  return index === 0 ? VEIL_TITLE_LINE : VEIL_LINE
}
export const GLASS_SHEEN =
  'pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_35%,rgb(255_255_255/0.12)_45%,transparent_55%)]'
export const FRAME_BAND =
  'pointer-events-none absolute inset-[calc(var(--spacing-frame)_-_2px)] bg-linear-to-br from-gold/80 to-gold-light [clip-path:inset(0_round_var(--band-radius)_var(--band-radius)_0_0)]'
export const GLASS_SHAPE = 'absolute inset-frame [clip-path:inset(0_round_var(--glass-radius)_var(--glass-radius)_0_0)]'
