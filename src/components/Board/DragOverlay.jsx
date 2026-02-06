import { MessageSquare, User } from 'lucide-react'
import { PRIORITY_CONFIG } from '../../api/constants'
import { getInitials, hashColor } from '../../utils/helpers'

export default function DragOverlay({ issue }) {
  if (!issue) return null

  const priorityConf = PRIORITY_CONFIG[issue.priority?.id] || PRIORITY_CONFIG[30]
  const handlerColor = hashColor(issue.handler?.name || 'unassigned')

  return (
    <div className="relative rounded-[10px] border p-3 w-[280px]
      bg-white dark:bg-[#1e2230] border-indigo-400 dark:border-indigo-500
      shadow-xl shadow-indigo-500/20 rotate-[2deg] scale-105 cursor-grabbing"
    >
      <div
        className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r"
        style={{ backgroundColor: priorityConf.color }}
      />

      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-[11px] font-semibold text-indigo-500 font-mono">
          #{issue.id}
        </span>
        <span
          className="text-[9px] font-semibold px-1.5 py-px rounded uppercase"
          style={{ backgroundColor: priorityConf.color + '20', color: priorityConf.color }}
        >
          {priorityConf.icon} {priorityConf.label}
        </span>
      </div>

      <p className="text-[13px] font-medium leading-snug text-gray-800 dark:text-gray-100 
        mb-2.5 line-clamp-2">
        {issue.summary}
      </p>

      <div className="flex items-center gap-1.5">
        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded 
          bg-indigo-500/10 text-indigo-500 max-w-[90px] truncate">
          {issue.project?.name || '—'}
        </span>
        <div className="flex-1" />
        {issue.handler ? (
          <div
            className="w-[22px] h-[22px] rounded-md flex items-center justify-center 
              text-[9px] font-bold text-white"
            style={{ backgroundColor: handlerColor }}
          >
            {getInitials(issue.handler.name)}
          </div>
        ) : (
          <div className="w-[22px] h-[22px] rounded-md border-[1.5px] border-dashed 
            border-gray-400 flex items-center justify-center">
            <User size={10} className="text-gray-400" />
          </div>
        )}
      </div>
    </div>
  )
}
