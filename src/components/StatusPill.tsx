import { STATUS_LABEL } from '../lib/format'
import type { ProjectStatus } from '../types'

export default function StatusPill({ status }: { status: ProjectStatus }) {
  return <span className={`pill pill--${status}`}>{STATUS_LABEL[status]}</span>
}
