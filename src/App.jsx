import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { MantisAPI } from './api/mantisClient'
import { DEFAULT_STATUSES, DEMO_ISSUES, DEMO_PROJECTS } from './api/constants'
import { parseStatusEnum } from './utils/helpers'
import { loadConfig, saveConfig, clearConfig, loadPrefs, savePrefs } from './store/configStore'

import ConfigScreen from './components/Setup/ConfigScreen'
import Header from './components/Layout/Header'
import Toast from './components/Layout/Toast'
import FilterBar from './components/Filters/FilterBar'
import KanbanBoard from './components/Board/KanbanBoard'
import IssueModal from './components/Detail/IssueModal'

export default function App() {
  // ---- State ----
  const prefs = loadPrefs()

  const [config, setConfig] = useState(() => loadConfig())
  const [issues, setIssues] = useState([])
  const [statuses, setStatuses] = useState(DEFAULT_STATUSES)
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [demoMode, setDemoMode] = useState(false)
  const [connected, setConnected] = useState(false)

  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedProject, setSelectedProject] = useState('all')
  const [selectedHandler, setSelectedHandler] = useState('all')
  const [selectedPriority, setSelectedPriority] = useState('all')
  const [showFilters, setShowFilters] = useState(prefs.showFilters ?? true)
  const [hiddenColumns, setHiddenColumns] = useState(new Set(prefs.hiddenColumns || []))

  // UI
  const [selectedIssue, setSelectedIssue] = useState(null)
  const [darkMode, setDarkMode] = useState(prefs.darkMode ?? true)
  const [toast, setToast] = useState(null)

  const apiRef = useRef(null)
  const refreshIntervalRef = useRef(null)

  // ---- Dark mode class ----
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  // ---- Persist preferences ----
  useEffect(() => {
    savePrefs({
      darkMode,
      hiddenColumns: [...hiddenColumns],
      showFilters,
    })
  }, [darkMode, hiddenColumns, showFilters])

  // ---- Toast helper ----
  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type, id: Date.now() })
    setTimeout(() => setToast(null), 4000)
  }, [])

  // ---- Auto-refresh every 2 minutes ----
  useEffect(() => {
    if (connected && !demoMode) {
      refreshIntervalRef.current = setInterval(() => {
        refreshData(true) // silent refresh
      }, 120000)
    }
    return () => {
      if (refreshIntervalRef.current) clearInterval(refreshIntervalRef.current)
    }
  }, [connected, demoMode])

  // ---- Load demo ----
  const loadDemo = useCallback(() => {
    setDemoMode(true)
    setConnected(true)
    setIssues(DEMO_ISSUES)
    setStatuses(DEFAULT_STATUSES)
    setProjects(DEMO_PROJECTS)
    showToast('Modo demonstração ativado', 'info')
  }, [showToast])

  // ---- Connect to Mantis ----
  const connect = useCallback(async (url, token) => {
    setLoading(true)
    setError(null)
    try {
      const isDev = import.meta.env.DEV
      const api = new MantisAPI(url, token, isDev)
      apiRef.current = api

      // Test connection by fetching projects
      const projs = await api.getProjects()
      setProjects(projs)

      // Try to load custom statuses
      try {
        const configData = await api.getStatuses()
        if (configData?.configs) {
          const statusStr = configData.configs.find(c => c.option === 'status_enum_string')
          const colorObj = configData.configs.find(c => c.option === 'status_colors')
          const parsed = parseStatusEnum(
            statusStr?.value,
            colorObj?.value || {}
          )
          if (parsed) setStatuses(parsed)
        }
      } catch (e) {
        console.warn('Could not load custom statuses, using defaults:', e.message)
      }

      // Load all issues with progress
      const allIssues = await api.getAllIssues({}, (progress) => {
        // Could show progress indicator here
      })
      setIssues(allIssues)

      // Save config for next time
      const cfg = { url, token }
      setConfig(cfg)
      saveConfig(cfg)
      setDemoMode(false)
      setConnected(true)
      showToast(`Conectado! ${allIssues.length} chamados carregados`, 'success')
    } catch (e) {
      setError(e.message)
      showToast('Falha na conexão: ' + e.message, 'error')
    } finally {
      setLoading(false)
    }
  }, [showToast])

  // ---- Auto-connect if config exists ----
  useEffect(() => {
    if (config && !connected && !demoMode) {
      connect(config.url, config.token)
    }
  }, []) // intentionally run only once on mount

  // ---- Refresh data ----
  const refreshData = useCallback(async (silent = false) => {
    if (!apiRef.current || demoMode) return
    if (!silent) setLoading(true)
    try {
      const allIssues = await apiRef.current.getAllIssues()
      setIssues(allIssues)
      if (!silent) showToast(`Atualizado: ${allIssues.length} chamados`, 'success')
    } catch (e) {
      if (!silent) showToast('Erro ao atualizar: ' + e.message, 'error')
    } finally {
      if (!silent) setLoading(false)
    }
  }, [demoMode, showToast])

  // ---- Move issue (optimistic update) ----
  const moveIssue = useCallback(async (issueId, newStatus) => {
    const issue = issues.find(i => i.id === issueId)
    if (!issue || issue.status?.id === newStatus.id) return

    const oldStatus = { ...issue.status }

    // Optimistic update
    setIssues(prev =>
      prev.map(i => (i.id === issueId ? { ...i, status: newStatus } : i))
    )

    // Also update selectedIssue if it's the one being moved
    setSelectedIssue(prev =>
      prev?.id === issueId ? { ...prev, status: newStatus } : prev
    )

    if (!demoMode && apiRef.current) {
      try {
        await apiRef.current.updateIssueStatus(issueId, { id: newStatus.id })
        showToast(`#${issueId} → ${newStatus.label || newStatus.name}`, 'success')
      } catch (e) {
        // Rollback
        setIssues(prev =>
          prev.map(i => (i.id === issueId ? { ...i, status: oldStatus } : i))
        )
        showToast(`Erro ao mover #${issueId}: ${e.message}`, 'error')
      }
    } else {
      showToast(`#${issueId} → ${newStatus.label || newStatus.name} (demo)`, 'success')
    }
  }, [issues, demoMode, showToast])

  // ---- Disconnect ----
  const disconnect = useCallback(() => {
    setConfig(null)
    setConnected(false)
    setDemoMode(false)
    setIssues([])
    setProjects([])
    setStatuses(DEFAULT_STATUSES)
    setError(null)
    apiRef.current = null
    clearConfig()
    if (refreshIntervalRef.current) clearInterval(refreshIntervalRef.current)
  }, [])

  // ---- Filtered issues ----
  const filteredIssues = useMemo(() => {
    return issues.filter(issue => {
      if (searchTerm) {
        const term = searchTerm.toLowerCase()
        const matchId = String(issue.id).includes(term)
        const matchSummary = issue.summary?.toLowerCase().includes(term)
        const matchHandler = issue.handler?.name?.toLowerCase().includes(term)
        const matchReporter = issue.reporter?.name?.toLowerCase().includes(term)
        if (!matchId && !matchSummary && !matchHandler && !matchReporter) return false
      }
      if (selectedProject !== 'all' && String(issue.project?.id) !== selectedProject) return false
      if (selectedHandler !== 'all') {
        if (selectedHandler === 'unassigned' && issue.handler) return false
        if (selectedHandler !== 'unassigned' && issue.handler?.name !== selectedHandler) return false
      }
      if (selectedPriority !== 'all' && String(issue.priority?.id) !== selectedPriority) return false
      return true
    })
  }, [issues, searchTerm, selectedProject, selectedHandler, selectedPriority])

  // ---- Unique handlers ----
  const handlers = useMemo(() => {
    const set = new Set()
    issues.forEach(i => {
      if (i.handler?.name) set.add(i.handler.name)
    })
    return [...set].sort()
  }, [issues])

  // ---- Render ----

  // Not connected: show config screen
  if (!connected) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <ConfigScreen
          onConnect={connect}
          onDemo={loadDemo}
          loading={loading}
          error={error}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />
      </div>
    )
  }

  // Connected: show Kanban
  return (
    <div className={`${darkMode ? 'dark' : ''} h-screen flex flex-col overflow-hidden 
      bg-gray-100 dark:bg-[#0f1117] text-gray-900 dark:text-gray-100 font-sans`}>
      
      <Header
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        showFilters={showFilters}
        setShowFilters={setShowFilters}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        loading={loading}
        demoMode={demoMode}
        totalCount={filteredIssues.length}
        onRefresh={() => refreshData(false)}
        onDisconnect={disconnect}
      />

      {showFilters && (
        <FilterBar
          projects={projects}
          handlers={handlers}
          statuses={statuses}
          selectedProject={selectedProject}
          setSelectedProject={setSelectedProject}
          selectedHandler={selectedHandler}
          setSelectedHandler={setSelectedHandler}
          selectedPriority={selectedPriority}
          setSelectedPriority={setSelectedPriority}
          hiddenColumns={hiddenColumns}
          setHiddenColumns={setHiddenColumns}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />
      )}

      <KanbanBoard
        statuses={statuses}
        issues={filteredIssues}
        hiddenColumns={hiddenColumns}
        onMoveIssue={moveIssue}
        onSelectIssue={setSelectedIssue}
      />

      {selectedIssue && (
        <IssueModal
          issue={selectedIssue}
          statuses={statuses}
          onClose={() => setSelectedIssue(null)}
          onMoveIssue={moveIssue}
          demoMode={demoMode}
          api={apiRef.current}
          showToast={showToast}
          mantisUrl={config?.url}
        />
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}
