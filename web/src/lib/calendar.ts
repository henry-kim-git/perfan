export type CalendarDay = { date: string; day: number; inMonth: boolean }

const GRID_SIZE = 42

const pad = (value: number) => String(value).padStart(2, '0')

function toIso(date: Date) {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}

function parseIso(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return { year, month, day }
}

function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

export function monthGrid(year: number, month: number): CalendarDay[] {
  const first = new Date(Date.UTC(year, month - 1, 1))
  const start = Date.UTC(year, month - 1, 1 - first.getUTCDay())
  return Array.from({ length: GRID_SIZE }, (_, index) => {
    const date = new Date(start + index * 86_400_000)
    return { date: toIso(date), day: date.getUTCDate(), inMonth: date.getUTCMonth() === month - 1 }
  })
}

export function shiftMonth(year: number, month: number, delta: number) {
  const index = year * 12 + (month - 1) + delta
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}

export function shiftDate(iso: string, days: number, months = 0) {
  const { year, month, day } = parseIso(iso)
  const target = shiftMonth(year, month, months)
  const clamped = Math.min(day, daysInMonth(target.year, target.month))
  return toIso(new Date(Date.UTC(target.year, target.month - 1, clamped + days)))
}

export function formatDisplayDate(iso: string) {
  return iso.replaceAll('-', '.')
}
