import { X, ChevronDown } from 'lucide-react'
import { PRIORITY_CONFIG } from '../../api/constants'

export default function FilterBar({
  projects,
  handlers,
  statuses,
  selectedProject,
  setSelectedProject,
  selectedHandler,
  setSelectedHandler,
  selectedPriority,
  setSelectedPriority,
  hiddenColumns,
  setHiddenColumns,
  searchTerm,
  setSearchTerm,
}) {
  const hasActiveFilters =
    selectedProject !== 'all' ||
    selectedHandler !== 'all' ||
    selectedPriority !== 'all' ||
    searchTerm

  const clearAll = () => {
    setSelectedProject('all')
    setSelectedHandler('all')
    setSelectedPriority('all')
    setSearchTerm('')
  }

  return (
    <div className="bg-white dark:bg-[#1a1d27] border-b border-gray-200 dark:border-[#2a2f3f] 
      px-6 py-2.5 flex items-center gap-3 flex-shrink-0 flex-wrap">
      
      <SelectFilter
        value={selectedProject}
        onChange={setSelectedProject}
        options={[
          { value: 'all', label: 'Todos os projetos' },
          ...projects.map(p => ({ value: String(p.id), label: p.name })),
        ]}
      />

      <SelectFilter
        value={selectedHandler}
        onChange={setSelectedHandler}
        options={[
          { value: 'all', label: 'Todos responsáveis' },
          { value: 'unassigned', label: '⊘ Não atribuído' },
          ...handlers.map(h => ({ value: h, label: h })),
        ]}
      />

      <SelectFilter
        value={selectedPriority}
        onChange={setSelectedPriority}
        options={[
          { value: 'all', label: 'Todas prioridades' },
          ...Object.entries(PRIORITY_CONFIG).map(([id, p]) => ({
            value: id,
            label: `${p.icon} ${p.label}`.trim(),
          })),
        ]}
      />

      {hasActiveFilters && (
        <button
          onClick={clearAll}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-md 
            bg-red-500/10 text-red-500 text-[11px] font-medium
            hover:bg-red-500/20 transition-colors"
        >
          <X size={12} /> Limpar
        </button>
      )}

      <div className="flex-1" />

      {/* Column toggles */}
      <div className="flex gap-1 items-center">
        <span className="text-[11px] text-gray-400 dark:text-[#5a6478] mr-1">Colunas:</span>
        {statuses.map(s => {
          const isHidden = hiddenColumns.has(s.id)
          return (
            <button
              key={s.id}
              onClick={() => {
                const next = new Set(hiddenColumns)
                if (next.has(s.id)) next.delete(s.id)
                else next.add(s.id)
                setHiddenColumns(next)
              }}
              className="px-2 py-0.5 rounded text-[10px] font-medium border transition-all"
              style={{
                borderColor: isHidden ? undefined : (s.color || '#6366f1') + '55',
                background: isHidden ? 'transparent' : (s.color || '#6366f1') + '15',
                color: isHidden ? '#8b95a8' : undefined,
                opacity: isHidden ? 0.5 : 1,
                textDecoration: isHidden ? 'line-through' : 'none',
              }}
            >
              {s.label || s.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function SelectFilter({ value, onChange, options }) {
  const isActive = value !== 'all'

  return (
    <div className="relative">
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        className={`appearance-none px-2.5 py-1.5 pr-7 rounded-lg border text-xs font-medium 
          cursor-pointer transition-all
          ${isActive
            ? 'border-indigo-500/40 bg-indigo-500/8 text-indigo-500'
            : 'border-gray-200 dark:border-[#2a2f3f] bg-transparent text-gray-500 dark:text-[#8b95a8]'
          }
          focus:ring-2 focus:ring-indigo-500/20`}
      >
        {options.map(o => (
          <option key={o.value} value={o.value} className="bg-white dark:bg-[#1a1d27] text-gray-900 dark:text-gray-100">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 
        text-gray-400 pointer-events-none" />
    </div>
  )
}
