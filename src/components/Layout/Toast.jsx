import { CheckCircle2, AlertCircle, Zap, X } from 'lucide-react'

export default function Toast({ toast, onDismiss }) {
  if (!toast) return null

  const icons = {
    success: <CheckCircle2 size={15} />,
    error: <AlertCircle size={15} />,
    info: <Zap size={15} />,
  }

  const colors = {
    success: 'bg-green-600',
    error: 'bg-red-600',
    info: 'bg-indigo-500',
  }

  return (
    <div className={`fixed bottom-6 right-6 z-[1000] ${colors[toast.type] || colors.info} 
      text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 
      animate-slide-in max-w-sm`}
    >
      {icons[toast.type] || icons.info}
      <span className="text-sm font-medium flex-1">{toast.message}</span>
      <button
        onClick={onDismiss}
        className="opacity-60 hover:opacity-100 transition-opacity"
      >
        <X size={14} />
      </button>
    </div>
  )
}
