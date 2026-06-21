/**
 * Task Card
 * ===========
 * Draggable task card for the Kanban board.
 */

import { Draggable } from '@hello-pangea/dnd';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { PRIORITIES } from '@/lib/constants';
import { Calendar, Sparkles } from 'lucide-react';

export default function TaskCard({ task, index }) {
  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={cn(
            'rounded-lg border bg-card p-3 shadow-sm cursor-grab active:cursor-grabbing transition-shadow',
            snapshot.isDragging && 'shadow-lg ring-2 ring-primary/20'
          )}
        >
          {/* Title */}
          <div className="flex items-start gap-2 mb-2">
            <p className="text-sm font-medium line-clamp-2 flex-1">{task.title}</p>
            {task.isAIGenerated && (
              <Sparkles className="h-3.5 w-3.5 text-primary flex-shrink-0 mt-0.5" />
            )}
          </div>

          {/* Labels */}
          {task.labels?.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {task.labels.map((label) => (
                <span
                  key={label}
                  className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground"
                >
                  {label}
                </span>
              ))}
            </div>
          )}

          {/* Footer: Priority + Assignee */}
          <div className="flex items-center justify-between mt-2">
            <Badge variant="secondary" className={cn('text-[10px]', PRIORITIES[task.priority]?.color)}>
              {task.priority}
            </Badge>
            {task.assignee && (
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-[10px] font-medium text-primary">
                  {task.assignee.name?.[0] || '?'}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}
