import { useMemo } from 'react'
import ProjectCard from '../components/ProjectCard'
import { AlertIcon, ArrowIcon, ClockIcon, UsersIcon, WalletIcon } from '../components/Icons'
import { money, monthKey, monthLabel, shortDate, todayISO } from '../lib/format'
import { overdueBy, overdueProjects, outstandingTotal, paidByMonth, paidInMonth } from '../lib/stats'
import type { AppData, Project } from '../types'

interface DashboardProps {
  data: AppData
  onEditProject: (project: Project) => void
  onSeeProjects: () => void
}

export default function Dashboard({ data, onEditProject, onSeeProjects }: DashboardProps) {
  const today = todayISO()
  const month = monthKey(today)

  const summary = useMemo(() => {
    const paid = paidInMonth(data.projects, month)
    return {
      paidThisMonth: paid.reduce((total, project) => total + project.amount, 0),
      paidCount: paid.length,
      outstanding: outstandingTotal(data.projects),
      inProgress: data.projects.filter((project) => project.status === 'in-progress').length,
      done: data.projects.filter((project) => project.status === 'done').length,
      overdue: overdueProjects(data.projects, today),
    }
  }, [data.projects, month, today])

  const recent = useMemo(
    () =>
      [...data.projects]
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 3),
    [data.projects],
  )

  const chart = useMemo(() => paidByMonth(data.projects, 6), [data.projects])
  const chartMax = Math.max(...chart.map((bucket) => bucket.total), 1)

  const clientsById = useMemo(
    () => new Map(data.clients.map((client) => [client.id, client])),
    [data.clients],
  )

  return (
    <>
      <section className="page-head">
        <div>
          <p className="eyebrow">{monthLabel(month)}</p>
          <h1 className="page-title">Overview</h1>
        </div>
      </section>

      <section className="stats" aria-label="Totals">
        <article className="stat">
          <span className="stat__icon stat__icon--green">
            <WalletIcon />
          </span>
          <span className="stat__label">Paid this month</span>
          <span className="stat__value">{money(summary.paidThisMonth)}</span>
          <span className="stat__foot">
            {summary.paidCount} project{summary.paidCount === 1 ? '' : 's'} paid
          </span>
        </article>

        <article className="stat">
          <span className="stat__icon stat__icon--amber">
            <ClockIcon />
          </span>
          <span className="stat__label">Outstanding</span>
          <span className="stat__value">{money(summary.outstanding)}</span>
          <span className="stat__foot">
            {summary.inProgress} in progress · {summary.done} waiting to be paid
          </span>
        </article>

        <article className="stat">
          <span className="stat__icon stat__icon--brand">
            <UsersIcon />
          </span>
          <span className="stat__label">Clients</span>
          <span className="stat__value">{data.clients.length}</span>
          <span className="stat__foot">
            {data.projects.length} project{data.projects.length === 1 ? '' : 's'} in total
          </span>
        </article>

        <article className={`stat${summary.overdue.length > 0 ? ' stat--alert' : ''}`}>
          <span className="stat__icon stat__icon--red">
            <AlertIcon />
          </span>
          <span className="stat__label">Overdue</span>
          <span className="stat__value">{summary.overdue.length}</span>
          <span className="stat__foot">
            {summary.overdue.length === 0 ? 'Nothing late' : 'Past the due date and unpaid'}
          </span>
        </article>
      </section>

      <section className="panel">
        <header className="panel__head">
          <h2 className="panel__title">Paid, last 6 months</h2>
        </header>
        <div className="chart">
          {chart.map((bucket) => (
            <div className="chart__col" key={bucket.key}>
              <div className="chart__bar-wrap">
                {bucket.total > 0 && (
                  <span className="chart__value">{Math.round(bucket.total / 100) / 10}k</span>
                )}
                <div
                  className={`chart__bar${bucket.key === month ? ' chart__bar--current' : ''}`}
                  style={{ height: `${Math.max((bucket.total / chartMax) * 100, bucket.total > 0 ? 6 : 2)}%` }}
                  title={`${monthLabel(bucket.key)}: ${money(bucket.total)}`}
                />
              </div>
              <span className="chart__label">{bucket.key.slice(5)}</span>
            </div>
          ))}
        </div>
      </section>

      {summary.overdue.length > 0 && (
        <section className="panel panel--alert">
          <header className="panel__head">
            <h2 className="panel__title">Needs attention</h2>
            <span className="panel__badge">{summary.overdue.length}</span>
          </header>
          <ul className="attention">
            {summary.overdue.slice(0, 3).map((project) => (
              <li key={project.id}>
                <button type="button" className="attention__row" onClick={() => onEditProject(project)}>
                  <span className="attention__text">
                    <span className="attention__title">{project.title}</span>
                    <span className="attention__meta">
                      {overdueBy(project, today)} days past due ({shortDate(project.dueDate)})
                    </span>
                  </span>
                  <span className="attention__amount">{money(project.amount)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="panel">
        <header className="panel__head">
          <h2 className="panel__title">Recent projects</h2>
          <button type="button" className="link-btn" onClick={onSeeProjects}>
            View all <ArrowIcon className="link-btn__icon" />
          </button>
        </header>
        {recent.length === 0 ? (
          <p className="empty">No projects yet. Add the first one to start tracking.</p>
        ) : (
          <div className="project-list">
            {recent.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                client={clientsById.get(project.clientId)}
                onEdit={onEditProject}
              />
            ))}
          </div>
        )}
      </section>
    </>
  )
}
