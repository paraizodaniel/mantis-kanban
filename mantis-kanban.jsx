import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { Search, Filter, ChevronDown, ChevronRight, X, GripVertical, AlertCircle, CheckCircle2, Clock, User, Hash, Loader2, Settings, RefreshCw, ExternalLink, MessageSquare, Tag, ArrowUpRight, Zap, BarChart3, Eye, EyeOff, ChevronLeft, Moon, Sun, LogOut, Flag, Layers } from "lucide-react";

// ============================================================
// MANTIS API SERVICE
// ============================================================
class MantisAPI {
  constructor(baseUrl, token) {
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.token = token;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}/api/rest${endpoint}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        Authorization: this.token,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`API Error ${res.status}: ${text}`);
    }
    return res.json();
  }

  async getStatuses() {
    const data = await this.request("/config?option[]=status_enum_string&option[]=status_colors");
    return data;
  }

  async getProjects() {
    const data = await this.request("/projects");
    return data.projects || [];
  }

  async getIssues(params = {}) {
    const query = new URLSearchParams();
    if (params.project_id) query.set("project_id", params.project_id);
    if (params.page) query.set("page", params.page);
    if (params.page_size) query.set("page_size", params.page_size);
    if (params.filter_id) query.set("filter_id", params.filter_id);
    const qs = query.toString();
    const data = await this.request(`/issues${qs ? "?" + qs : ""}`);
    return data.issues || [];
  }

  async getAllIssues(params = {}) {
    let allIssues = [];
    let page = 1;
    const pageSize = 50;
    let hasMore = true;
    while (hasMore) {
      const issues = await this.getIssues({ ...params, page, page_size: pageSize });
      allIssues = [...allIssues, ...issues];
      hasMore = issues.length === pageSize;
      page++;
      if (page > 20) break; // safety limit
    }
    return allIssues;
  }

  async updateIssueStatus(issueId, statusObj) {
    return this.request(`/issues/${issueId}`, {
      method: "PATCH",
      body: JSON.stringify({ status: statusObj }),
    });
  }

  async getIssue(issueId) {
    const data = await this.request(`/issues/${issueId}`);
    return data.issues?.[0] || null;
  }

  async addNote(issueId, text) {
    return this.request(`/issues/${issueId}/notes`, {
      method: "POST",
      body: JSON.stringify({ text }),
    });
  }

  async getUserMe() {
    const data = await this.request("/users/me");
    return data;
  }
}

// ============================================================
// DEFAULT MANTIS STATUSES
// ============================================================
const DEFAULT_STATUSES = [
  { id: 10, name: "new", label: "Novo", color: "#fcbdbd" },
  { id: 20, name: "feedback", label: "Feedback", color: "#e3b7eb" },
  { id: 30, name: "acknowledged", label: "Reconhecido", color: "#ffcd85" },
  { id: 40, name: "confirmed", label: "Confirmado", color: "#fff494" },
  { id: 50, name: "assigned", label: "Atribuído", color: "#c2dfff" },
  { id: 80, name: "resolved", label: "Resolvido", color: "#d2f5b0" },
  { id: 90, name: "closed", label: "Fechado", color: "#c9ccc4" },
];

// ============================================================
// PRIORITY CONFIG
// ============================================================
const PRIORITY_CONFIG = {
  10: { label: "Nenhuma", color: "#94a3b8", icon: null },
  20: { label: "Baixa", color: "#22d3ee", icon: "↓" },
  30: { label: "Normal", color: "#a78bfa", icon: "—" },
  40: { label: "Alta", color: "#fb923c", icon: "↑" },
  50: { label: "Urgente", color: "#f43f5e", icon: "⇑" },
  60: { label: "Imediata", color: "#dc2626", icon: "⚡" },
};

// ============================================================
// SEVERITY CONFIG
// ============================================================
const SEVERITY_CONFIG = {
  10: { label: "Recurso", color: "#818cf8" },
  20: { label: "Trivial", color: "#94a3b8" },
  30: { label: "Texto", color: "#a78bfa" },
  40: { label: "Ajuste", color: "#38bdf8" },
  50: { label: "Menor", color: "#fbbf24" },
  60: { label: "Maior", color: "#fb923c" },
  70: { label: "Crash", color: "#f43f5e" },
  80: { label: "Blocker", color: "#dc2626" },
};

// ============================================================
// UTILITIES
// ============================================================
function getInitials(name) {
  if (!name) return "?";
  return name.split(/[\s._-]+/).map(w => w[0]?.toUpperCase()).filter(Boolean).slice(0, 2).join("");
}

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return "agora";
  if (diff < 3600) return `${Math.floor(diff / 60)}min`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d`;
  return date.toLocaleDateString("pt-BR");
}

function hashColor(str) {
  let hash = 0;
  for (let i = 0; i < (str || "").length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);
  return `hsl(${hue}, 55%, 55%)`;
}

// ============================================================
// DRAG & DROP CONTEXT (lightweight custom implementation)
// ============================================================
const DragContext = {
  current: null,
  listeners: new Set(),
  setDragging(item) {
    this.current = item;
    this.listeners.forEach(fn => fn(item));
  },
  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
};

// ============================================================
// DEMO DATA for preview
// ============================================================
const DEMO_ISSUES = [
  { id: 1042, summary: "Erro ao gerar relatório de vendas Q4", status: { id: 10, name: "new" }, priority: { id: 50, name: "urgent" }, severity: { id: 60, name: "major" }, reporter: { name: "carlos.silva" }, handler: { name: "daniel.dev" }, project: { name: "SAP-FI" }, category: { name: "Report" }, created_at: new Date(Date.now() - 3600000).toISOString(), updated_at: new Date(Date.now() - 1800000).toISOString(), notes: [{}, {}] },
  { id: 1043, summary: "Implementar integração TOTVS - módulo fiscal", status: { id: 10, name: "new" }, priority: { id: 40, name: "high" }, severity: { id: 50, name: "minor" }, reporter: { name: "ana.costa" }, handler: null, project: { name: "Integração" }, category: { name: "Feature" }, created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date(Date.now() - 7200000).toISOString(), notes: [{}] },
  { id: 1038, summary: "Campo CEP não valida formato correto no cadastro", status: { id: 20, name: "feedback" }, priority: { id: 30, name: "normal" }, severity: { id: 40, name: "tweak" }, reporter: { name: "lucia.rh" }, handler: { name: "daniel.dev" }, project: { name: "Portal RH" }, category: { name: "Bug" }, created_at: new Date(Date.now() - 172800000).toISOString(), updated_at: new Date(Date.now() - 3600000).toISOString(), notes: [{}, {}, {}] },
  { id: 1035, summary: "Otimizar query de extração BSEG para SERASA", status: { id: 50, name: "assigned" }, priority: { id: 40, name: "high" }, severity: { id: 60, name: "major" }, reporter: { name: "pedro.fin" }, handler: { name: "daniel.dev" }, project: { name: "SAP-FI" }, category: { name: "Performance" }, created_at: new Date(Date.now() - 432000000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString(), notes: [{}, {}, {}, {}] },
  { id: 1036, summary: "Tela de aprovação de pagamento antecipado PFA", status: { id: 50, name: "assigned" }, priority: { id: 50, name: "urgent" }, severity: { id: 50, name: "minor" }, reporter: { name: "marcos.ger" }, handler: { name: "daniel.dev" }, project: { name: "SAP-FI" }, category: { name: "Feature" }, created_at: new Date(Date.now() - 345600000).toISOString(), updated_at: new Date(Date.now() - 43200000).toISOString(), notes: [{}] },
  { id: 1030, summary: "Ajustar layout do ALV de notas fiscais", status: { id: 50, name: "assigned" }, priority: { id: 30, name: "normal" }, severity: { id: 40, name: "tweak" }, reporter: { name: "julia.log" }, handler: { name: "ricardo.abap" }, project: { name: "SAP-MM" }, category: { name: "UI" }, created_at: new Date(Date.now() - 604800000).toISOString(), updated_at: new Date(Date.now() - 172800000).toISOString(), notes: [] },
  { id: 1025, summary: "BDC para carga automática de pedidos EDI", status: { id: 80, name: "resolved" }, priority: { id: 30, name: "normal" }, severity: { id: 50, name: "minor" }, reporter: { name: "ana.costa" }, handler: { name: "daniel.dev" }, project: { name: "SAP-MM" }, category: { name: "Feature" }, created_at: new Date(Date.now() - 1209600000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString(), notes: [{}, {}, {}, {}, {}] },
  { id: 1020, summary: "Corrigir encoding XML na integração SERASA", status: { id: 80, name: "resolved" }, priority: { id: 40, name: "high" }, severity: { id: 60, name: "major" }, reporter: { name: "pedro.fin" }, handler: { name: "daniel.dev" }, project: { name: "Integração" }, category: { name: "Bug" }, created_at: new Date(Date.now() - 1814400000).toISOString(), updated_at: new Date(Date.now() - 259200000).toISOString(), notes: [{}, {}] },
  { id: 1015, summary: "Upgrade do MedControl para React 18", status: { id: 90, name: "closed" }, priority: { id: 20, name: "low" }, severity: { id: 10, name: "feature" }, reporter: { name: "daniel.dev" }, handler: { name: "daniel.dev" }, project: { name: "MedControl" }, category: { name: "Upgrade" }, created_at: new Date(Date.now() - 2592000000).toISOString(), updated_at: new Date(Date.now() - 604800000).toISOString(), notes: [{}, {}, {}, {}, {}, {}] },
  { id: 1044, summary: "RFC de consulta de estoque retornando timeout", status: { id: 30, name: "acknowledged" }, priority: { id: 40, name: "high" }, severity: { id: 70, name: "crash" }, reporter: { name: "marcos.ger" }, handler: { name: "ricardo.abap" }, project: { name: "SAP-MM" }, category: { name: "Bug" }, created_at: new Date(Date.now() - 43200000).toISOString(), updated_at: new Date(Date.now() - 21600000).toISOString(), notes: [{}] },
  { id: 1045, summary: "Criar dashboard de KPIs para diretoria", status: { id: 40, name: "confirmed" }, priority: { id: 30, name: "normal" }, severity: { id: 10, name: "feature" }, reporter: { name: "lucia.rh" }, handler: null, project: { name: "Portal RH" }, category: { name: "Feature" }, created_at: new Date(Date.now() - 259200000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString(), notes: [] },
  { id: 1046, summary: "Erro 500 ao acessar API de fornecedores", status: { id: 10, name: "new" }, priority: { id: 60, name: "immediate" }, severity: { id: 80, name: "block" }, reporter: { name: "pedro.fin" }, handler: null, project: { name: "SAP-FI" }, category: { name: "Bug" }, created_at: new Date(Date.now() - 7200000).toISOString(), updated_at: new Date(Date.now() - 3600000).toISOString(), notes: [] },
];

// ============================================================
// MAIN APP COMPONENT
// ============================================================
export default function MantisKanban() {
  const [config, setConfig] = useState(() => {
    try {
      const saved = null; // localStorage disabled in artifacts
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  const [issues, setIssues] = useState([]);
  const [statuses, setStatuses] = useState(DEFAULT_STATUSES);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [demoMode, setDemoMode] = useState(false);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProject, setSelectedProject] = useState("all");
  const [selectedHandler, setSelectedHandler] = useState("all");
  const [selectedPriority, setSelectedPriority] = useState("all");
  const [showFilters, setShowFilters] = useState(true);
  const [hiddenColumns, setHiddenColumns] = useState(new Set());

  // Detail modal
  const [selectedIssue, setSelectedIssue] = useState(null);

  // Drag state
  const [dragItem, setDragItem] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  // Dark mode
  const [darkMode, setDarkMode] = useState(true);

  // Toast
  const [toast, setToast] = useState(null);

  const apiRef = useRef(null);

  const showToast = useCallback((message, type = "info") => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Load demo data
  const loadDemo = useCallback(() => {
    setDemoMode(true);
    setIssues(DEMO_ISSUES);
    setStatuses(DEFAULT_STATUSES);
    setProjects([
      { id: 1, name: "SAP-FI" },
      { id: 2, name: "SAP-MM" },
      { id: 3, name: "Integração" },
      { id: 4, name: "Portal RH" },
      { id: 5, name: "MedControl" },
    ]);
    showToast("Modo demonstração ativado", "info");
  }, [showToast]);

  // Connect to Mantis
  const connect = useCallback(async (url, token) => {
    setLoading(true);
    setError(null);
    try {
      const api = new MantisAPI(url, token);
      apiRef.current = api;

      // Test connection
      await api.getProjects();

      // Load statuses
      try {
        const configData = await api.getStatuses();
        if (configData?.configs) {
          const statusStr = configData.configs.find(c => c.option === "status_enum_string");
          const colorObj = configData.configs.find(c => c.option === "status_colors");
          if (statusStr?.value) {
            const parsed = statusStr.value.split(",").map(s => {
              const [id, name] = s.split(":");
              return { id: parseInt(id), name, label: name.charAt(0).toUpperCase() + name.slice(1) };
            }).filter(s => s.id);
            if (colorObj?.value) {
              parsed.forEach(s => {
                if (colorObj.value[s.id]) s.color = colorObj.value[s.id];
              });
            }
            if (parsed.length > 0) setStatuses(parsed);
          }
        }
      } catch (e) {
        console.warn("Could not load custom statuses, using defaults");
      }

      // Load projects
      const projs = await api.getProjects();
      setProjects(projs);

      // Load issues
      const allIssues = await api.getAllIssues();
      setIssues(allIssues);

      setConfig({ url, token });
      setDemoMode(false);
      showToast(`Conectado! ${allIssues.length} chamados carregados`, "success");
    } catch (e) {
      setError(e.message);
      showToast("Falha na conexão: " + e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  // Refresh
  const refresh = useCallback(async () => {
    if (!apiRef.current || demoMode) return;
    setLoading(true);
    try {
      const allIssues = await apiRef.current.getAllIssues();
      setIssues(allIssues);
      showToast(`Atualizado: ${allIssues.length} chamados`, "success");
    } catch (e) {
      showToast("Erro ao atualizar: " + e.message, "error");
    } finally {
      setLoading(false);
    }
  }, [demoMode, showToast]);

  // Move issue (drag & drop)
  const moveIssue = useCallback(async (issueId, newStatus) => {
    const issue = issues.find(i => i.id === issueId);
    if (!issue || issue.status.id === newStatus.id) return;

    const oldStatus = issue.status;

    // Optimistic update
    setIssues(prev => prev.map(i =>
      i.id === issueId ? { ...i, status: newStatus } : i
    ));

    if (!demoMode && apiRef.current) {
      try {
        await apiRef.current.updateIssueStatus(issueId, { id: newStatus.id });
        showToast(`#${issueId} → ${newStatus.label || newStatus.name}`, "success");
      } catch (e) {
        // Rollback
        setIssues(prev => prev.map(i =>
          i.id === issueId ? { ...i, status: oldStatus } : i
        ));
        showToast(`Erro ao mover #${issueId}: ${e.message}`, "error");
      }
    } else {
      showToast(`#${issueId} → ${newStatus.label || newStatus.name} (demo)`, "success");
    }
  }, [issues, demoMode, showToast]);

  // Filtered issues
  const filteredIssues = useMemo(() => {
    return issues.filter(issue => {
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const matchId = String(issue.id).includes(term);
        const matchSummary = issue.summary?.toLowerCase().includes(term);
        const matchHandler = issue.handler?.name?.toLowerCase().includes(term);
        const matchReporter = issue.reporter?.name?.toLowerCase().includes(term);
        if (!matchId && !matchSummary && !matchHandler && !matchReporter) return false;
      }
      if (selectedProject !== "all" && String(issue.project?.id) !== selectedProject) return false;
      if (selectedHandler !== "all") {
        if (selectedHandler === "unassigned" && issue.handler) return false;
        if (selectedHandler !== "unassigned" && issue.handler?.name !== selectedHandler) return false;
      }
      if (selectedPriority !== "all" && String(issue.priority?.id) !== selectedPriority) return false;
      return true;
    });
  }, [issues, searchTerm, selectedProject, selectedHandler, selectedPriority]);

  // Unique handlers
  const handlers = useMemo(() => {
    const set = new Set();
    issues.forEach(i => { if (i.handler?.name) set.add(i.handler.name); });
    return [...set].sort();
  }, [issues]);

  // Stats
  const stats = useMemo(() => {
    return {
      total: filteredIssues.length,
      byStatus: statuses.map(s => ({
        ...s,
        count: filteredIssues.filter(i => i.status?.id === s.id).length
      }))
    };
  }, [filteredIssues, statuses]);

  const theme = darkMode ? {
    bg: "#0f1117",
    surface: "#1a1d27",
    surfaceHover: "#222635",
    card: "#1e2230",
    cardHover: "#252a3a",
    border: "#2a2f3f",
    borderLight: "#353b4f",
    text: "#e2e8f0",
    textSecondary: "#8b95a8",
    textMuted: "#5a6478",
    accent: "#6366f1",
    accentLight: "#818cf8",
    accentBg: "rgba(99, 102, 241, 0.12)",
    success: "#22c55e",
    error: "#ef4444",
    warning: "#f59e0b",
    shadow: "0 4px 24px rgba(0,0,0,0.4)",
    cardShadow: "0 2px 8px rgba(0,0,0,0.2)",
  } : {
    bg: "#f0f2f5",
    surface: "#ffffff",
    surfaceHover: "#f8f9fb",
    card: "#ffffff",
    cardHover: "#f5f6f8",
    border: "#e2e5ea",
    borderLight: "#ebedf2",
    text: "#1a1d27",
    textSecondary: "#5a6478",
    textMuted: "#8b95a8",
    accent: "#6366f1",
    accentLight: "#818cf8",
    accentBg: "rgba(99, 102, 241, 0.08)",
    success: "#16a34a",
    error: "#dc2626",
    warning: "#d97706",
    shadow: "0 4px 24px rgba(0,0,0,0.08)",
    cardShadow: "0 1px 4px rgba(0,0,0,0.06)",
  };

  // ============================================================
  // CONFIG SCREEN
  // ============================================================
  if (!config && !demoMode) {
    return <ConfigScreen onConnect={connect} onDemo={loadDemo} loading={loading} error={error} theme={theme} darkMode={darkMode} setDarkMode={setDarkMode} />;
  }

  return (
    <div style={{
      fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
      background: theme.bg,
      color: theme.text,
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
      height: "100vh",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />

      {/* HEADER */}
      <header style={{
        background: theme.surface,
        borderBottom: `1px solid ${theme.border}`,
        padding: "0 24px",
        height: 56,
        display: "flex",
        alignItems: "center",
        gap: 16,
        flexShrink: 0,
        zIndex: 50,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: `linear-gradient(135deg, ${theme.accent}, #a855f7)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontWeight: 700, fontSize: 14,
          }}>K</div>
          <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: "-0.02em" }}>Kanban</span>
          {demoMode && (
            <span style={{
              fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 10,
              background: theme.warning + "22", color: theme.warning,
              textTransform: "uppercase", letterSpacing: "0.05em",
            }}>Demo</span>
          )}
        </div>

        {/* Search */}
        <div style={{
          flex: 1, maxWidth: 420, position: "relative", marginLeft: 24,
        }}>
          <Search size={15} style={{
            position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)",
            color: theme.textMuted,
          }} />
          <input
            type="text"
            placeholder="Buscar por ID, título, responsável..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{
              width: "100%", padding: "8px 12px 8px 36px", borderRadius: 8,
              border: `1px solid ${theme.border}`, background: theme.bg,
              color: theme.text, fontSize: 13, outline: "none",
              transition: "border-color 0.2s",
            }}
            onFocus={e => e.target.style.borderColor = theme.accent}
            onBlur={e => e.target.style.borderColor = theme.border}
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm("")} style={{
              position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)",
              background: "none", border: "none", color: theme.textMuted, cursor: "pointer",
              padding: 4, display: "flex",
            }}>
              <X size={14} />
            </button>
          )}
        </div>

        <div style={{ flex: 1 }} />

        {/* Stats */}
        <div style={{
          display: "flex", alignItems: "center", gap: 16, fontSize: 12, color: theme.textSecondary,
        }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Layers size={13} /> {stats.total} chamados
          </span>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <button onClick={() => setShowFilters(!showFilters)} style={{
            display: "flex", alignItems: "center", gap: 6, padding: "6px 12px",
            borderRadius: 8, border: `1px solid ${showFilters ? theme.accent : theme.border}`,
            background: showFilters ? theme.accentBg : "transparent",
            color: showFilters ? theme.accent : theme.textSecondary,
            cursor: "pointer", fontSize: 12, fontWeight: 500,
          }}>
            <Filter size={13} /> Filtros
          </button>

          <button onClick={refresh} disabled={loading || demoMode} style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 8, borderRadius: 8, border: `1px solid ${theme.border}`,
            background: "transparent", color: theme.textSecondary, cursor: "pointer",
          }}>
            <RefreshCw size={14} className={loading ? "spin" : ""} style={{
              animation: loading ? "spin 1s linear infinite" : "none",
            }} />
          </button>

          <button onClick={() => setDarkMode(!darkMode)} style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 8, borderRadius: 8, border: `1px solid ${theme.border}`,
            background: "transparent", color: theme.textSecondary, cursor: "pointer",
          }}>
            {darkMode ? <Sun size={14} /> : <Moon size={14} />}
          </button>

          <button onClick={() => { setConfig(null); setDemoMode(false); setIssues([]); }} style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: 8, borderRadius: 8, border: `1px solid ${theme.border}`,
            background: "transparent", color: theme.textMuted, cursor: "pointer",
          }}>
            <LogOut size={14} />
          </button>
        </div>
      </header>

      {/* FILTER BAR */}
      {showFilters && (
        <div style={{
          background: theme.surface, borderBottom: `1px solid ${theme.border}`,
          padding: "10px 24px", display: "flex", alignItems: "center", gap: 12,
          flexShrink: 0, flexWrap: "wrap",
        }}>
          <SelectFilter
            label="Projeto"
            value={selectedProject}
            onChange={setSelectedProject}
            options={[{ value: "all", label: "Todos os projetos" }, ...projects.map(p => ({ value: String(p.id), label: p.name }))]}
            theme={theme}
          />
          <SelectFilter
            label="Responsável"
            value={selectedHandler}
            onChange={setSelectedHandler}
            options={[
              { value: "all", label: "Todos" },
              { value: "unassigned", label: "⊘ Não atribuído" },
              ...handlers.map(h => ({ value: h, label: h }))
            ]}
            theme={theme}
          />
          <SelectFilter
            label="Prioridade"
            value={selectedPriority}
            onChange={setSelectedPriority}
            options={[
              { value: "all", label: "Todas" },
              ...Object.entries(PRIORITY_CONFIG).map(([id, p]) => ({ value: id, label: `${p.icon || ""} ${p.label}`.trim() }))
            ]}
            theme={theme}
          />

          {(selectedProject !== "all" || selectedHandler !== "all" || selectedPriority !== "all" || searchTerm) && (
            <button onClick={() => {
              setSelectedProject("all"); setSelectedHandler("all");
              setSelectedPriority("all"); setSearchTerm("");
            }} style={{
              display: "flex", alignItems: "center", gap: 4,
              padding: "5px 10px", borderRadius: 6, background: theme.error + "18",
              color: theme.error, border: "none", cursor: "pointer",
              fontSize: 11, fontWeight: 500,
            }}>
              <X size={12} /> Limpar filtros
            </button>
          )}

          <div style={{ flex: 1 }} />

          {/* Column visibility */}
          <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
            <span style={{ fontSize: 11, color: theme.textMuted, marginRight: 4 }}>Colunas:</span>
            {statuses.map(s => (
              <button
                key={s.id}
                onClick={() => {
                  const next = new Set(hiddenColumns);
                  if (next.has(s.id)) next.delete(s.id); else next.add(s.id);
                  setHiddenColumns(next);
                }}
                style={{
                  padding: "3px 8px", borderRadius: 4, fontSize: 10, fontWeight: 500,
                  border: `1px solid ${hiddenColumns.has(s.id) ? theme.border : (s.color || theme.accent) + "66"}`,
                  background: hiddenColumns.has(s.id) ? "transparent" : (s.color || theme.accent) + "18",
                  color: hiddenColumns.has(s.id) ? theme.textMuted : theme.text,
                  cursor: "pointer", opacity: hiddenColumns.has(s.id) ? 0.5 : 1,
                  textDecoration: hiddenColumns.has(s.id) ? "line-through" : "none",
                }}
              >
                {s.label || s.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* KANBAN BOARD */}
      <div style={{
        flex: 1, overflow: "auto", padding: "16px 16px 16px",
        display: "flex", gap: 12,
      }}>
        {statuses.filter(s => !hiddenColumns.has(s.id)).map(status => {
          const columnIssues = filteredIssues
            .filter(i => i.status?.id === status.id)
            .sort((a, b) => (b.priority?.id || 0) - (a.priority?.id || 0));

          return (
            <KanbanColumn
              key={status.id}
              status={status}
              issues={columnIssues}
              theme={theme}
              dragItem={dragItem}
              setDragItem={setDragItem}
              dragOverColumn={dragOverColumn}
              setDragOverColumn={setDragOverColumn}
              onMoveIssue={moveIssue}
              onSelectIssue={setSelectedIssue}
            />
          );
        })}
      </div>

      {/* ISSUE DETAIL MODAL */}
      {selectedIssue && (
        <IssueModal
          issue={selectedIssue}
          statuses={statuses}
          theme={theme}
          onClose={() => setSelectedIssue(null)}
          onMoveIssue={moveIssue}
          demoMode={demoMode}
          api={apiRef.current}
          showToast={showToast}
        />
      )}

      {/* TOAST */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 1000,
          padding: "12px 20px", borderRadius: 10,
          background: toast.type === "error" ? "#dc2626" : toast.type === "success" ? "#16a34a" : theme.accent,
          color: "#fff", fontSize: 13, fontWeight: 500,
          boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
          display: "flex", alignItems: "center", gap: 8,
          animation: "slideIn 0.3s ease",
        }}>
          {toast.type === "success" ? <CheckCircle2 size={15} /> :
           toast.type === "error" ? <AlertCircle size={15} /> :
           <Zap size={15} />}
          {toast.message}
        </div>
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        @keyframes slideIn { from { transform: translateX(100px); opacity: 0 } to { transform: translateX(0); opacity: 1 } }
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.95) } to { opacity: 1; transform: scale(1) } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${theme.border}; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: ${theme.textMuted}; }
        input::placeholder { color: ${theme.textMuted}; }
      `}</style>
    </div>
  );
}

// ============================================================
// CONFIG SCREEN COMPONENT
// ============================================================
function ConfigScreen({ onConnect, onDemo, loading, error, theme, darkMode, setDarkMode }) {
  const [url, setUrl] = useState("");
  const [token, setToken] = useState("");

  return (
    <div style={{
      fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
      background: theme.bg,
      color: theme.text,
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />

      <div style={{
        width: "100%", maxWidth: 440, animation: "scaleIn 0.4s ease",
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 20, margin: "0 auto 20px",
            background: `linear-gradient(135deg, ${theme.accent}, #a855f7)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, fontWeight: 700, color: "#fff",
            boxShadow: `0 8px 32px ${theme.accent}44`,
          }}>K</div>
          <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.03em", margin: 0 }}>
            Mantis Kanban
          </h1>
          <p style={{ color: theme.textSecondary, fontSize: 14, marginTop: 8 }}>
            Visualize seus chamados de forma moderna e intuitiva
          </p>
        </div>

        {/* Form */}
        <div style={{
          background: theme.surface, borderRadius: 16, padding: 32,
          border: `1px solid ${theme.border}`, boxShadow: theme.shadow,
        }}>
          <div style={{ marginBottom: 20 }}>
            <label style={{
              display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6,
              color: theme.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em",
            }}>URL do MantisBT</label>
            <input
              type="url"
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://mantis.empresa.com.br"
              style={{
                width: "100%", padding: "12px 14px", borderRadius: 10,
                border: `1px solid ${theme.border}`, background: theme.bg,
                color: theme.text, fontSize: 14, outline: "none",
                fontFamily: "'JetBrains Mono', monospace",
              }}
              onFocus={e => e.target.style.borderColor = theme.accent}
              onBlur={e => e.target.style.borderColor = theme.border}
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{
              display: "block", fontSize: 12, fontWeight: 600, marginBottom: 6,
              color: theme.textSecondary, textTransform: "uppercase", letterSpacing: "0.05em",
            }}>API Token</label>
            <input
              type="password"
              value={token}
              onChange={e => setToken(e.target.value)}
              placeholder="Seu token de API"
              style={{
                width: "100%", padding: "12px 14px", borderRadius: 10,
                border: `1px solid ${theme.border}`, background: theme.bg,
                color: theme.text, fontSize: 14, outline: "none",
                fontFamily: "'JetBrains Mono', monospace",
              }}
              onFocus={e => e.target.style.borderColor = theme.accent}
              onBlur={e => e.target.style.borderColor = theme.border}
            />
            <p style={{ fontSize: 11, color: theme.textMuted, marginTop: 6 }}>
              Gere em: Minha Conta → API Tokens no MantisBT
            </p>
          </div>

          {error && (
            <div style={{
              padding: "10px 14px", borderRadius: 8, marginBottom: 16,
              background: theme.error + "15", border: `1px solid ${theme.error}33`,
              color: theme.error, fontSize: 12, display: "flex", alignItems: "center", gap: 8,
            }}>
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <button
            onClick={() => onConnect(url, token)}
            disabled={loading || !url || !token}
            style={{
              width: "100%", padding: "12px 20px", borderRadius: 10,
              background: (!url || !token) ? theme.textMuted : `linear-gradient(135deg, ${theme.accent}, #a855f7)`,
              color: "#fff", fontSize: 14, fontWeight: 600, border: "none",
              cursor: (!url || !token) ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              boxShadow: (!url || !token) ? "none" : `0 4px 16px ${theme.accent}44`,
              transition: "all 0.2s",
            }}
          >
            {loading ? (
              <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> Conectando...</>
            ) : (
              <><Zap size={16} /> Conectar</>
            )}
          </button>

          <div style={{
            display: "flex", alignItems: "center", gap: 12, marginTop: 20,
          }}>
            <div style={{ flex: 1, height: 1, background: theme.border }} />
            <span style={{ fontSize: 11, color: theme.textMuted }}>ou</span>
            <div style={{ flex: 1, height: 1, background: theme.border }} />
          </div>

          <button
            onClick={onDemo}
            style={{
              width: "100%", padding: "10px 20px", borderRadius: 10, marginTop: 16,
              background: "transparent", color: theme.textSecondary,
              fontSize: 13, fontWeight: 500, border: `1px solid ${theme.border}`,
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}
          >
            <Eye size={14} /> Explorar em modo demonstração
          </button>
        </div>

        {/* Theme toggle */}
        <div style={{ textAlign: "center", marginTop: 20 }}>
          <button onClick={() => setDarkMode(!darkMode)} style={{
            background: "none", border: "none", color: theme.textMuted,
            cursor: "pointer", fontSize: 12, display: "inline-flex",
            alignItems: "center", gap: 6, padding: 8,
          }}>
            {darkMode ? <Sun size={13} /> : <Moon size={13} />}
            {darkMode ? "Modo claro" : "Modo escuro"}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.95) } to { opacity: 1; transform: scale(1) } }
        @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        * { box-sizing: border-box; }
        input::placeholder { color: ${theme.textMuted}; }
      `}</style>
    </div>
  );
}

// ============================================================
// SELECT FILTER COMPONENT
// ============================================================
function SelectFilter({ label, value, onChange, options, theme }) {
  return (
    <div style={{ position: "relative" }}>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          appearance: "none", padding: "6px 28px 6px 10px", borderRadius: 8,
          border: `1px solid ${value !== "all" ? theme.accent + "66" : theme.border}`,
          background: value !== "all" ? theme.accentBg : "transparent",
          color: value !== "all" ? theme.accent : theme.textSecondary,
          fontSize: 12, fontWeight: 500, cursor: "pointer", outline: "none",
          minWidth: 120,
        }}
      >
        {options.map(o => (
          <option key={o.value} value={o.value} style={{ color: theme.text, background: theme.surface }}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={12} style={{
        position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)",
        color: theme.textMuted, pointerEvents: "none",
      }} />
    </div>
  );
}

// ============================================================
// KANBAN COLUMN COMPONENT
// ============================================================
function KanbanColumn({ status, issues, theme, dragItem, setDragItem, dragOverColumn, setDragOverColumn, onMoveIssue, onSelectIssue }) {
  const isOver = dragOverColumn === status.id && dragItem?.status?.id !== status.id;
  const statusColor = status.color || "#6366f1";

  return (
    <div
      onDragOver={e => { e.preventDefault(); setDragOverColumn(status.id); }}
      onDragLeave={() => setDragOverColumn(null)}
      onDrop={e => {
        e.preventDefault();
        setDragOverColumn(null);
        if (dragItem && dragItem.status?.id !== status.id) {
          onMoveIssue(dragItem.id, { id: status.id, name: status.name, label: status.label });
        }
        setDragItem(null);
      }}
      style={{
        flex: `0 0 ${Math.max(100 / 7, 14)}%`,
        minWidth: 260,
        maxWidth: 340,
        display: "flex",
        flexDirection: "column",
        borderRadius: 12,
        background: isOver ? theme.accentBg : "transparent",
        border: isOver ? `2px dashed ${theme.accent}` : "2px solid transparent",
        transition: "all 0.2s",
        padding: isOver ? 6 : 0,
      }}
    >
      {/* Column Header */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "8px 10px", marginBottom: 8, borderRadius: 8,
        background: statusColor + "12",
      }}>
        <div style={{
          width: 10, height: 10, borderRadius: 3,
          background: statusColor,
          boxShadow: `0 0 8px ${statusColor}66`,
        }} />
        <span style={{
          fontSize: 12, fontWeight: 600, letterSpacing: "-0.01em",
          color: theme.text, flex: 1,
        }}>
          {status.label || status.name}
        </span>
        <span style={{
          fontSize: 11, fontWeight: 700, color: statusColor,
          background: statusColor + "20", padding: "2px 8px",
          borderRadius: 6, fontFamily: "'JetBrains Mono', monospace",
        }}>
          {issues.length}
        </span>
      </div>

      {/* Cards */}
      <div style={{
        flex: 1, overflowY: "auto", overflowX: "hidden",
        display: "flex", flexDirection: "column", gap: 6,
        paddingRight: 4,
      }}>
        {issues.map(issue => (
          <KanbanCard
            key={issue.id}
            issue={issue}
            theme={theme}
            onDragStart={() => setDragItem(issue)}
            onDragEnd={() => { setDragItem(null); setDragOverColumn(null); }}
            isDragging={dragItem?.id === issue.id}
            onClick={() => onSelectIssue(issue)}
          />
        ))}

        {issues.length === 0 && (
          <div style={{
            padding: "24px 16px", textAlign: "center",
            color: theme.textMuted, fontSize: 12,
            borderRadius: 8, border: `1px dashed ${theme.border}`,
          }}>
            Nenhum chamado
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// KANBAN CARD COMPONENT
// ============================================================
function KanbanCard({ issue, theme, onDragStart, onDragEnd, isDragging, onClick }) {
  const [hovered, setHovered] = useState(false);
  const priorityConf = PRIORITY_CONFIG[issue.priority?.id] || PRIORITY_CONFIG[30];
  const handlerColor = hashColor(issue.handler?.name || "unassigned");

  return (
    <div
      draggable
      onDragStart={e => {
        e.dataTransfer.effectAllowed = "move";
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? theme.cardHover : theme.card,
        borderRadius: 10,
        border: `1px solid ${hovered ? theme.borderLight : theme.border}`,
        padding: "12px 14px",
        cursor: "grab",
        opacity: isDragging ? 0.4 : 1,
        transform: hovered ? "translateY(-1px)" : "none",
        boxShadow: hovered ? theme.cardShadow : "none",
        transition: "all 0.15s ease",
        position: "relative",
      }}
    >
      {/* Priority indicator line */}
      <div style={{
        position: "absolute", left: 0, top: 10, bottom: 10, width: 3,
        borderRadius: "0 2px 2px 0",
        background: priorityConf.color,
        opacity: 0.8,
      }} />

      {/* Top row: ID + Priority + Notes count */}
      <div style={{
        display: "flex", alignItems: "center", gap: 6, marginBottom: 6,
      }}>
        <span style={{
          fontSize: 11, fontWeight: 600, color: theme.accent,
          fontFamily: "'JetBrains Mono', monospace",
        }}>
          #{issue.id}
        </span>
        <span style={{
          fontSize: 9, fontWeight: 600, padding: "1px 5px", borderRadius: 4,
          background: priorityConf.color + "20", color: priorityConf.color,
          textTransform: "uppercase", letterSpacing: "0.03em",
        }}>
          {priorityConf.icon} {priorityConf.label}
        </span>
        <div style={{ flex: 1 }} />
        {issue.notes?.length > 0 && (
          <span style={{
            display: "flex", alignItems: "center", gap: 2,
            fontSize: 10, color: theme.textMuted,
          }}>
            <MessageSquare size={10} /> {issue.notes.length}
          </span>
        )}
      </div>

      {/* Title */}
      <p style={{
        fontSize: 13, fontWeight: 500, lineHeight: 1.4,
        margin: "0 0 10px", color: theme.text,
        overflow: "hidden", display: "-webkit-box",
        WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
      }}>
        {issue.summary}
      </p>

      {/* Bottom row: Project + Handler + Time */}
      <div style={{
        display: "flex", alignItems: "center", gap: 6,
      }}>
        <span style={{
          fontSize: 10, fontWeight: 500, padding: "2px 6px", borderRadius: 4,
          background: theme.accentBg, color: theme.accent,
          maxWidth: 90, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
        }}>
          {issue.project?.name || "—"}
        </span>

        <div style={{ flex: 1 }} />

        <span style={{ fontSize: 10, color: theme.textMuted }}>
          {timeAgo(issue.updated_at)}
        </span>

        {issue.handler ? (
          <div title={issue.handler.name} style={{
            width: 22, height: 22, borderRadius: 6,
            background: handlerColor, display: "flex",
            alignItems: "center", justifyContent: "center",
            fontSize: 9, fontWeight: 700, color: "#fff",
          }}>
            {getInitials(issue.handler.name)}
          </div>
        ) : (
          <div style={{
            width: 22, height: 22, borderRadius: 6,
            border: `1.5px dashed ${theme.textMuted}`, display: "flex",
            alignItems: "center", justifyContent: "center",
          }}>
            <User size={10} style={{ color: theme.textMuted }} />
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// ISSUE DETAIL MODAL
// ============================================================
function IssueModal({ issue, statuses, theme, onClose, onMoveIssue, demoMode, api, showToast }) {
  const [noteText, setNoteText] = useState("");
  const [sendingNote, setSendingNote] = useState(false);
  const priorityConf = PRIORITY_CONFIG[issue.priority?.id] || PRIORITY_CONFIG[30];
  const severityConf = SEVERITY_CONFIG[issue.severity?.id] || { label: "—", color: "#94a3b8" };
  const currentStatus = statuses.find(s => s.id === issue.status?.id);

  const handleAddNote = async () => {
    if (!noteText.trim()) return;
    setSendingNote(true);
    try {
      if (!demoMode && api) {
        await api.addNote(issue.id, noteText);
      }
      showToast(`Nota adicionada ao #${issue.id}`, "success");
      setNoteText("");
    } catch (e) {
      showToast("Erro: " + e.message, "error");
    } finally {
      setSendingNote(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 24, animation: "fadeIn 0.2s ease",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: theme.surface, borderRadius: 16,
          border: `1px solid ${theme.border}`, boxShadow: theme.shadow,
          width: "100%", maxWidth: 580, maxHeight: "85vh",
          overflow: "auto", animation: "scaleIn 0.25s ease",
        }}
      >
        {/* Modal Header */}
        <div style={{
          padding: "20px 24px 16px", borderBottom: `1px solid ${theme.border}`,
          display: "flex", alignItems: "flex-start", gap: 12,
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{
                fontSize: 13, fontWeight: 700, color: theme.accent,
                fontFamily: "'JetBrains Mono', monospace",
              }}>
                #{issue.id}
              </span>
              <span style={{
                fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 5,
                background: (currentStatus?.color || theme.accent) + "20",
                color: currentStatus?.color || theme.accent,
              }}>
                {currentStatus?.label || issue.status?.name}
              </span>
              <span style={{
                fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 5,
                background: priorityConf.color + "20", color: priorityConf.color,
              }}>
                {priorityConf.icon} {priorityConf.label}
              </span>
            </div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0, lineHeight: 1.3, letterSpacing: "-0.02em" }}>
              {issue.summary}
            </h2>
          </div>
          <button onClick={onClose} style={{
            background: theme.bg, border: `1px solid ${theme.border}`,
            borderRadius: 8, padding: 6, cursor: "pointer", color: theme.textSecondary,
            display: "flex",
          }}>
            <X size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: "20px 24px" }}>
          {/* Info Grid */}
          <div style={{
            display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px 24px",
            marginBottom: 24,
          }}>
            <InfoField label="Projeto" value={issue.project?.name} theme={theme} />
            <InfoField label="Categoria" value={issue.category?.name} theme={theme} />
            <InfoField label="Relator" value={issue.reporter?.name} theme={theme} />
            <InfoField label="Responsável" value={issue.handler?.name || "Não atribuído"} theme={theme} />
            <InfoField label="Severidade" value={severityConf.label} theme={theme} color={severityConf.color} />
            <InfoField label="Atualizado" value={issue.updated_at ? new Date(issue.updated_at).toLocaleString("pt-BR") : "—"} theme={theme} />
          </div>

          {/* Description */}
          {issue.description && (
            <div style={{ marginBottom: 24 }}>
              <label style={{
                display: "block", fontSize: 11, fontWeight: 600, marginBottom: 8,
                color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.05em",
              }}>Descrição</label>
              <div style={{
                padding: "12px 14px", borderRadius: 8,
                background: theme.bg, border: `1px solid ${theme.border}`,
                fontSize: 13, lineHeight: 1.6, color: theme.textSecondary,
                whiteSpace: "pre-wrap", maxHeight: 200, overflowY: "auto",
              }}>
                {issue.description}
              </div>
            </div>
          )}

          {/* Quick Status Change */}
          <div style={{ marginBottom: 24 }}>
            <label style={{
              display: "block", fontSize: 11, fontWeight: 600, marginBottom: 8,
              color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.05em",
            }}>Mover para</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {statuses.filter(s => s.id !== issue.status?.id).map(s => (
                <button
                  key={s.id}
                  onClick={() => {
                    onMoveIssue(issue.id, { id: s.id, name: s.name, label: s.label });
                    onClose();
                  }}
                  style={{
                    padding: "6px 12px", borderRadius: 6, fontSize: 11, fontWeight: 500,
                    border: `1px solid ${(s.color || theme.accent) + "44"}`,
                    background: (s.color || theme.accent) + "10",
                    color: s.color || theme.accent,
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={e => {
                    e.target.style.background = (s.color || theme.accent) + "30";
                  }}
                  onMouseLeave={e => {
                    e.target.style.background = (s.color || theme.accent) + "10";
                  }}
                >
                  {s.label || s.name}
                </button>
              ))}
            </div>
          </div>

          {/* Add Note */}
          <div>
            <label style={{
              display: "block", fontSize: 11, fontWeight: 600, marginBottom: 8,
              color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.05em",
            }}>Adicionar nota</label>
            <textarea
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              placeholder="Escreva uma nota..."
              rows={3}
              style={{
                width: "100%", padding: "10px 14px", borderRadius: 8,
                border: `1px solid ${theme.border}`, background: theme.bg,
                color: theme.text, fontSize: 13, outline: "none", resize: "vertical",
                fontFamily: "'DM Sans', system-ui, sans-serif",
              }}
              onFocus={e => e.target.style.borderColor = theme.accent}
              onBlur={e => e.target.style.borderColor = theme.border}
            />
            <button
              onClick={handleAddNote}
              disabled={!noteText.trim() || sendingNote}
              style={{
                marginTop: 8, padding: "8px 16px", borderRadius: 8,
                background: noteText.trim() ? theme.accent : theme.textMuted,
                color: "#fff", border: "none", fontSize: 12, fontWeight: 600,
                cursor: noteText.trim() ? "pointer" : "not-allowed",
                display: "flex", alignItems: "center", gap: 6,
              }}
            >
              {sendingNote ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> : <MessageSquare size={13} />}
              Enviar nota
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.95) } to { opacity: 1; transform: scale(1) } }
        @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        textarea::placeholder { color: ${theme.textMuted}; }
      `}</style>
    </div>
  );
}

// ============================================================
// INFO FIELD (for modal)
// ============================================================
function InfoField({ label, value, theme, color }) {
  return (
    <div>
      <span style={{
        display: "block", fontSize: 10, fontWeight: 600, marginBottom: 3,
        color: theme.textMuted, textTransform: "uppercase", letterSpacing: "0.05em",
      }}>{label}</span>
      <span style={{
        fontSize: 13, fontWeight: 500, color: color || theme.text,
      }}>{value || "—"}</span>
    </div>
  );
}
