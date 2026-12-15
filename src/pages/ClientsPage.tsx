import { useMemo } from 'react'
import { PlusIcon } from '../components/Icons'
import { money } from '../lib/format'
import type { Client, Project } from '../types'

interface ClientsPageProps {
  clients: Client[]
  projects: Project[]
  onEdit: (client: Client) => void
  onNew: () => void
}

export default function ClientsPage({ clients, projects, onEdit, onNew }: ClientsPageProps) {
  const totals = useMemo(() => {
    const map = new Map<string, { billed: number; outstanding: number; count: number }>()
    for (const project of projects) {
      const entry = map.get(project.clientId) ?? { billed: 0, outstanding: 0, count: 0 }
      entry.billed += project.amount
      entry.count += 1
      if (project.status !== 'paid') entry.outstanding += project.amount
      map.set(project.clientId, entry)
    }
    return map
  }, [projects])

  return (
    <>
      <section className="page-head">
        <div>
          <p className="eyebrow">
            {clients.length} client{clients.length === 1 ? '' : 's'}
          </p>
          <h1 className="page-title">Clients</h1>
        </div>
        <button type="button" className="btn btn--primary page-head__cta" onClick={onNew}>
          <PlusIcon className="btn__icon" />
          <span>New client</span>
        </button>
      </section>

      {clients.length === 0 ? (
        <div className="empty-state">
          <p className="empty-state__title">No clients yet</p>
          <p className="empty-state__text">Add a client, then attach projects and amounts to them.</p>
          <button type="button" className="btn btn--primary" onClick={onNew}>
            Add the first client
          </button>
        </div>
      ) : (
        <div className="client-grid">
          {clients.map((client) => {
            const stats = totals.get(client.id) ?? { billed: 0, outstanding: 0, count: 0 }
            return (
              <button
                key={client.id}
                type="button"
                className="client"
                onClick={() => onEdit(client)}
              >
                <span className="client__head">
                  <span className="avatar" aria-hidden="true">
                    {client.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="client__names">
                    <span className="client__name">{client.name}</span>
                    {client.company && <span className="client__company">{client.company}</span>}
                  </span>
                </span>

                <span className="client__figures">
                  <span>
                    <span className="client__figure">{money(stats.billed)}</span>
                    <span className="client__figure-label">billed</span>
                  </span>
                  <span>
                    <span className="client__figure">{money(stats.outstanding)}</span>
                    <span className="client__figure-label">outstanding</span>
                  </span>
                  <span>
                    <span className="client__figure">{stats.count}</span>
                    <span className="client__figure-label">
                      project{stats.count === 1 ? '' : 's'}
                    </span>
                  </span>
                </span>

                {(client.email || client.phone) && (
                  <span className="client__contact">
                    {[client.email, client.phone].filter(Boolean).join(' · ')}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </>
  )
}
