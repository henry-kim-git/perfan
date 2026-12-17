'use client'

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'

type Toast = { tone: 'success' | 'error'; message: string }

const TOAST_DURATION_MS = 3000

const LOOKS = {
  success: 'bg-active text-inverse',
  error: 'bg-score-bottom text-white',
}

const ToastContext = createContext<((toast: Toast) => void) | null>(null)

export function useToast() {
  const show = useContext(ToastContext)
  if (!show) {
    throw new Error('ToastProvider 안에서만 쓸 수 있습니다')
  }
  return show
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<(Toast & { id: number })[]>([])
  const nextId = useRef(0)

  const show = useCallback((toast: Toast) => {
    const id = nextId.current++
    setToasts((current) => [...current, { ...toast, id }])
    setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), TOAST_DURATION_MS)
  }, [])

  return (
    <ToastContext value={show}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex flex-col items-center gap-2 px-gutter">
        {toasts.map(({ id, tone, message }) => (
          <p
            key={id}
            role={tone === 'error' ? 'alert' : 'status'}
            className={`rounded-full px-5 py-2.5 text-caption font-medium shadow-xl transition duration-200 motion-reduce:transition-none starting:translate-y-2 starting:opacity-0 ${LOOKS[tone]}`}
          >
            {message}
          </p>
        ))}
      </div>
    </ToastContext>
  )
}
