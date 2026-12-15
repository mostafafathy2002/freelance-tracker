import { useEffect, useState, type FormEvent } from 'react'
import { uid } from '../lib/data'
import type { Client } from '../types'
import Sheet from './Sheet'

interface ClientSheetProps {
  open: boolean
  client?: Client
  projectCount: number
  onClose: () => void
  onSave: (client: Client) => void
  onDelete: (id: string) => void
}

export default function ClientSheet({
  open,
  client,
  projectCount,
  onClose,
  onSave,
  onDelete,
}: ClientSheetProps) {
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  useEffect(() => {
    if (!open) return
    setName(client?.name ?? '')
    setCompany(client?.company ?? '')
    setEmail(client?.email ?? '')
    setPhone(client?.phone ?? '')
    setError('')
    setConfirmingDelete(false)
  }, [open, client])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanName = name.trim()
    if (!cleanName) {
      setError('A client needs a name.')
      return
    }
    onSave({
      id: client?.id ?? uid('cl'),
      name: cleanName,
      company: company.trim() || undefined,
      email: email.trim() || undefined,
      phone: phone.trim() || undefined,
      createdAt: client?.createdAt ?? new Date().toISOString(),
    })
  }

  return (
    <Sheet title={client ? 'Edit client' : 'New client'} open={open} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span className="field__label">Name</span>
          <input
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nour Hassan"
            autoFocus
          />
        </label>

        <label className="field">
          <span className="field__label">
            Company <span className="field__hint">optional</span>
          </span>
          <input
            className="input"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            placeholder="Bloom & Co."
          />
        </label>

        <div className="field-row">
          <label className="field">
            <span className="field__label">
              Email <span className="field__hint">optional</span>
            </span>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nour@example.com"
            />
          </label>
          <label className="field">
            <span className="field__label">
              Phone <span className="field__hint">optional</span>
            </span>
            <input
              className="input"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+20 100 000 0000"
            />
          </label>
        </div>

        {error && <p className="form__error">{error}</p>}

        <div className="form__actions">
          <button type="submit" className="btn btn--primary btn--wide">
            {client ? 'Save changes' : 'Add client'}
          </button>

          {client && (
            <button
              type="button"
              className={`btn btn--ghost btn--danger${confirmingDelete ? ' is-confirming' : ''}`}
              onClick={() => {
                if (projectCount > 0) {
                  setError(
                    `This client still has ${projectCount} project${projectCount === 1 ? '' : 's'}. Move or delete those first.`,
                  )
                  return
                }
                if (confirmingDelete) onDelete(client.id)
                else setConfirmingDelete(true)
              }}
            >
              {confirmingDelete ? 'Tap again to delete' : 'Delete client'}
            </button>
          )}
        </div>
      </form>
    </Sheet>
  )
}
