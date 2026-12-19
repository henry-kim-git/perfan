import type { CSSProperties } from 'react'
import Link from 'next/link'

const LOGO_TYPE = 'whitespace-nowrap text-[1.2rem] leading-none font-bold tracking-[0.045em] 3xl:text-[1.55rem]'
const EXPAND =
  'inline-grid shrink-0 grid-cols-[0fr] transition-[grid-template-columns] duration-500 ease-soft group-hover/logo:grid-cols-[1fr] group-focus-visible/logo:grid-cols-[1fr] motion-reduce:transition-none'
const LETTER =
  'inline-block translate-y-[70%] opacity-0 transition-[translate,opacity] duration-500 ease-soft group-hover/logo:translate-y-0 group-hover/logo:opacity-100 group-hover/logo:[transition-delay:var(--delay)] group-focus-visible/logo:translate-y-0 group-focus-visible/logo:opacity-100 group-focus-visible/logo:[transition-delay:var(--delay)] motion-reduce:transition-none'
const PLAN =
  'inline-flex shrink-0 text-active transition-[font-weight,letter-spacing] duration-500 ease-soft group-hover/logo:[font-weight:250] group-hover/logo:[letter-spacing:-0.01em] group-focus-visible/logo:[font-weight:250] group-focus-visible/logo:[letter-spacing:-0.01em] motion-reduce:transition-none'
const LETTER_STEP_MS = 45

function Unfold({ text, offset, plus = false }: { text: string; offset: number; plus?: boolean }) {
  return (
    <span aria-hidden className={EXPAND}>
      <span className="overflow-hidden">
        <span className={`inline-block ${plus ? 'px-[0.4em] font-light text-muted' : ''}`}>
          {[...text].map((letter, index) => (
            <span key={index} className={LETTER} style={{ '--delay': `${(offset + index) * LETTER_STEP_MS}ms` } as CSSProperties}>
              {letter}
            </span>
          ))}
        </span>
      </span>
    </span>
  )
}

export function LogoMark() {
  return (
    <Link href="/" aria-label="perfan 홈" className="group/logo relative col-start-2 block">
      <span aria-hidden className={`invisible block ${LOGO_TYPE}`}>
        PERFAN
      </span>
      <span aria-hidden className={`absolute inset-0 flex items-center justify-center ${LOGO_TYPE}`}>
        <span className="shrink-0">PERF</span>
        <Unfold text="ECT" offset={0} />
        <Unfold text="+" offset={3} plus />
        <span className={PLAN}>
          <Unfold text="PL" offset={4} />
          <span>AN</span>
        </span>
      </span>
    </Link>
  )
}
