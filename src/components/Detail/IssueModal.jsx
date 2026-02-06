import { useState } from 'react'
import { X, MessageSquare, Loader2, ExternalLink, Clock } from 'lucide-react'
import { PRIORITY_CONFIG, SEVERITY_CONFIG } from '../../api/constants'

export default function IssueModal({
  issue,
  statuses,
  onClose,
  onMoveIssue,
  demoMode,
  api,
  showToast,
  mantisUrl,
}) {
  const [noteText, setNoteText] = useState('')
  const [sendingNote, setSendingNote] = useState(false)

  const priorityConf = PRIORITY_CONFIG[issue.priority?.id] || PRIORITY_CONFIG[30]
  const severityConf = SEVERITY_CONFIG[issue.severity?.id] || { label: '—', color: '#94a3b8' }
  const currentStatus = statuses.find(s => s.id === issue.status?.id)

  const handleAddNote = async () => {
    if (!noteText.trim()) return
    setSendingNote(true)
    try {
      if (!demoMode && api) {
        await api.addNote(issue.id, noteText)
      }
      showToast(`Nota adicionada ao #${issue.id}`, 'success')
      setNoteText('')
    } catch (e) {
      showToast('Erro: ' + e.message, 'error')
    } finally {
      setSendingNote(false)
    }
  }

  const mantisIssueUrl = mantisUrl
    ? `${mantisUrl}/view.php?id=${issue.id}`
    : null

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm 
        flex items-center justify-center p-6 animate-fade-in"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="bg-white dark:bg-[#1a1d27] rounded-2xl border border-gray-200 dark:border-[#2a2f3f]
          shadow-2xl w-full max-w-[580px] max-h-[85vh] overflow-auto animate-scale-in"
      >
        {/* Header */}
        <div className="p-5 pb-4 border-b border-gray-200 dark:border-[#2a2f3f] flex items-start gap-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-sm font-bold text-indigo-500 font-mono">
                #{issue.id}
              </span>
              {currentStatus && (
                <span
                  className="text-[10px] font-semibold px-2 py-0.5 rounded"
                  style={{
                    backgroundColor: (currentStatus.color || '#6366f1') + '20',
                    color: currentStatus.color || '#6366f1',
                  }}
                >
                  {currentStatus.label || issue.status?.name}
                </span>
              )}
              <span
                className="text-[10px] font-semibold px-2 py-0.5 rounded"
                style={{
                  backgroundColor: priorityConf.color + '20',
                  color: priorityConf.color,
                }}
              >
                {priorityConf.icon} {priorityConf.label}
              </span>
              {mantisIssueUrl && (
                <a
                  href={mantisIssueUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-gray-400 hover:text-indigo-500 
                    flex items-center gap-1 transition-colors ml-auto"
                >
                  <ExternalLink size={10} /> Abrir no Mantis
                </a>
              )}
            </div>
            <h2 className="text-lg font-bold leading-snug tracking-tight 
              text-gray-900 dark:text-gray-100">
              {issue.summary}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-gray-100 dark:bg-[#0f1117] 
              border border-gray-200 dark:border-[#2a2f3f] 
              text-gray-500 hover:text-gray-700 dark:hover:text-gray-300
              transition-colors flex-shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5">
          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 mb-6">
            <InfoField label="Projeto" value={issue.project?.name} />
            <InfoField label="Categoria" value={issue.category?.name} />
            <InfoField label="Relator" value={issue.reporter?.name} />
            <InfoField label="Responsável" value={issue.handler?.name || 'Não atribuído'} />
            <InfoField label="Severidade" value={severityConf.label} color={severityConf.color} />
            <InfoField
              label="Atualizado"
              value={issue.updated_at ? new Date(issue.updated_at).toLocaleString('pt-BR') : '—'}
            />
          </div>

          {/* Description */}
          {issue.description && (
            <div className="mb-6">
              <FieldLabel>Descrição</FieldLabel>
              <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#0f1117] 
                border border-gray-200 dark:border-[#2a2f3f] 
                text-[13px] leading-relaxed text-gray-600 dark:text-[#8b95a8]
                whitespace-pre-wrap max-h-[200px] overflow-y-auto">
                {issue.description}
              </div>
            </div>
          )}

          {/* Quick Status Change */}
          <div className="mb-6">
            <FieldLabel>Mover para</FieldLabel>
            <div className="flex flex-wrap gap-1.5">
              {statuses
                .filter(s => s.id !== issue.status?.id)
                .map(s => (
                  <button
                    key={s.id}
                    onClick={() => {
                      onMoveIssue(issue.id, { id: s.id, name: s.name, label: s.label })
                      onClose()
                    }}
                    className="px-3 py-1.5 rounded-md text-[11px] font-medium 
                      border transition-all hover:scale-[1.03]"
                    style={{
                      borderColor: (s.color || '#6366f1') + '44',
                      backgroundColor: (s.color || '#6366f1') + '10',
                      color: s.color || '#6366f1',
                    }}
                    onMouseEnter={e => {
                      e.target.style.backgroundColor = (s.color || '#6366f1') + '28'
                    }}
                    onMouseLeave={e => {
                      e.target.style.backgroundColor = (s.color || '#6366f1') + '10'
                    }}
                  >
                    {s.label || s.name}
                  </button>
                ))}
            </div>
          </div>

          {/* Add Note */}
          <div>
            <FieldLabel>Adicionar nota</FieldLabel>
            <textarea
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              placeholder="Escreva uma nota..."
              rows={3}
              className="w-full p-3 rounded-lg border border-gray-200 dark:border-[#2a2f3f]
                bg-gray-50 dark:bg-[#0f1117] text-gray-900 dark:text-gray-100
                text-[13px] resize-y font-sans
                placeholder-gray-400 dark:placeholder-[#5a6478]"
            />
            <button
              onClick={handleAddNote}
              disabled={!noteText.trim() || sendingNote}
              className={`mt-2 px-4 py-2 rounded-lg text-xs font-semibold text-white 
                flex items-center gap-1.5 transition-all
                ${noteText.trim()
                  ? 'bg-indigo-500 hover:bg-indigo-600 cursor-pointer shadow-sm'
                  : 'bg-gray-400 cursor-not-allowed'
                }`}
            >
              {sendingNote
                ? <Loader2 size={13} className="animate-spin" />
                : <MessageSquare size={13} />
              }
              Enviar nota
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function FieldLabel({ children }) {
  return (
    <span className="block text-[10px] font-semibold mb-2 
      text-gray-400 dark:text-[#5a6478] uppercase tracking-wider">
      {children}
    </span>
  )
}

function InfoField({ label, value, color }) {
  return (
    <div>
      <span className="block text-[10px] font-semibold mb-0.5 
        text-gray-400 dark:text-[#5a6478] uppercase tracking-wider">
        {label}
      </span>
      <span
        className="text-[13px] font-medium text-gray-800 dark:text-gray-100"
        style={color ? { color } : undefined}
      >
        {value || '—'}
      </span>
    </div>
  )
}
