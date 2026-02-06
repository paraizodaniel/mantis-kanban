/**
 * MantisAPI Client
 * 
 * Handles all communication with the MantisBT REST API.
 * Supports direct connection and proxy mode (for CORS).
 */
export class MantisAPI {
  constructor(baseUrl, token, useProxy = false) {
    this.baseUrl = baseUrl.replace(/\/+$/, '')
    this.token = token
    this.useProxy = useProxy
  }

  getApiUrl(endpoint) {
    if (this.useProxy) {
      // In proxy mode, requests go to /api/mantis/* and Vite proxies to Mantis
      return `/api/mantis${endpoint}`
    }
    return `${this.baseUrl}/api/rest${endpoint}`
  }

  async request(endpoint, options = {}) {
    const url = this.getApiUrl(endpoint)
    const headers = {
      'Authorization': this.token,
      'Content-Type': 'application/json',
      ...options.headers,
    }

    // In proxy mode, send the Mantis URL as custom header for dynamic routing
    if (this.useProxy) {
      headers['X-Mantis-Url'] = this.baseUrl
    }

    const res = await fetch(url, { ...options, headers })

    if (!res.ok) {
      let errorMsg = `HTTP ${res.status}`
      try {
        const text = await res.text()
        if (text) errorMsg += `: ${text.substring(0, 200)}`
      } catch (e) { /* ignore */ }
      throw new Error(errorMsg)
    }

    return res.json()
  }

  // ---- CONFIG ----

  async getStatuses() {
    const data = await this.request('/config?option[]=status_enum_string&option[]=status_colors')
    return data
  }

  // ---- PROJECTS ----

  async getProjects() {
    const data = await this.request('/projects')
    return data.projects || []
  }

  // ---- ISSUES ----

  async getIssues(params = {}) {
    const query = new URLSearchParams()
    if (params.project_id) query.set('project_id', params.project_id)
    if (params.page) query.set('page', params.page)
    if (params.page_size) query.set('page_size', params.page_size)
    if (params.filter_id) query.set('filter_id', params.filter_id)
    const qs = query.toString()
    const data = await this.request(`/issues${qs ? '?' + qs : ''}`)
    return data.issues || []
  }

  async getAllIssues(params = {}, onProgress = null) {
    let allIssues = []
    let page = 1
    const pageSize = 50
    let hasMore = true

    while (hasMore) {
      const issues = await this.getIssues({ ...params, page, page_size: pageSize })
      allIssues = [...allIssues, ...issues]

      if (onProgress) {
        onProgress({ loaded: allIssues.length, page })
      }

      hasMore = issues.length === pageSize
      page++

      // Safety limit: max 20 pages = 1000 issues
      if (page > 20) break
    }

    return allIssues
  }

  async getIssue(issueId) {
    const data = await this.request(`/issues/${issueId}`)
    return data.issues?.[0] || null
  }

  async updateIssueStatus(issueId, statusObj) {
    return this.request(`/issues/${issueId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: statusObj }),
    })
  }

  async updateIssue(issueId, fields) {
    return this.request(`/issues/${issueId}`, {
      method: 'PATCH',
      body: JSON.stringify(fields),
    })
  }

  // ---- NOTES ----

  async addNote(issueId, text) {
    return this.request(`/issues/${issueId}/notes`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    })
  }

  // ---- FILTERS ----

  async getFilters() {
    const data = await this.request('/filters')
    return data.filters || []
  }

  // ---- USERS ----

  async getMe() {
    const data = await this.request('/users/me')
    return data
  }

  // ---- CONNECTION TEST ----

  async testConnection() {
    // Try to fetch projects as a connection test
    const projects = await this.getProjects()
    return { success: true, projectCount: projects.length }
  }
}
