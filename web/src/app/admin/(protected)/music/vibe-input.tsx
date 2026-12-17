'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { normalizeVibe, suggestVibes, type Vibe } from '@/lib/admin-music'

const VIBES_PATH = '/api/admin/music/vibes'
const UNFINISHED_MESSAGE = 'Enter로 바이브를 추가하거나 입력을 지워 주세요.'

export function VibeInput({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  const [vibes, setVibes] = useState<Vibe[]>([])
  const [loadFailed, setLoadFailed] = useState(false)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const id = useId()
  const listId = `${id}-list`

  const suggestions = suggestVibes(vibes, query, value)
  const typed = normalizeVibe(query)
  const isNew = typed !== null && !value.includes(typed) && !suggestions.some(({ name }) => name === typed)
  const options = [
    ...suggestions.map(({ name, count }) => ({ name, label: `${name} (${count})` })),
    ...(isNew ? [{ name: typed, label: `새 바이브 추가: ${typed}` }] : []),
  ]
  const expanded = open && options.length > 0
  const highlighted = Math.min(active, options.length - 1)

  useEffect(() => {
    fetch(VIBES_PATH)
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then(setVibes)
      .catch(() => setLoadFailed(true))
  }, [])

  useEffect(() => {
    inputRef.current?.setCustomValidity(query.trim() ? UNFINISHED_MESSAGE : '')
  }, [query])

  function add(names: string[]) {
    onChange([...new Set([...value, ...names])])
  }

  function type(next: string) {
    const parts = next.split(',')
    const rest = parts.pop() ?? ''
    const finished = parts.flatMap((part) => normalizeVibe(part) ?? [])
    if (finished.length) add(finished)
    setQuery(rest)
    setOpen(true)
    setActive(0)
  }

  function select(name: string) {
    add([name])
    setQuery('')
    setActive(0)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'Enter') {
      event.preventDefault()
      if (expanded) select(options[highlighted].name)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      const step = event.key === 'ArrowDown' ? 1 : -1
      if (expanded) setActive((highlighted + step + options.length) % options.length)
    } else if (event.key === 'Escape') {
      setOpen(false)
    } else if (event.key === 'Backspace' && !query) {
      onChange(value.slice(0, -1))
    }
  }

  return (
    <div>
      <label htmlFor={id}>바이브(영문 소문자·숫자·하이픈)</label>{' '}
      {value.map((name) => (
        <span key={name}>
          {name}{' '}
          <button type="button" aria-label={`${name} 제거`} onClick={() => onChange(value.filter((item) => item !== name))}>
            ×
          </button>{' '}
        </span>
      ))}
      <input
        ref={inputRef}
        id={id}
        role="combobox"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-activedescendant={expanded ? `${listId}-${highlighted}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder="검색하거나 새로 입력"
        value={query}
        onChange={(event) => type(event.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      <ul id={listId} role="listbox" aria-label="바이브 후보" hidden={!expanded}>
        {options.map((option, index) => (
          <li
            key={option.name}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={index === highlighted}
            className={index === highlighted ? 'cursor-pointer font-bold' : 'cursor-pointer'}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => select(option.name)}
          >
            {option.label}
          </li>
        ))}
      </ul>
      {loadFailed && <p>기존 바이브를 불러오지 못했습니다. 새로 입력할 수는 있습니다.</p>}
    </div>
  )
}
