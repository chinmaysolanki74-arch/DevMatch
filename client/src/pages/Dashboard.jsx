/**
 * Dashboard Page
 * ================
 * Main authenticated view showing projects, stats, and quick actions.
 */

import { useUser } from '@clerk/clerk-react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { projectService } from '@/services/project.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CardSkeleton } from '@/components/shared/LoadingSkeleton';
import EmptyState from '@/components/shared/EmptyState';
import { FolderKanban, Plus, Brain, Users, BarChart3, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PROJECT_STATUSES } from '@/lib/constants';

export default function Dashboard() {
  const { user } = useUser();

  const { data: projectsResponse, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: projectService.getAll,
  });

  const projects = projectsResponse?.data || [];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Welcome back, {user?.firstName || 'Developer'} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening with your projects
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/ai-hub">
            <Button variant="outline" className="gap-2">
              <Brain className="h-4 w-4" />
              AI Hub
            </Button>
          </Link>
          <Link to="/projects/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Project
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="rounded-lg bg-primary/10 p-3">
              <FolderKanban className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{projects.length}</p>
              <p className="text-sm text-muted-foreground">Total Projects</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="rounded-lg bg-green-500/10 p-3">
              <BarChart3 className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {projects.filter((p) => p.status === 'active').length}
              </p>
              <p className="text-sm text-muted-foreground">Active Projects</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 flex items-center gap-4">
            <div className="rounded-lg bg-violet-500/10 p-3">
              <Users className="h-6 w-6 text-violet-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {new Set(projects.flatMap((p) => p.members?.map((m) => m._id) || [])).size}
              </p>
              <p className="text-sm text-muted-foreground">Team Members</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Projects Grid */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Your Projects</h2>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : projects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects yet"
            description="Create your first project or join an existing one to get started."
            actionLabel="Create Project"
            onAction={() => (window.location.href = '/projects/new')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <Link key={project._id} to={`/projects/${project._id}`}>
                <Card className="h-full hover:shadow-md hover:border-primary/20 transition-all duration-200 cursor-pointer">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg line-clamp-1">{project.title}</CardTitle>
                      <Badge
                        variant="secondary"
                        className={cn('text-xs', PROJECT_STATUSES[project.status]?.color)}
                      >
                        {PROJECT_STATUSES[project.status]?.label}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {project.techStack?.slice(0, 4).map((tech) => (
                        <Badge key={tech} variant="outline" className="text-xs">
                          {tech}
                        </Badge>
                      ))}
                      {project.techStack?.length > 4 && (
                        <Badge variant="outline" className="text-xs">
                          +{project.techStack.length - 4}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>{project.members?.length || 0} members</span>
                      <ArrowRight className="h-4 w-4" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
