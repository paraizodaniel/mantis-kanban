import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { MessageSquare, User } from 'lucide-react'
import { PRIORITY_CONFIG } from '../../api/constants'
import { getInitials, timeAgo, hashColor } from '../../utils/helpers'

export default function KanbanCard({ issue, onClick }) {
  const [hovered, setHovered] = useState(false)
  const priorityConf = PRIORITY_CONFIG[issue.priority?.id] || PRIORITY_CONFIG[30]
  const handlerColor = hashColor(issue.handler?.name || 'unassigned')

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `issue-${issue.id}`,
    data: { issue },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`kanban-card relative rounded-[10px] border p-3 cursor-grab active:cursor-grabbing
        ${isDragging
          ? 'opacity-40 scale-[0.98] shadow-none'
          : hovered
            ? 'bg-gray-50 dark:bg-[#252a3a] border-gray-300 dark:border-[#353b4f] shadow-sm'
            : 'bg-white dark:bg-[#1e2230] border-gray-200 dark:border-[#2a2f3f]'
        }`}
    >
      {/* Priority indicator line */}
      <div
        className="absolute left-0 top-2.5 bottom-2.5 w-[3px] rounded-r"
        style={{ backgroundColor: priorityConf.color, opacity: 0.8 }}
      />

      {/* Top row: ID + Priority + Notes */}
      <div className="flex items-center gap-1.5 mb-1.5">
        <span className="text-[11px] font-semibold text-indigo-500 font-mono">
          #{issue.id}
        </span>
        <span
          className="text-[9px] font-semibold px-1.5 py-px rounded uppercase tracking-wide"
          style={{
            backgroundColor: priorityConf.color + '20',
            color: priorityConf.color,
          }}
        >
          {priorityConf.icon} {priorityConf.label}
        </span>
        <div className="flex-1" />
        {(issue.notes?.length > 0) && (
          <span className="flex items-center gap-1 text-[10px] text-gray-400 dark:text-[#5a6478]">
            <MessageSquare size={10} /> {issue.notes.length}
          </span>
        )}
      </div>

      {/* Title */}
      <p className="text-[13px] font-medium leading-snug text-gray-800 dark:text-gray-100 
        mb-2.5 line-clamp-2">
        {issue.summary}
      </p>

      {/* Bottom row */}
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded 
          bg-indigo-500/8 text-indigo-500 max-w-[90px] truncate">
          {issue.project?.name || '—'}
        </span>

        <div className="flex-1" />

        <span className="text-[10px] text-gray-400 dark:text-[#5a6478]">
          {timeAgo(issue.updated_at)}
        </span>

        {issue.handler ? (
          <div
            title={issue.handler.name}
            className="w-[22px] h-[22px] rounded-md flex items-center justify-center 
              text-[9px] font-bold text-white flex-shrink-0"
            style={{ backgroundColor: handlerColor }}
          >
            {getInitials(issue.handler.name)}
          </div>
        ) : (
          <div className="w-[22px] h-[22px] rounded-md border-[1.5px] border-dashed 
            border-gray-400 dark:border-[#5a6478] flex items-center justify-center flex-shrink-0">
            <User size={10} className="text-gray-400 dark:text-[#5a6478]" />
          </div>
        )}
      </div>
    </div>
  )
}
