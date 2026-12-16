const REVEAL = 'group-hover:[--ring-progress:100%] group-focus-within:[--ring-progress:100%]'

export function RingIcon({ glyph, className = '' }: { glyph: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`relative grid size-9 shrink-0 sm:size-10 place-items-center rounded-full border border-border bg-bg text-fg transition-colors duration-500 group-hover:text-active group-focus-within:text-active motion-reduce:transition-none ${className}`}
    >
      {glyph}
      <span className={`ring-fill ${REVEAL}`} />
    </span>
  )
}
