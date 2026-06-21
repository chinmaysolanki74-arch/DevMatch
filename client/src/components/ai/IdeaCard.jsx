/**
 * Idea Card
 * ===========
 * Displays a single AI-generated project idea with tech stack, features, and complexity.
 */

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Rocket, Clock, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

const COMPLEXITY_STYLES = {
  low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function IdeaCard({ idea, index }) {
  return (
    <Card className="group hover:shadow-lg transition-all duration-300 hover:border-primary/20">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                Idea #{index + 1}
              </span>
              <Badge
                variant="secondary"
                className={cn('text-xs', COMPLEXITY_STYLES[idea.complexity])}
              >
                {idea.complexity}
              </Badge>
            </div>
            <CardTitle className="text-lg group-hover:text-primary transition-colors">
              {idea.title}
            </CardTitle>
            {idea.tagline && (
              <p className="text-sm text-primary/80 font-medium mt-1">{idea.tagline}</p>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Description */}
        <p className="text-sm text-muted-foreground leading-relaxed">
          {idea.description}
        </p>

        {/* Meta Info */}
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          {idea.estimatedTime && (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {idea.estimatedTime}
            </span>
          )}
          {idea.teamSize && (
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {idea.teamSize} members
            </span>
          )}
        </div>

        {/* Tech Stack */}
        {idea.techStack?.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Tech Stack
            </p>
            <div className="flex flex-wrap gap-1.5">
              {idea.techStack.map((tech) => (
                <Badge key={tech} variant="outline" className="text-xs font-normal">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* MVP Features */}
        {idea.mvpFeatures?.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              MVP Features
            </p>
            <ul className="space-y-1.5">
              {idea.mvpFeatures.map((feature, i) => (
                <li key={i} className="text-sm flex items-start gap-2">
                  <Rocket className="h-3.5 w-3.5 text-primary flex-shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Uniqueness Factor */}
        {idea.uniquenessFactor && (
          <div className="px-3 py-2.5 rounded-lg bg-gradient-to-r from-primary/5 to-violet-500/5 border border-primary/10">
            <p className="text-xs text-primary font-medium">
              What makes it unique: {idea.uniquenessFactor}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
