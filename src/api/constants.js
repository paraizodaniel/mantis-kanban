// ============================================================
// MANTIS DEFAULT STATUSES
// ============================================================
export const DEFAULT_STATUSES = [
  { id: 10, name: 'new', label: 'Novo', color: '#fcbdbd' },
  { id: 20, name: 'feedback', label: 'Feedback', color: '#e3b7eb' },
  { id: 30, name: 'acknowledged', label: 'Reconhecido', color: '#ffcd85' },
  { id: 40, name: 'confirmed', label: 'Confirmado', color: '#fff494' },
  { id: 50, name: 'assigned', label: 'Atribuído', color: '#c2dfff' },
  { id: 80, name: 'resolved', label: 'Resolvido', color: '#d2f5b0' },
  { id: 90, name: 'closed', label: 'Fechado', color: '#c9ccc4' },
]

// ============================================================
// PRIORITY CONFIG
// ============================================================
export const PRIORITY_CONFIG = {
  10: { label: 'Nenhuma', color: '#94a3b8', icon: '' },
  20: { label: 'Baixa', color: '#22d3ee', icon: '↓' },
  30: { label: 'Normal', color: '#a78bfa', icon: '—' },
  40: { label: 'Alta', color: '#fb923c', icon: '↑' },
  50: { label: 'Urgente', color: '#f43f5e', icon: '⇑' },
  60: { label: 'Imediata', color: '#dc2626', icon: '⚡' },
}

// ============================================================
// SEVERITY CONFIG
// ============================================================
export const SEVERITY_CONFIG = {
  10: { label: 'Recurso', color: '#818cf8' },
  20: { label: 'Trivial', color: '#94a3b8' },
  30: { label: 'Texto', color: '#a78bfa' },
  40: { label: 'Ajuste', color: '#38bdf8' },
  50: { label: 'Menor', color: '#fbbf24' },
  60: { label: 'Maior', color: '#fb923c' },
  70: { label: 'Crash', color: '#f43f5e' },
  80: { label: 'Blocker', color: '#dc2626' },
}

// ============================================================
// DEMO DATA
// ============================================================
export const DEMO_ISSUES = [
  { id: 1042, summary: 'Erro ao gerar relatório de vendas Q4', status: { id: 10, name: 'new' }, priority: { id: 50, name: 'urgent' }, severity: { id: 60, name: 'major' }, reporter: { name: 'carlos.silva' }, handler: { name: 'daniel.dev' }, project: { id: 1, name: 'SAP-FI' }, category: { name: 'Report' }, created_at: new Date(Date.now() - 3600000).toISOString(), updated_at: new Date(Date.now() - 1800000).toISOString(), notes: [{}, {}], description: 'Ao tentar gerar o relatório de vendas do Q4, o sistema retorna erro de timeout na query de agregação da BSEG.' },
  { id: 1043, summary: 'Implementar integração TOTVS - módulo fiscal', status: { id: 10, name: 'new' }, priority: { id: 40, name: 'high' }, severity: { id: 50, name: 'minor' }, reporter: { name: 'ana.costa' }, handler: null, project: { id: 3, name: 'Integração' }, category: { name: 'Feature' }, created_at: new Date(Date.now() - 86400000).toISOString(), updated_at: new Date(Date.now() - 7200000).toISOString(), notes: [{}], description: 'Necessário desenvolver RFC para integração com módulo fiscal do TOTVS Protheus.' },
  { id: 1046, summary: 'Erro 500 ao acessar API de fornecedores', status: { id: 10, name: 'new' }, priority: { id: 60, name: 'immediate' }, severity: { id: 80, name: 'block' }, reporter: { name: 'pedro.fin' }, handler: null, project: { id: 1, name: 'SAP-FI' }, category: { name: 'Bug' }, created_at: new Date(Date.now() - 7200000).toISOString(), updated_at: new Date(Date.now() - 3600000).toISOString(), notes: [], description: 'A API de fornecedores retorna erro 500 em todas as chamadas desde hoje cedo.' },
  { id: 1038, summary: 'Campo CEP não valida formato correto no cadastro', status: { id: 20, name: 'feedback' }, priority: { id: 30, name: 'normal' }, severity: { id: 40, name: 'tweak' }, reporter: { name: 'lucia.rh' }, handler: { name: 'daniel.dev' }, project: { id: 4, name: 'Portal RH' }, category: { name: 'Bug' }, created_at: new Date(Date.now() - 172800000).toISOString(), updated_at: new Date(Date.now() - 3600000).toISOString(), notes: [{}, {}, {}], description: 'O campo de CEP aceita qualquer formato. Deveria validar o padrão XXXXX-XXX.' },
  { id: 1044, summary: 'RFC de consulta de estoque retornando timeout', status: { id: 30, name: 'acknowledged' }, priority: { id: 40, name: 'high' }, severity: { id: 70, name: 'crash' }, reporter: { name: 'marcos.ger' }, handler: { name: 'ricardo.abap' }, project: { id: 2, name: 'SAP-MM' }, category: { name: 'Bug' }, created_at: new Date(Date.now() - 43200000).toISOString(), updated_at: new Date(Date.now() - 21600000).toISOString(), notes: [{}], description: 'RFC Z_MM_GET_STOCK está dando timeout para consultas com mais de 500 materiais.' },
  { id: 1045, summary: 'Criar dashboard de KPIs para diretoria', status: { id: 40, name: 'confirmed' }, priority: { id: 30, name: 'normal' }, severity: { id: 10, name: 'feature' }, reporter: { name: 'lucia.rh' }, handler: null, project: { id: 4, name: 'Portal RH' }, category: { name: 'Feature' }, created_at: new Date(Date.now() - 259200000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString(), notes: [], description: 'Dashboard com indicadores de turnover, absenteísmo e headcount por área.' },
  { id: 1035, summary: 'Otimizar query de extração BSEG para SERASA', status: { id: 50, name: 'assigned' }, priority: { id: 40, name: 'high' }, severity: { id: 60, name: 'major' }, reporter: { name: 'pedro.fin' }, handler: { name: 'daniel.dev' }, project: { id: 1, name: 'SAP-FI' }, category: { name: 'Performance' }, created_at: new Date(Date.now() - 432000000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString(), notes: [{}, {}, {}, {}], description: 'A extração de dados da BSEG para envio ao SERASA está demorando mais de 4 horas.' },
  { id: 1036, summary: 'Tela de aprovação de pagamento antecipado PFA', status: { id: 50, name: 'assigned' }, priority: { id: 50, name: 'urgent' }, severity: { id: 50, name: 'minor' }, reporter: { name: 'marcos.ger' }, handler: { name: 'daniel.dev' }, project: { id: 1, name: 'SAP-FI' }, category: { name: 'Feature' }, created_at: new Date(Date.now() - 345600000).toISOString(), updated_at: new Date(Date.now() - 43200000).toISOString(), notes: [{}], description: 'Desenvolver tela ALV para aprovação de pagamentos antecipados a fornecedores (PFA-9864).' },
  { id: 1030, summary: 'Ajustar layout do ALV de notas fiscais', status: { id: 50, name: 'assigned' }, priority: { id: 30, name: 'normal' }, severity: { id: 40, name: 'tweak' }, reporter: { name: 'julia.log' }, handler: { name: 'ricardo.abap' }, project: { id: 2, name: 'SAP-MM' }, category: { name: 'UI' }, created_at: new Date(Date.now() - 604800000).toISOString(), updated_at: new Date(Date.now() - 172800000).toISOString(), notes: [], description: 'O ALV de notas fiscais precisa de reordenação das colunas e novos campos de filtro.' },
  { id: 1025, summary: 'BDC para carga automática de pedidos EDI', status: { id: 80, name: 'resolved' }, priority: { id: 30, name: 'normal' }, severity: { id: 50, name: 'minor' }, reporter: { name: 'ana.costa' }, handler: { name: 'daniel.dev' }, project: { id: 2, name: 'SAP-MM' }, category: { name: 'Feature' }, created_at: new Date(Date.now() - 1209600000).toISOString(), updated_at: new Date(Date.now() - 86400000).toISOString(), notes: [{}, {}, {}, {}, {}], description: 'BDC para processar automaticamente os pedidos recebidos via EDI.' },
  { id: 1020, summary: 'Corrigir encoding XML na integração SERASA', status: { id: 80, name: 'resolved' }, priority: { id: 40, name: 'high' }, severity: { id: 60, name: 'major' }, reporter: { name: 'pedro.fin' }, handler: { name: 'daniel.dev' }, project: { id: 3, name: 'Integração' }, category: { name: 'Bug' }, created_at: new Date(Date.now() - 1814400000).toISOString(), updated_at: new Date(Date.now() - 259200000).toISOString(), notes: [{}, {}], description: 'Caracteres especiais no XML estavam quebrando a integração com o SERASA.' },
  { id: 1015, summary: 'Upgrade do MedControl para React 18', status: { id: 90, name: 'closed' }, priority: { id: 20, name: 'low' }, severity: { id: 10, name: 'feature' }, reporter: { name: 'daniel.dev' }, handler: { name: 'daniel.dev' }, project: { id: 5, name: 'MedControl' }, category: { name: 'Upgrade' }, created_at: new Date(Date.now() - 2592000000).toISOString(), updated_at: new Date(Date.now() - 604800000).toISOString(), notes: [{}, {}, {}, {}, {}, {}], description: 'Migração do MedControl de React 17 para React 18 com atualização de dependências.' },
]

export const DEMO_PROJECTS = [
  { id: 1, name: 'SAP-FI' },
  { id: 2, name: 'SAP-MM' },
  { id: 3, name: 'Integração' },
  { id: 4, name: 'Portal RH' },
  { id: 5, name: 'MedControl' },
]
