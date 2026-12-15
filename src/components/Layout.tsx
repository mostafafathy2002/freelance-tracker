import type { ReactNode } from 'react'
import { BriefcaseIcon, GridIcon, PlusIcon, UsersIcon } from './Icons'

export type Tab = 'dashboard' | 'projects' | 'clients'

interface LayoutProps {
  tab: Tab
  onTabChange: (tab: Tab) => void
  onNewProject: () => void
  children: ReactNode
}

const TABS: { id: Tab; label: string; Icon: (props: { className?: string }) => JSX.Element }[] = [
  { id: 'dashboard', label: 'Overview', Icon: GridIcon },
  { id: 'projects', label: 'Projects', Icon: BriefcaseIcon },
  { id: 'clients', label: 'Clients', Icon: UsersIcon },
]

export default function Layout({ tab, onTabChange, onNewProject, children }: LayoutProps) {
  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__inner">
          <div className="brand">
            <span className="brand__mark" aria-hidden="true">
              F
            </span>
            <span className="brand__name">Freelance Tracker</span>
          </div>

          <nav className="tabs" aria-label="Sections">
            {TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className={`tabs__item${tab === id ? ' is-active' : ''}`}
                aria-current={tab === id ? 'page' : undefined}
                onClick={() => onTabChange(id)}
              >
                {label}
              </button>
            ))}
          </nav>

          <button type="button" className="btn btn--primary topbar__cta" onClick={onNewProject}>
            <PlusIcon className="btn__icon" />
            <span className="topbar__cta-label">New project</span>
          </button>
        </div>
      </header>

      <main className="content">{children}</main>

      <nav className="bottomnav" aria-label="Sections">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`bottomnav__item${tab === id ? ' is-active' : ''}`}
            aria-current={tab === id ? 'page' : undefined}
            onClick={() => onTabChange(id)}
          >
            <Icon className="bottomnav__icon" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
