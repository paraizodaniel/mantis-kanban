import { useState } from 'react'
import { Zap, Loader2, AlertCircle, Eye, Sun, Moon } from 'lucide-react'

export default function ConfigScreen({ onConnect, onDemo, loading, error, darkMode, setDarkMode }) {
  const [url, setUrl] = useState('')
  const [token, setToken] = useState('')

  const canSubmit = url.trim() && token.trim() && !loading

  const handleSubmit = (e) => {
    e.preventDefault()
    if (canSubmit) onConnect(url.trim(), token.trim())
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 
      bg-gray-100 dark:bg-[#0f1117] text-gray-900 dark:text-gray-100 font-sans">
      
      <div className="w-full max-w-[440px] animate-scale-in">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-5 
            bg-gradient-to-br from-indigo-500 to-purple-500 
            flex items-center justify-center text-3xl font-bold text-white
            shadow-xl shadow-indigo-500/25">
            K
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Mantis Kanban</h1>
          <p className="text-gray-500 dark:text-[#8b95a8] text-sm mt-2">
            Visualize seus chamados de forma moderna e intuitiva
          </p>
        </div>

        {/* Form Card */}
        <form onSubmit={handleSubmit} className="bg-white dark:bg-[#1a1d27] rounded-2xl p-8 
          border border-gray-200 dark:border-[#2a2f3f] shadow-lg dark:shadow-2xl">
          
          <div className="mb-5">
            <label className="block text-[11px] font-semibold mb-1.5 
              text-gray-500 dark:text-[#8b95a8] uppercase tracking-wider">
              URL do MantisBT
            </label>
            <input
              type="url"
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://mantis.empresa.com.br"
              className="w-full py-3 px-3.5 rounded-xl border border-gray-200 dark:border-[#2a2f3f]
                bg-gray-50 dark:bg-[#0f1117] text-gray-900 dark:text-gray-100 text-sm font-mono
                placeholder-gray-400 dark:placeholder-[#5a6478]"
            />
          </div>

          <div className="mb-6">
            <label className="block text-[11px] font-semibold mb-1.5 
              text-gray-500 dark:text-[#8b95a8] uppercase tracking-wider">
              API Token
            </label>
            <input
              type="password"
              value={token}
              onChange={e => setToken(e.target.value)}
              placeholder="Seu token de API"
              className="w-full py-3 px-3.5 rounded-xl border border-gray-200 dark:border-[#2a2f3f]
                bg-gray-50 dark:bg-[#0f1117] text-gray-900 dark:text-gray-100 text-sm font-mono
                placeholder-gray-400 dark:placeholder-[#5a6478]"
            />
            <p className="text-[11px] text-gray-400 dark:text-[#5a6478] mt-1.5">
              Gere em: Minha Conta → API Tokens no MantisBT
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-lg mb-4 bg-red-500/10 border border-red-500/20 
              text-red-500 text-xs flex items-center gap-2">
              <AlertCircle size={14} /> {error}
            </div>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className={`w-full py-3 px-5 rounded-xl text-sm font-semibold text-white 
              flex items-center justify-center gap-2 transition-all
              ${canSubmit
                ? 'bg-gradient-to-r from-indigo-500 to-purple-500 shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30'
                : 'bg-gray-400 dark:bg-[#5a6478] cursor-not-allowed'
              }`}
          >
            {loading ? (
              <><Loader2 size={16} className="animate-spin" /> Conectando...</>
            ) : (
              <><Zap size={16} /> Conectar</>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-200 dark:bg-[#2a2f3f]" />
            <span className="text-[11px] text-gray-400 dark:text-[#5a6478]">ou</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-[#2a2f3f]" />
          </div>

          <button
            type="button"
            onClick={onDemo}
            className="w-full py-2.5 px-5 rounded-xl text-[13px] font-medium 
              text-gray-500 dark:text-[#8b95a8] 
              border border-gray-200 dark:border-[#2a2f3f] bg-transparent
              hover:bg-gray-50 dark:hover:bg-[#222635] transition-all
              flex items-center justify-center gap-2"
          >
            <Eye size={14} /> Explorar em modo demonstração
          </button>
        </form>

        {/* Theme toggle */}
        <div className="text-center mt-5">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="text-gray-400 dark:text-[#5a6478] text-xs 
              inline-flex items-center gap-1.5 p-2 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            {darkMode ? <Sun size={13} /> : <Moon size={13} />}
            {darkMode ? 'Modo claro' : 'Modo escuro'}
          </button>
        </div>
      </div>
    </div>
  )
}
