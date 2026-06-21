/**
 * Create Project Page
 * =====================
 * Form for creating a new project with title, description, tech stack.
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { projectService } from '@/services/project.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Loader2, X } from 'lucide-react';

export default function CreateProject() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [techStack, setTechStack] = useState([]);
  const [techInput, setTechInput] = useState('');
  const [maxMembers, setMaxMembers] = useState(5);

  const createMutation = useMutation({
    mutationFn: projectService.create,
    onSuccess: (response) => {
      navigate(`/projects/${response.data._id}`);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    createMutation.mutate({
      title: title.trim(),
      description: description.trim(),
      techStack,
      maxMembers,
    });
  };

  const addTech = () => {
    const trimmed = techInput.trim();
    if (trimmed && !techStack.includes(trimmed)) {
      setTechStack([...techStack, trimmed]);
      setTechInput('');
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <h1 className="text-2xl font-bold mb-6">Create New Project</h1>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">Project Title *</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., AI-Powered Recipe Recommender"
                maxLength={150}
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">Description *</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe your project idea, goals, and what makes it unique..."
                rows={4}
                maxLength={2000}
              />
              <p className="text-xs text-muted-foreground mt-1">{description.length}/2000</p>
            </div>

            {/* Tech Stack */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">Tech Stack</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {techStack.map((tech) => (
                  <Badge key={tech} variant="secondary" className="gap-1">
                    {tech}
                    <button type="button" onClick={() => setTechStack(techStack.filter((t) => t !== tech))}>
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTech())}
                  placeholder="Add technology..."
                  className="flex-1"
                />
                <Button type="button" variant="outline" onClick={addTech}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Max Members */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">Max Team Size</label>
              <Input
                type="number"
                min={2}
                max={10}
                value={maxMembers}
                onChange={(e) => setMaxMembers(parseInt(e.target.value))}
              />
            </div>

            {/* Submit */}
            <Button type="submit" className="w-full gap-2" disabled={createMutation.isPending}>
              {createMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Create Project
            </Button>

            {createMutation.isError && (
              <p className="text-sm text-destructive text-center">
                {createMutation.error?.message || 'Failed to create project'}
              </p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
