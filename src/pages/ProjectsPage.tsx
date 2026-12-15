import { useMemo, useState } from 'react'
import ProjectCard from '../components/ProjectCard'
import { SearchIcon } from '../components/Icons'
import { money } from '../lib/format'
import { outstandingTotal } from '../lib/stats'
import type { Client, Project, ProjectStatus } from '../types'

interface ProjectsPageProps {
  projects: Project[]
  clients: Client[]
  onEdit: (project: Project) => void
}

type StatusFilter = 'all' | ProjectStatus
type Sort = 'newest' | 'amount' | 'due'

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'in-progress', label: 'In progress' },
  { id: 'done', label: 'Done' },
  { id: 'paid', label: 'Paid' },
]

export default function ProjectsPage({ projects, clients, onEdit }: ProjectsPageProps) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [clientId, setClientId] = useState('all')
  const [sort, setSort] = useState<Sort>('newest')

  const clientsById = useMemo(() => new Map(clients.map((client) => [client.id, client])), [clients])

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const filtered = projects.filter((project) => {
      if (status !== 'all' && project.status !== status) return false
      if (clientId !== 'all' && project.clientId !== clientId) return false
      if (!needle) return true
      const clientName = clientsById.get(project.clientId)?.name ?? ''
      return (
        project.title.toLowerCase().includes(needle) ||
        clientName.toLowerCase().includes(needle) ||
        (project.notes ?? '').toLowerCase().includes(needle)
      )
    })

    return filtered.sort((a, b) => {
      if (sort === 'amount') return b.amount - a.amount
      if (sort === 'due') {
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return a.dueDate.localeCompare(b.dueDate)
      }
      return b.createdAt.localeCompare(a.createdAt)
    })
  }, [projects, status, clientId, query, sort, clientsById])

  const filteredOutstanding = outstandingTotal(visible)

  return (
    <>
      <section className="page-head">
        <div>
          <p className="eyebrow">
            {visible.length} project{visible.length === 1 ? '' : 's'}
          </p>
          <h1 className="page-title">Projects</h1>
        </div>
      </section>

      <section className="toolbar">
        <label className="search">
          <SearchIcon className="search__icon" />
          <input
            className="search__input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search projects or clients"
            aria-label="Search projects"
          />
        </label>

        <div className="chips" role="group" aria-label="Filter by status">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.id}
              type="button"
              className={`chip${status === filter.id ? ' is-active' : ''}`}
              aria-pressed={status === filter.id}
              onClick={() => setStatus(filter.id)}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="toolbar__row">
          <select
            className="input input--compact"
            value={clientId}
            onChange={(event) => setClientId(event.target.value)}
            aria-label="Filter by client"
          >
            <option value="all">All clients</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>

          <select
            className="input input--compact"
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            aria-label="Sort projects"
          >
            <option value="newest">Newest first</option>
            <option value="amount">Highest amount</option>
            <option value="due">Due soonest</option>
          </select>
        </div>
      </section>

      <p className="list-summary">
        Unpaid in this view: <strong>{money(filteredOutstanding)}</strong>
      </p>

      {visible.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state__title">Nothing matches these filters</p>
          <p className="empty-state__text">
            Try a different status or client, or clear the search box.
          </p>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              setQuery('')
              setStatus('all')
              setClientId('all')
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="project-list">
          {visible.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              client={clientsById.get(project.clientId)}
              onEdit={onEdit}
            />
          ))}
        </div>
      )}
    </>
  )
}
