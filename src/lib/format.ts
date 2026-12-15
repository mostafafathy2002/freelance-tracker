import type { ProjectStatus } from '../types'

const egp = new Intl.NumberFormat('en-EG', {
  style: 'currency',
  currency: 'EGP',
  maximumFractionDigits: 0,
})

/** 12500 -> "EGP 12,500" */
export function money(value: number): string {
  return egp.format(value)
}

/** 12500 -> "12,500" (no currency, for places that already say EGP) */
export function amount(value: number): string {
  return new Intl.NumberFormat('en-EG', { maximumFractionDigits: 0 }).format(value)
}

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  'in-progress': 'In progress',
  done: 'Done',
  paid: 'Paid',
}

export function todayISO(): string {
  const now = new Date()
  const offset = now.getTimezoneOffset() * 60_000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

/** "2026-12-04" -> "2026-12" */
export function monthKey(iso: string): string {
  return iso.slice(0, 7)
}

/** "2026-12" -> "December 2026" */
export function monthLabel(key: string): string {
  const [year, month] = key.split('-').map(Number)
  if (!year || !month) return key
  return new Date(year, month - 1, 1).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  })
}

/** "2026-12-04" -> "4 Dec 2026" */
export function shortDate(iso?: string): string {
  if (!iso) return ''
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return iso
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function daysBetween(fromISO: string, toISO: string): number {
  const from = new Date(`${fromISO}T00:00:00`).getTime()
  const to = new Date(`${toISO}T00:00:00`).getTime()
  return Math.round((to - from) / 86_400_000)
}
