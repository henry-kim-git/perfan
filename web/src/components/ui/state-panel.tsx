import type { ReactNode } from 'react'

type StatePanelProps = { title: string; description?: string; children?: ReactNode; role?: 'alert' | 'status' }

export function StatePanel({ title, description, children, role = 'status' }: StatePanelProps) {
  return (
    <div
      role={role}
      className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-gutter py-16 text-center"
    >
      <p className="text-title font-semibold">{title}</p>
      {description && <p className="max-w-prose text-muted">{description}</p>}
      {children}
    </div>
  )
}

export function EmptyState({ message = '준비 중입니다.' }: { message?: string }) {
  return <StatePanel title={message} />
}

export function UnavailableState() {
  return <StatePanel role="alert" title="불러오지 못했습니다." description="잠시 후 다시 시도해 주세요." />
}
