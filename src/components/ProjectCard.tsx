import { money, shortDate } from '../lib/format'
import type { Client, Project } from '../types'
import StatusPill from './StatusPill'

interface ProjectCardProps {
  project: Project
  client?: Client
  onEdit: (project: Project) => void
}

export default function ProjectCard({ project, client, onEdit }: ProjectCardProps) {
  const dateLine =
    project.status === 'paid' && project.paidAt
      ? `Paid ${shortDate(project.paidAt)}`
      : project.dueDate
        ? `Due ${shortDate(project.dueDate)}`
        : `Started ${shortDate(project.startDate)}`

  return (
    <button type="button" className="project" onClick={() => onEdit(project)}>
      <span className="project__body">
        <span className="project__title">{project.title}</span>
        <span className="project__meta">
          <span className="project__client">{client?.name ?? 'Unknown client'}</span>
          <span className="project__dot" aria-hidden="true" />
          <span>{dateLine}</span>
        </span>
      </span>
      <span className="project__side">
        <span className="project__amount">{money(project.amount)}</span>
        <StatusPill status={project.status} />
      </span>
    </button>
  )
}
