/**
 * Kanban Board Page
 * ===================
 * Drag-and-drop task management with AI backlog generation.
 */

import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { taskService } from '@/services/task.service';
import { aiService } from '@/services/ai.service';
import { useKanbanStore } from '@/stores/useKanbanStore';
import { useSocket } from '@/hooks/useSocket';
import KanbanBoard from '@/components/kanban/KanbanBoard';
import { Button } from '@/components/ui/button';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { Brain, Loader2 } from 'lucide-react';

export default function KanbanPage() {
  const { id: projectId } = useParams();
  const { setTasks } = useKanbanStore();
  const { emitTaskUpdate } = useSocket(projectId);
  const queryClient = useQueryClient();
  const [isGenerating, setIsGenerating] = useState(false);

  // Fetch tasks for this project
  const { data, isLoading } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => taskService.getByProject(projectId),
  });

  // Initialize Kanban store when data arrives
  useEffect(() => {
    if (data?.data) {
      setTasks(data.data);
    }
  }, [data, setTasks]);

  // AI Backlog Generation
  const handleGenerateBacklog = async () => {
    setIsGenerating(true);
    try {
      const response = await aiService.generateBacklog(projectId);
      const generatedTasks = response.data?.tasks || [];

      if (generatedTasks.length > 0) {
        await taskService.bulkCreate(projectId, generatedTasks);
        queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      }
    } catch (error) {
      console.error('Failed to generate backlog:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Task Board</h1>
        <Button
          onClick={handleGenerateBacklog}
          disabled={isGenerating}
          className="gap-2"
          variant="outline"
        >
          {isGenerating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Brain className="h-4 w-4" />
          )}
          {isGenerating ? 'Generating...' : 'AI Generate Backlog'}
        </Button>
      </div>

      {/* Kanban Board */}
      <KanbanBoard projectId={projectId} emitTaskUpdate={emitTaskUpdate} />
    </div>
  );
}
