/**
 * Project Detail Page
 * =====================
 * Shows project info, members, invite code, and navigation to sub-pages.
 */

import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { projectService } from '@/services/project.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { Kanban, MessageSquare, FolderOpen, Copy, Users, Check } from 'lucide-react';
import { PROJECT_STATUSES } from '@/lib/constants';
import { useState } from 'react';
import { cn, getInitials } from '@/lib/utils';

export default function ProjectDetail() {
  const { id } = useParams();
  const [copied, setCopied] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['projects', id],
    queryFn: () => projectService.getById(id),
  });

  const project = data?.data;

  const copyInviteCode = () => {
    if (project?.inviteCode) {
      navigator.clipboard.writeText(project.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) return <PageSkeleton />;
  if (!project) return <p>Project not found</p>;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{project.title}</h1>
            <Badge variant="secondary" className={cn(PROJECT_STATUSES[project.status]?.color)}>
              {PROJECT_STATUSES[project.status]?.label}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-2 max-w-2xl">{project.description}</p>
        </div>
      </div>

      {/* Quick Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link to={`/projects/${id}/board`}>
          <Card className="hover:border-primary/30 hover:shadow-sm transition-all cursor-pointer">
            <CardContent className="p-4 flex items-center gap-3">
              <Kanban className="h-5 w-5 text-primary" />
              <span className="font-medium">Task Board</span>
            </CardContent>
          </Card>
        </Link>
        <Link to={`/projects/${id}/chat`}>
          <Card className="hover:border-primary/30 hover:shadow-sm transition-all cursor-pointer">
            <CardContent className="p-4 flex items-center gap-3">
              <MessageSquare className="h-5 w-5 text-green-500" />
              <span className="font-medium">Team Chat</span>
            </CardContent>
          </Card>
        </Link>
        <Link to={`/projects/${id}/files`}>
          <Card className="hover:border-primary/30 hover:shadow-sm transition-all cursor-pointer">
            <CardContent className="p-4 flex items-center gap-3">
              <FolderOpen className="h-5 w-5 text-orange-500" />
              <span className="font-medium">Files</span>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tech Stack */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Tech Stack</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {project.techStack?.map((tech) => (
                <Badge key={tech} variant="outline">{tech}</Badge>
              ))}
              {(!project.techStack || project.techStack.length === 0) && (
                <p className="text-sm text-muted-foreground">No tech stack defined</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Invite Code */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Invite Code</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3 py-2 bg-muted rounded text-sm font-mono">
                {project.inviteCode}
              </code>
              <Button variant="outline" size="icon" onClick={copyInviteCode}>
                {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Share this code with teammates to join
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Members */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="h-5 w-5" />
            Team Members ({project.members?.length || 0}/{project.maxMembers})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {project.members?.map((member) => (
              <div key={member._id} className="flex items-center gap-3 p-3 rounded-lg border border-border">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  {member.avatar ? (
                    <img src={member.avatar} alt={member.name} className="w-10 h-10 rounded-full" />
                  ) : (
                    <span className="text-sm font-medium text-primary">{getInitials(member.name)}</span>
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium">{member.name}</p>
                  <p className="text-xs text-muted-foreground">{member.email}</p>
                </div>
                {member._id === project.owner?._id && (
                  <Badge variant="secondary" className="ml-auto text-xs">Owner</Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
