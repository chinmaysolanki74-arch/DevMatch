/**
 * Kanban Board
 * ==============
 * Drag-and-drop board using @hello-pangea/dnd.
 * Handles drag events and coordinates with the Kanban store.
 */

import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import { useKanbanStore } from '@/stores/useKanbanStore';
import { taskService } from '@/services/task.service';
import KanbanColumn from './KanbanColumn';
import { KANBAN_COLUMNS } from '@/lib/constants';

export default function KanbanBoard({ projectId, emitTaskUpdate }) {
  const { columns, moveTask, rollback } = useKanbanStore();

  /**
   * Handle drag end event.
   * 1. Optimistically update the store (instant UI)
   * 2. Call the API to persist the change
   * 3. Rollback if API fails
   */
  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    // Dropped outside a droppable area
    if (!destination) return;

    // Dropped in the same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    // Optimistic update
    moveTask(draggableId, source.droppableId, destination.droppableId, destination.index);

    // Persist to backend
    try {
      const { columns: updatedColumns } = useKanbanStore.getState();

      // Collect all tasks from affected columns with their new positions
      const tasksToUpdate = [];
      [source.droppableId, destination.droppableId].forEach((colId) => {
        updatedColumns[colId].forEach((task, index) => {
          tasksToUpdate.push({ _id: task._id, status: colId, order: index });
        });
      });

      await taskService.reorder(projectId, tasksToUpdate);

      // Emit socket event for real-time sync
      if (emitTaskUpdate) {
        const movedTask = updatedColumns[destination.droppableId].find(
          (t) => t._id === draggableId
        );
        if (movedTask) emitTaskUpdate(movedTask);
      }
    } catch (error) {
      console.error('Failed to reorder tasks:', error);
      rollback();
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 min-h-[60vh]">
        {Object.entries(KANBAN_COLUMNS).map(([columnId, config]) => (
          <KanbanColumn
            key={columnId}
            columnId={columnId}
            title={config.title}
            color={config.color}
            tasks={columns[columnId] || []}
          />
        ))}
      </div>
    </DragDropContext>
  );
}
