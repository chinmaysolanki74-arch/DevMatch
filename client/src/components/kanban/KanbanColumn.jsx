/**
 * Kanban Column
 * ===============
 * A droppable column containing task cards.
 */

import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function KanbanColumn({ columnId, title, color, tasks }) {
  return (
    <div className="flex flex-col rounded-lg bg-muted/50 border border-border">
      {/* Column Header */}
      <div className="flex items-center gap-2 p-3 border-b border-border">
        <div className={cn('w-3 h-3 rounded-full', color)} />
        <h3 className="font-semibold text-sm">{title}</h3>
        <Badge variant="secondary" className="ml-auto text-xs">
          {tasks.length}
        </Badge>
      </div>

      {/* Droppable Area */}
      <Droppable droppableId={columnId}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              'flex-1 p-2 space-y-2 min-h-[200px] transition-colors',
              snapshot.isDraggingOver && 'bg-primary/5'
            )}
          >
            {tasks.map((task, index) => (
              <TaskCard key={task._id} task={task} index={index} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}
