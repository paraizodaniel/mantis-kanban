import { Search, Filter, RefreshCw, Sun, Moon, LogOut, Layers, X } from 'lucide-react'

export default function Header({
  searchTerm,
  setSearchTerm,
  showFilters,
  setShowFilters,
  darkMode,
  setDarkMode,
  loading,
  demoMode,
  totalCount,
  onRefresh,
  onDisconnect,
}) {
  return (
    <header className="bg-white dark:bg-[#1a1d27] border-b border-gray-200 dark:border-[#2a2f3f] 
      px-6 h-14 flex items-center gap-4 flex-shrink-0 z-50">
      
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-500 
          flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-indigo-500/20">
          K
        </div>
        <span className="font-bold text-base tracking-tight">Kanban</span>
        {demoMode && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full 
            bg-amber-500/10 text-amber-500 uppercase tracking-wider">
            Demo
          </span>
        )}
      </div>

      {/* Search */}
      <div className="flex-1 max-w-md ml-6 relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#5a6478]" />
        <input
          type="text"
          placeholder="Buscar por ID, título, responsável..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full py-2 px-3 pl-9 rounded-lg border border-gray-200 dark:border-[#2a2f3f] 
            bg-gray-50 dark:bg-[#0f1117] text-gray-900 dark:text-gray-100 text-[13px]
            placeholder-gray-400 dark:placeholder-[#5a6478]
            focus:ring-2 focus:ring-indigo-500/20 transition-all"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 
              text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="flex-1" />

      {/* Stats */}
      <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-[#8b95a8]">
        <Layers size={13} />
        <span>{totalCount} chamados</span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium
            transition-all ${showFilters
              ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-500'
              : 'border-gray-200 dark:border-[#2a2f3f] text-gray-500 dark:text-[#8b95a8] hover:bg-gray-50 dark:hover:bg-[#222635]'
            }`}
        >
          <Filter size={13} /> Filtros
        </button>

        <ActionButton onClick={onRefresh} disabled={loading || demoMode} title="Atualizar">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </ActionButton>

        <ActionButton onClick={() => setDarkMode(!darkMode)} title={darkMode ? 'Modo claro' : 'Modo escuro'}>
          {darkMode ? <Sun size={14} /> : <Moon size={14} />}
        </ActionButton>

        <ActionButton onClick={onDisconnect} title="Desconectar" muted>
          <LogOut size={14} />
        </ActionButton>
      </div>
    </header>
  )
}

function ActionButton({ children, onClick, disabled, title, muted }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`flex items-center justify-center p-2 rounded-lg border 
        border-gray-200 dark:border-[#2a2f3f] bg-transparent 
        ${muted ? 'text-gray-400 dark:text-[#5a6478]' : 'text-gray-500 dark:text-[#8b95a8]'}
        hover:bg-gray-50 dark:hover:bg-[#222635] transition-all
        disabled:opacity-40 disabled:cursor-not-allowed`}
    >
      {children}
    </button>
  )
}
