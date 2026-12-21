const STAGGER_SECONDS = 0.02

export function FlipText({ text }: { text: string }) {
  const letters = [...text]
  return (
    <span className="relative block h-[1.3em] overflow-hidden leading-[1.3] will-change-transform" aria-label={text}>
      {[0, 1].map((row) => (
        <span
          key={row}
          aria-hidden="true"
          className={`block whitespace-pre ${row === 1 ? 'absolute inset-x-0 top-full text-(color:--nav-active)' : ''}`}
        >
          {letters.map((letter, index) => (
            <span
              key={index}
              className="inline-block transition-transform duration-500 ease-out-expo motion-reduce:transition-none group-hover:-translate-y-full group-focus-visible:-translate-y-full"
              style={{ transitionDelay: `${index * STAGGER_SECONDS}s` }}
            >
              {letter}
            </span>
          ))}
        </span>
      ))}
    </span>
  )
}
