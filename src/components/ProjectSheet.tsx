import { useEffect, useState, type FormEvent } from 'react'
import { todayISO } from '../lib/format'
import { uid } from '../lib/data'
import type { Client, Project, ProjectStatus } from '../types'
import Sheet from './Sheet'

interface ProjectSheetProps {
  open: boolean
  project?: Project
  clients: Client[]
  onClose: () => void
  onSave: (project: Project) => void
  onDelete: (id: string) => void
  onCreateClient: (name: string) => string
}

const STATUSES: ProjectStatus[] = ['in-progress', 'done', 'paid']
const STATUS_TEXT: Record<ProjectStatus, string> = {
  'in-progress': 'In progress',
  done: 'Done',
  paid: 'Paid',
}

const NEW_CLIENT = '__new__'

export default function ProjectSheet({
  open,
  project,
  clients,
  onClose,
  onSave,
  onDelete,
  onCreateClient,
}: ProjectSheetProps) {
  const [title, setTitle] = useState('')
  const [clientId, setClientId] = useState('')
  const [newClientName, setNewClientName] = useState('')
  const [amount, setAmount] = useState('')
  const [status, setStatus] = useState<ProjectStatus>('in-progress')
  const [startDate, setStartDate] = useState(todayISO())
  const [dueDate, setDueDate] = useState('')
  const [paidAt, setPaidAt] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  useEffect(() => {
    if (!open) return
    setTitle(project?.title ?? '')
    setClientId(project?.clientId ?? clients[0]?.id ?? NEW_CLIENT)
    setNewClientName('')
    setAmount(project ? String(project.amount) : '')
    setStatus(project?.status ?? 'in-progress')
    setStartDate(project?.startDate ?? todayISO())
    setDueDate(project?.dueDate ?? '')
    setPaidAt(project?.paidAt ?? '')
    setNotes(project?.notes ?? '')
    setError('')
    setConfirmingDelete(false)
  }, [open, project, clients])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const cleanTitle = title.trim()
    const parsedAmount = Number(amount)

    if (!cleanTitle) {
      setError('Give the project a name.')
      return
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Enter the amount you are charging, in EGP.')
      return
    }

    let resolvedClientId = clientId
    if (clientId === NEW_CLIENT) {
      const name = newClientName.trim()
      if (!name) {
        setError('Type the new client name, or pick an existing client.')
        return
      }
      resolvedClientId = onCreateClient(name)
    }
    if (!resolvedClientId) {
      setError('Pick a client for this project.')
      return
    }

    onSave({
      id: project?.id ?? uid('pr'),
      title: cleanTitle,
      clientId: resolvedClientId,
      amount: Math.round(parsedAmount),
      status,
      startDate: startDate || todayISO(),
      dueDate: dueDate || undefined,
      paidAt: status === 'paid' ? paidAt || todayISO() : undefined,
      notes: notes.trim() || undefined,
      createdAt: project?.createdAt ?? new Date().toISOString(),
    })
  }

  return (
    <Sheet title={project ? 'Edit project' : 'New project'} open={open} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span className="field__label">Project name</span>
          <input
            className="input"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Flower shop landing page"
            autoFocus
          />
        </label>

        <label className="field">
          <span className="field__label">Client</span>
          <select
            className="input"
            value={clientId}
            onChange={(event) => setClientId(event.target.value)}
          >
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
                {client.company ? ` — ${client.company}` : ''}
              </option>
            ))}
            <option value={NEW_CLIENT}>+ Add a new client</option>
          </select>
        </label>

        {clientId === NEW_CLIENT && (
          <label className="field">
            <span className="field__label">New client name</span>
            <input
              className="input"
              value={newClientName}
              onChange={(event) => setNewClientName(event.target.value)}
              placeholder="Nour Hassan"
            />
          </label>
        )}

        <div className="field">
          <span className="field__label">Amount (EGP)</span>
          <input
            className="input"
            inputMode="numeric"
            value={amount}
            onChange={(event) => setAmount(event.target.value.replace(/[^\d.]/g, ''))}
            placeholder="9000"
          />
        </div>

        <div className="field">
          <span className="field__label">Status</span>
          <div className="segmented" role="group" aria-label="Status">
            {STATUSES.map((value) => (
              <button
                key={value}
                type="button"
                className={`segmented__item${status === value ? ' is-active' : ''}`}
                onClick={() => {
                  setStatus(value)
                  if (value === 'paid' && !paidAt) setPaidAt(todayISO())
                }}
              >
                {STATUS_TEXT[value]}
              </button>
            ))}
          </div>
        </div>

        <div className="field-row">
          <label className="field">
            <span className="field__label">Started</span>
            <input
              className="input"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </label>
          <label className="field">
            <span className="field__label">Due</span>
            <input
              className="input"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />
          </label>
        </div>

        {status === 'paid' && (
          <label className="field">
            <span className="field__label">Paid on</span>
            <input
              className="input"
              type="date"
              value={paidAt}
              onChange={(event) => setPaidAt(event.target.value)}
            />
          </label>
        )}

        <label className="field">
          <span className="field__label">
            Notes <span className="field__hint">optional</span>
          </span>
          <textarea
            className="input input--area"
            rows={3}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Scope, revisions, anything worth remembering."
          />
        </label>

        {error && <p className="form__error">{error}</p>}

        <div className="form__actions">
          <button type="submit" className="btn btn--primary btn--wide">
            {project ? 'Save changes' : 'Add project'}
          </button>

          {project && (
            <button
              type="button"
              className={`btn btn--ghost btn--danger${confirmingDelete ? ' is-confirming' : ''}`}
              onClick={() => {
                if (confirmingDelete) onDelete(project.id)
                else setConfirmingDelete(true)
              }}
            >
              {confirmingDelete ? 'Tap again to delete' : 'Delete project'}
            </button>
          )}
        </div>
      </form>
    </Sheet>
  )
}
