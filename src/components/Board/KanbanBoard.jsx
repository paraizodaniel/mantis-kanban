import { useState, useCallback } from 'react'
import {
  DndContext,
  DragOverlay as DndDragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '@dnd-kit/core'
import KanbanColumn from './KanbanColumn'
import DragOverlay from './DragOverlay'

export default function KanbanBoard({
  statuses,
  issues,
  hiddenColumns,
  onMoveIssue,
  onSelectIssue,
}) {
  const [activeIssue, setActiveIssue] = useState(null)

  // Configure sensor with a small distance activation to distinguish click vs drag
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  )

  const handleDragStart = useCallback((event) => {
    const { active } = event
    const issue = active.data?.current?.issue
    if (issue) setActiveIssue(issue)
  }, [])

  const handleDragEnd = useCallback((event) => {
    const { active, over } = event
    setActiveIssue(null)

    if (!over) return

    const draggedIssue = active.data?.current?.issue
    if (!draggedIssue) return

    // Check if dropped over a column
    const overId = over.id?.toString() || ''
    let targetStatus = null

    if (overId.startsWith('column-')) {
      targetStatus = over.data?.current?.status
    } else if (overId.startsWith('issue-')) {
      // Dropped on another card — find which column that card belongs to
      const targetIssue = over.data?.current?.issue
      if (targetIssue) {
        targetStatus = statuses.find(s => s.id === targetIssue.status?.id)
      }
    }

    if (targetStatus && draggedIssue.status?.id !== targetStatus.id) {
      onMoveIssue(draggedIssue.id, {
        id: targetStatus.id,
        name: targetStatus.name,
        label: targetStatus.label,
      })
    }
  }, [statuses, onMoveIssue])

  const handleDragCancel = useCallback(() => {
    setActiveIssue(null)
  }, [])

  const visibleStatuses = statuses.filter(s => !hiddenColumns.has(s.id))

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex-1 overflow-auto p-4 flex gap-3">
        {visibleStatuses.map(status => {
          const columnIssues = issues
            .filter(i => i.status?.id === status.id)
            .sort((a, b) => (b.priority?.id || 0) - (a.priority?.id || 0))

          return (
            <KanbanColumn
              key={status.id}
              status={status}
              issues={columnIssues}
              onSelectIssue={onSelectIssue}
            />
          )
        })}
      </div>

      <DndDragOverlay dropAnimation={{
        duration: 200,
        easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)',
      }}>
        {activeIssue ? <DragOverlay issue={activeIssue} /> : null}
      </DndDragOverlay>
    </DndContext>
  )
}
