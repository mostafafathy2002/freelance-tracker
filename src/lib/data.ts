import type { AppData, Client, Project } from '../types'

export function uid(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`
}

function isoDaysAgo(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

function monthStartISO(monthsAgo: number, day: number): string {
  const now = new Date()
  const date = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day)
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 10)
}

/**
 * A few realistic rows so the app is not an empty screen on first open.
 * Everything here is editable and deletable like any other record.
 */
export function createSeedData(): AppData {
  const clients: Client[] = [
    {
      id: 'cl_flower',
      name: 'Nour Hassan',
      company: 'Bloom & Co.',
      email: 'nour@bloomandco.example',
      phone: '+20 100 000 0001',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'cl_dental',
      name: 'Dr. Karim Adel',
      company: 'Smile Dental Clinic',
      email: 'karim@smiledental.example',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'cl_gym',
      name: 'Hala Samir',
      company: 'Pulse Gym',
      phone: '+20 100 000 0003',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'cl_market',
      name: 'Omar Zaki',
      company: 'Zaki Market',
      createdAt: new Date().toISOString(),
    },
  ]

  const projects: Project[] = [
    {
      id: 'pr_flower_site',
      title: 'Flower shop landing page',
      clientId: 'cl_flower',
      amount: 9000,
      status: 'paid',
      startDate: monthStartISO(1, 4),
      dueDate: monthStartISO(1, 18),
      paidAt: monthStartISO(1, 21),
      notes: 'Five sections, Arabic and English, one round of revisions.',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'pr_dental_booking',
      title: 'Dental clinic booking page',
      clientId: 'cl_dental',
      amount: 12500,
      status: 'paid',
      startDate: monthStartISO(0, 2),
      dueDate: monthStartISO(0, 12),
      paidAt: monthStartISO(0, 14),
      notes: 'Booking form with WhatsApp handoff.',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'pr_gym_react',
      title: 'Gym membership dashboard (React)',
      clientId: 'cl_gym',
      amount: 18000,
      status: 'in-progress',
      startDate: isoDaysAgo(9),
      dueDate: isoDaysAgo(-12),
      notes: 'Member list, plans and a monthly revenue card.',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'pr_market_menu',
      title: 'Grocery menu rebuild',
      clientId: 'cl_market',
      amount: 6500,
      status: 'done',
      startDate: isoDaysAgo(26),
      dueDate: isoDaysAgo(4),
      notes: 'Delivered, invoice sent, waiting to be paid.',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'pr_flower_campaign',
      title: 'Valentine campaign page',
      clientId: 'cl_flower',
      amount: 4200,
      status: 'in-progress',
      startDate: isoDaysAgo(3),
      dueDate: isoDaysAgo(-20),
      createdAt: new Date().toISOString(),
    },
  ]

  return { clients, projects }
}
