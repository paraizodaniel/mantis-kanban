const STORAGE_KEY = 'mantis-kanban-config'

export function loadConfig() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

export function saveConfig(config) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
  } catch {
    // ignore
  }
}

export function clearConfig() {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}

const FILTERS_KEY = 'mantis-kanban-filters'

export function loadFilters() {
  try {
    const saved = localStorage.getItem(FILTERS_KEY)
    return saved ? JSON.parse(saved) : {}
  } catch {
    return {}
  }
}

export function saveFilters(filters) {
  try {
    localStorage.setItem(FILTERS_KEY, JSON.stringify(filters))
  } catch {
    // ignore
  }
}

const PREFS_KEY = 'mantis-kanban-prefs'

export function loadPrefs() {
  try {
    const saved = localStorage.getItem(PREFS_KEY)
    return saved ? JSON.parse(saved) : { darkMode: true, hiddenColumns: [], showFilters: true }
  } catch {
    return { darkMode: true, hiddenColumns: [], showFilters: true }
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    // ignore
  }
}
