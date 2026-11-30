"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { CollaborationProject } from "./collaboration-types"
import { collaborationErrorMessage, collaborationFetch, isAbortError } from "./collaboration-utils"
import { CollaborationError, CollaborationLoading } from "./collaboration-ui"
import { CollaborationIdentityPanel } from "./collaboration-identity-panel"
import { CollaborationProjectsPanel } from "./collaboration-projects-panel"
import { CollaborationContributionsPanel } from "./collaboration-contributions-panel"
import { CollaborationGovernancePanel } from "./collaboration-governance-panel"
import { CollaborationEventsPanel } from "./collaboration-events-panel"
import { CollaborationGrantsPanel } from "./collaboration-grants-panel"

type TabId = "identity" | "projects" | "contributions" | "migrations" | "promotions" | "events" | "grants"

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "identity", label: "Identidad y CLA" },
  { id: "projects", label: "Proyectos" },
  { id: "contributions", label: "Contribuciones" },
  { id: "migrations", label: "Migraciones" },
  { id: "promotions", label: "Promociones" },
  { id: "events", label: "Eventos" },
  { id: "grants", label: "Concesiones" },
]

export function CollaborationConsole({
  userId,
  isAdmin,
  initialGithubStatus,
}: {
  userId: string
  isAdmin: boolean
  initialGithubStatus: string | null
}) {
  const [activeTab, setActiveTab] = useState<TabId>("identity")
  const [projects, setProjects] = useState<CollaborationProject[]>([])
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [projectsRevision, setProjectsRevision] = useState(0)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const loadProjects = useCallback(async (signal?: AbortSignal) => {
    setLoading(true)
    setError(null)
    try {
      const result = await collaborationFetch<{ projects: CollaborationProject[] }>("/api/v1/collaboration/projects", { signal })
      if (signal?.aborted) return
      setProjects(result.projects)
      setSelectedProjectId((current) => current && result.projects.some((project) => project.id === current) ? current : result.projects[0]?.id ?? null)
    } catch (loadError) {
      if (isAbortError(loadError)) return
      setError(collaborationErrorMessage(loadError, "No se pudieron consultar los proyectos de colaboración."))
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    void loadProjects(controller.signal)
    return () => controller.abort()
  }, [loadProjects, projectsRevision])

  function selectProject(projectId: string) {
    setSelectedProjectId(projectId)
  }

  function openContributions(projectId: string) {
    setSelectedProjectId(projectId)
    setActiveTab("contributions")
  }

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex = index
    if (event.key === "ArrowRight") nextIndex = (index + 1) % TABS.length
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + TABS.length) % TABS.length
    else if (event.key === "Home") nextIndex = 0
    else if (event.key === "End") nextIndex = TABS.length - 1
    else return
    event.preventDefault()
    setActiveTab(TABS[nextIndex].id)
    tabRefs.current[nextIndex]?.focus()
  }

  function renderPanel() {
    switch (activeTab) {
      case "identity":
        return <CollaborationIdentityPanel initialGithubStatus={initialGithubStatus} onChanged={() => setProjectsRevision((revision) => revision + 1)} />
      case "projects":
        return <CollaborationProjectsPanel projects={projects} selectedProjectId={selectedProjectId} onSelectProject={selectProject} onOpenContributions={openContributions} userId={userId} />
      case "contributions":
        return <CollaborationContributionsPanel projects={projects} selectedProjectId={selectedProjectId} onSelectProject={selectProject} isAdmin={isAdmin} userId={userId} />
      case "migrations":
        return <CollaborationGovernancePanel mode="migrations" projects={projects} selectedProjectId={selectedProjectId} onSelectProject={selectProject} />
      case "promotions":
        return <CollaborationGovernancePanel mode="promotions" projects={projects} selectedProjectId={selectedProjectId} onSelectProject={selectProject} />
      case "events":
        return <CollaborationEventsPanel projects={projects} selectedProjectId={selectedProjectId} onSelectProject={selectProject} isAdmin={isAdmin} />
      case "grants":
        return <CollaborationGrantsPanel isAdmin={isAdmin} projects={projects} selectedProjectId={selectedProjectId} onSelectProject={selectProject} />
    }
  }

  return <div className="collaboration-console">
    <header className="portal-page-heading">
      <p className="eyebrow">MARCO DE COLABORACIÓN TAMV</p>
      <h1>Consola de colaboración</h1>
      <p>Gobierna identidad, contribuciones, evidencia y concesiones sin confundir la interfaz con la autorización. Todas las decisiones sensibles se validan en la API.</p>
    </header>

    <div className="collaboration-tabs" role="tablist" aria-label="Secciones de colaboración">
      {TABS.map((tab, index) => <button
        key={tab.id}
        ref={(element) => { tabRefs.current[index] = element }}
        id={`collaboration-tab-${tab.id}`}
        type="button"
        role="tab"
        aria-selected={activeTab === tab.id}
        aria-controls={`collaboration-panel-${tab.id}`}
        tabIndex={activeTab === tab.id ? 0 : -1}
        className={`collaboration-tab${activeTab === tab.id ? " is-active" : ""}`}
        onClick={() => setActiveTab(tab.id)}
        onKeyDown={(event) => handleTabKeyDown(event, index)}
      >{tab.label}</button>)}
    </div>

    {loading && projects.length === 0 ? <CollaborationLoading label="Cargando proyectos de colaboración…" /> : error && projects.length === 0 ? <CollaborationError message={error} onRetry={() => setProjectsRevision((revision) => revision + 1)} /> : null}

    <div
      id={`collaboration-panel-${activeTab}`}
      role="tabpanel"
      aria-labelledby={`collaboration-tab-${activeTab}`}
      tabIndex={0}
      className="collaboration-tabpanel"
    >{renderPanel()}</div>
  </div>
}
