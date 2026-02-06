import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import KanbanCard from './KanbanCard'

export default function KanbanColumn({ status, issues, onSelectIssue }) {
  const statusColor = status.color || '#6366f1'

  const { isOver, setNodeRef } = useDroppable({
    id: `column-${status.id}`,
    data: { status },
  })

  const sortableIds = issues.map(i => `issue-${i.id}`)

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-xl transition-all duration-200 min-w-[260px] max-w-[340px]
        ${isOver
          ? 'bg-indigo-500/[0.06] dark:bg-indigo-500/[0.1] ring-2 ring-dashed ring-indigo-500/50 p-1.5'
          : 'p-0'
        }`}
      style={{ flex: '0 0 max(calc(100% / 7), 260px)' }}
    >
      {/* Column Header */}
      <div
        className="flex items-center gap-2 px-2.5 py-2 mb-2 rounded-lg"
        style={{ backgroundColor: statusColor + '12' }}
      >
        <div
          className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
          style={{
            backgroundColor: statusColor,
            boxShadow: `0 0 8px ${statusColor}55`,
          }}
        />
        <span className="text-xs font-semibold tracking-tight text-gray-800 dark:text-gray-100 flex-1">
          {status.label || status.name}
        </span>
        <span
          className="text-[11px] font-bold px-2 py-0.5 rounded-md font-mono"
          style={{
            backgroundColor: statusColor + '20',
            color: statusColor,
          }}
        >
          {issues.length}
        </span>
      </div>

      {/* Cards area */}
      <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
        <div className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col gap-1.5 pr-1">
          {issues.map(issue => (
            <KanbanCard
              key={issue.id}
              issue={issue}
              onClick={() => onSelectIssue(issue)}
            />
          ))}

          {issues.length === 0 && (
            <div className="py-8 px-4 text-center text-gray-400 dark:text-[#5a6478] 
              text-xs rounded-lg border border-dashed border-gray-200 dark:border-[#2a2f3f]">
              Nenhum chamado
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  )
}
