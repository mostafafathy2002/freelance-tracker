import { daysBetween, monthKey, todayISO } from './format'
import type { Project } from '../types'

/** Projects the client has actually paid for in the given month ("2026-12"). */
export function paidInMonth(projects: Project[], month: string): Project[] {
  return projects.filter(
    (project) => project.status === 'paid' && project.paidAt && monthKey(project.paidAt) === month,
  )
}

/** Everything invoiced but not paid yet: in progress plus finished work. */
export function outstandingTotal(projects: Project[]): number {
  return projects
    .filter((project) => project.status !== 'paid')
    .reduce((total, project) => total + project.amount, 0)
}

export function outstandingCount(projects: Project[]): number {
  return projects.filter((project) => project.status !== 'paid').length
}

export function totalPaid(projects: Project[]): number {
  return projects
    .filter((project) => project.status === 'paid')
    .reduce((total, project) => total + project.amount, 0)
}

/** Unpaid work whose due date has already passed. */
export function overdueProjects(projects: Project[], today = todayISO()): Project[] {
  return projects
    .filter(
      (project) =>
        project.status !== 'paid' && project.dueDate !== undefined && project.dueDate < today,
    )
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''))
}

export function overdueBy(project: Project, today = todayISO()): number {
  if (!project.dueDate) return 0
  return Math.max(0, daysBetween(project.dueDate, today))
}

/** Last six months of paid work, oldest first, for the small bar chart. */
export function paidByMonth(projects: Project[], months = 6): { key: string; total: number }[] {
  const today = new Date()
  const buckets: { key: string; total: number }[] = []
  for (let index = months - 1; index >= 0; index -= 1) {
    const date = new Date(today.getFullYear(), today.getMonth() - index, 1)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    buckets.push({
      key,
      total: paidInMonth(projects, key).reduce((sum, project) => sum + project.amount, 0),
    })
  }
  return buckets
}
