import type { Ref } from 'react'

type SearchFieldProps = {
  ref: Ref<HTMLInputElement>
  value: string
  onChange: (value: string) => void
  label: string
  placeholder: string
  shortcut: string
  className?: string
}

export function SearchField({ ref, value, onChange, label, placeholder, shortcut, className = '' }: SearchFieldProps) {
  return (
    <div
      className={`flex h-10 items-center gap-2 rounded-full border border-border bg-surface pr-2 pl-4 transition-colors focus-within:border-active ${className}`}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-4 shrink-0 fill-none stroke-muted stroke-2">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" strokeLinecap="round" />
      </svg>
      <input
        ref={ref}
        type="text"
        role="searchbox"
        inputMode="search"
        enterKeyHint="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            onChange('')
          }
        }}
        aria-label={label}
        aria-keyshortcuts={shortcut}
        placeholder={placeholder}
        maxLength={100}
        className="min-w-0 flex-1 bg-transparent text-caption focus:outline-none"
      />
      {value && (
        <button
          type="button"
          aria-label="검색어 지우기"
          onClick={(event) => {
            onChange('')
            event.currentTarget.parentElement?.querySelector('input')?.focus()
          }}
          className="flex size-6 shrink-0 items-center justify-center rounded-full text-body leading-none text-muted hover:bg-active-soft hover:text-active"
        >
          ×
        </button>
      )}
    </div>
  )
}
