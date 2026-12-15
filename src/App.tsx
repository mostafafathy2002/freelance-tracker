import { useCallback, useMemo, useState } from 'react'
import ClientSheet from './components/ClientSheet'
import Layout, { type Tab } from './components/Layout'
import ProjectSheet from './components/ProjectSheet'
import ClientsPage from './pages/ClientsPage'
import Dashboard from './pages/Dashboard'
import ProjectsPage from './pages/ProjectsPage'
import { useLocalStorage } from './hooks/useLocalStorage'
import { createSeedData, uid } from './lib/data'
import type { AppData, Client, Project } from './types'

const STORAGE_KEY = 'freelance-tracker:v1'

export default function App() {
  const [data, setData] = useLocalStorage<AppData>(STORAGE_KEY, createSeedData())
  const [tab, setTab] = useState<Tab>('dashboard')

  const [projectSheet, setProjectSheet] = useState<{ open: boolean; project?: Project }>({
    open: false,
  })
  const [clientSheet, setClientSheet] = useState<{ open: boolean; client?: Client }>({
    open: false,
  })

  const saveProject = useCallback(
    (project: Project) => {
      setData((current) => {
        const exists = current.projects.some((item) => item.id === project.id)
        return {
          ...current,
          projects: exists
            ? current.projects.map((item) => (item.id === project.id ? project : item))
            : [project, ...current.projects],
        }
      })
      setProjectSheet({ open: false })
    },
    [setData],
  )

  const deleteProject = useCallback(
    (id: string) => {
      setData((current) => ({
        ...current,
        projects: current.projects.filter((item) => item.id !== id),
      }))
      setProjectSheet({ open: false })
    },
    [setData],
  )

  const saveClient = useCallback(
    (client: Client) => {
      setData((current) => {
        const exists = current.clients.some((item) => item.id === client.id)
        return {
          ...current,
          clients: exists
            ? current.clients.map((item) => (item.id === client.id ? client : item))
            : [...current.clients, client],
        }
      })
      setClientSheet({ open: false })
    },
    [setData],
  )

  const deleteClient = useCallback(
    (id: string) => {
      setData((current) => ({
        ...current,
        clients: current.clients.filter((item) => item.id !== id),
      }))
      setClientSheet({ open: false })
    },
    [setData],
  )

  /** Used by the project form to create a client without leaving the form. */
  const createClient = useCallback(
    (name: string) => {
      const client: Client = { id: uid('cl'), name, createdAt: new Date().toISOString() }
      setData((current) => ({ ...current, clients: [...current.clients, client] }))
      return client.id
    },
    [setData],
  )

  const openNewProject = useCallback(() => setProjectSheet({ open: true }), [])
  const openProject = useCallback((project: Project) => setProjectSheet({ open: true, project }), [])
  const openNewClient = useCallback(() => setClientSheet({ open: true }), [])
  const openClient = useCallback((client: Client) => setClientSheet({ open: true, client }), [])

  const editingClientProjectCount = useMemo(() => {
    if (!clientSheet.client) return 0
    return data.projects.filter((project) => project.clientId === clientSheet.client?.id).length
  }, [clientSheet.client, data.projects])

  return (
    <Layout tab={tab} onTabChange={setTab} onNewProject={openNewProject}>
      {tab === 'dashboard' && (
        <Dashboard
          data={data}
          onEditProject={openProject}
          onSeeProjects={() => setTab('projects')}
        />
      )}

      {tab === 'projects' && (
        <ProjectsPage
          projects={data.projects}
          clients={data.clients}
          onEdit={openProject}
        />
      )}

      {tab === 'clients' && (
        <ClientsPage
          clients={data.clients}
          projects={data.projects}
          onEdit={openClient}
          onNew={openNewClient}
        />
      )}

      <ProjectSheet
        open={projectSheet.open}
        project={projectSheet.project}
        clients={data.clients}
        onClose={() => setProjectSheet({ open: false })}
        onSave={saveProject}
        onDelete={deleteProject}
        onCreateClient={createClient}
      />

      <ClientSheet
        open={clientSheet.open}
        client={clientSheet.client}
        projectCount={editingClientProjectCount}
        onClose={() => setClientSheet({ open: false })}
        onSave={saveClient}
        onDelete={deleteClient}
      />
    </Layout>
  )
}
