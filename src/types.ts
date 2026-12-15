export type ProjectStatus = 'in-progress' | 'done' | 'paid'

export interface Client {
  id: string
  name: string
  company?: string
  email?: string
  phone?: string
  createdAt: string
}

export interface Project {
  id: string
  title: string
  clientId: string
  /** Amount in EGP. Stored as a number so totals never go through string maths. */
  amount: number
  status: ProjectStatus
  /** ISO date (yyyy-mm-dd) the work started. */
  startDate: string
  /** ISO date the work is due, if there is one. */
  dueDate?: string
  /** ISO date the client paid. Only set when status is "paid". */
  paidAt?: string
  notes?: string
  createdAt: string
}

export interface AppData {
  clients: Client[]
  projects: Project[]
}
