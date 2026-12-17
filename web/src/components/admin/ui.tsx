import type { ComponentProps, ReactNode } from 'react'

const BUTTON_VARIANTS = {
  primary: 'border-active bg-active text-inverse hover:opacity-85',
  secondary: 'border-border bg-surface hover:border-active hover:text-active',
  danger: 'border-score-bottom text-score-bottom hover:bg-score-bottom hover:text-white',
}

const BUTTON_SIZES = {
  sm: 'h-9 px-3.5 text-caption',
  md: 'h-11 px-5 text-body',
}

type ButtonLook = { variant?: keyof typeof BUTTON_VARIANTS; size?: keyof typeof BUTTON_SIZES }

export function buttonClass({ variant = 'secondary', size = 'md' }: ButtonLook = {}) {
  return `inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border font-medium whitespace-nowrap transition disabled:pointer-events-none disabled:opacity-40 ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]}`
}

export function Button({ variant, size, className = '', ...props }: ComponentProps<'button'> & ButtonLook) {
  return <button type="button" {...props} className={`${buttonClass({ variant, size })} ${className}`} />
}

export const inputClass =
  'w-full min-w-0 rounded-lg border border-border bg-white px-3 py-2 text-body transition-colors focus:border-active focus:outline-none'

export const cardClass = 'rounded-xl border border-border bg-surface'

export const stickyFilterClass =
  'sticky top-header z-30 -mx-gutter flex flex-col gap-3 pt-2 pb-3 before:absolute before:inset-y-0 before:left-1/2 before:-z-10 before:w-screen before:-translate-x-1/2 before:bg-bg md:mx-0'

export function Field({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <span className="text-caption font-medium text-muted">{label}</span>
      {children}
    </label>
  )
}

export function FormSection({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  return (
    <section className={`${cardClass} flex flex-col gap-4 p-4 sm:p-6`}>
      <h2 className="flex items-center gap-2.5 text-body font-bold">
        <span className="flex size-6 items-center justify-center rounded-full bg-active text-caption text-inverse">
          {step}
        </span>
        {title}
      </h2>
      {children}
    </section>
  )
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error'; children: ReactNode }) {
  const look =
    tone === 'error' ? 'border-score-bottom text-score-bottom' : 'border-active bg-active-soft text-active'
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-lg border px-3 py-2 text-caption ${look}`}>
      {children}
    </div>
  )
}

export function ViewLink({ href, disabled = false }: { href: string; disabled?: boolean }) {
  const className = buttonClass({ size: 'sm' })
  if (disabled) {
    return (
      <span aria-disabled className={`${className} pointer-events-none opacity-40`}>
        보기 ↗
      </span>
    )
  }
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      보기 ↗
    </a>
  )
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-title font-bold">{title}</h1>
      {children}
    </div>
  )
}

export function SaveBar({
  formId,
  pending,
  error,
  children,
}: {
  formId: string
  pending: boolean
  error: string | null
  children?: ReactNode
}) {
  return (
    <div className="sticky bottom-0 z-10 flex flex-col gap-2 border-t border-border bg-bg py-3">
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex items-center justify-end gap-3">
        {children}
        <span className="hidden text-caption text-muted sm:inline">Ctrl/⌘ + Enter</span>
        <Button type="submit" form={formId} variant="primary" disabled={pending} className="min-w-28">
          {pending ? '저장 중' : '저장'}
        </Button>
      </div>
    </div>
  )
}
