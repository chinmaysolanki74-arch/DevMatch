/**
 * AI Hub Page
 * =============
 * Central hub for AI features: Idea Generator and Team Formator.
 */

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { aiService } from '@/services/ai.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Brain, Lightbulb, Users, Loader2, Sparkles, Rocket } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AIHub() {
  const [activeTab, setActiveTab] = useState('ideas');
  const [theme, setTheme] = useState('');
  const [teamSize, setTeamSize] = useState(4);
  const [duration, setDuration] = useState('48 hours');
  const [techPrefs, setTechPrefs] = useState('');

  // Idea Generation mutation
  const ideaMutation = useMutation({
    mutationFn: (data) => aiService.generateIdeas(data),
  });

  const handleGenerateIdeas = (e) => {
    e.preventDefault();
    if (!theme.trim()) return;

    ideaMutation.mutate({
      theme: theme.trim(),
      teamSize,
      duration,
      techPreferences: techPrefs.split(',').map((t) => t.trim()).filter(Boolean),
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Brain className="h-8 w-8 text-primary" />
          AI Hub
        </h1>
        <p className="text-muted-foreground mt-1">
          Harness AI to brainstorm ideas and build the perfect team
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-border pb-2">
        <Button
          variant={activeTab === 'ideas' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('ideas')}
          className="gap-2"
        >
          <Lightbulb className="h-4 w-4" />
          Idea Generator
        </Button>
        <Button
          variant={activeTab === 'team' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setActiveTab('team')}
          className="gap-2"
        >
          <Users className="h-4 w-4" />
          Team Formator
        </Button>
      </div>

      {/* Idea Generator Tab */}
      {activeTab === 'ideas' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Input Form */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle className="text-lg">Generate Ideas</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleGenerateIdeas} className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Theme / Domain *</label>
                  <Input
                    value={theme}
                    onChange={(e) => setTheme(e.target.value)}
                    placeholder="e.g., Web3 Health app, AI Education"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Team Size</label>
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    value={teamSize}
                    onChange={(e) => setTeamSize(parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Duration</label>
                  <Input
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="e.g., 48 hours, 1 week"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Tech Preferences</label>
                  <Input
                    value={techPrefs}
                    onChange={(e) => setTechPrefs(e.target.value)}
                    placeholder="React, Node.js, Python (comma-separated)"
                  />
                </div>
                <Button type="submit" className="w-full gap-2" disabled={ideaMutation.isPending}>
                  {ideaMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {ideaMutation.isPending ? 'Generating...' : 'Generate Ideas'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Results */}
          <div className="lg:col-span-2 space-y-4">
            {ideaMutation.isPending && (
              <div className="flex items-center justify-center py-16">
                <div className="text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
                  <p className="text-muted-foreground">AI is brainstorming ideas...</p>
                </div>
              </div>
            )}

            {ideaMutation.data?.data?.ideas?.map((idea, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{idea.title}</CardTitle>
                      <p className="text-sm text-primary font-medium mt-1">{idea.tagline}</p>
                    </div>
                    <Badge
                      variant="secondary"
                      className={cn(
                        idea.complexity === 'high' && 'bg-red-100 text-red-700',
                        idea.complexity === 'medium' && 'bg-yellow-100 text-yellow-700',
                        idea.complexity === 'low' && 'bg-green-100 text-green-700'
                      )}
                    >
                      {idea.complexity}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{idea.description}</p>

                  {/* Tech Stack */}
                  <div className="flex flex-wrap gap-1.5">
                    {idea.techStack?.map((tech) => (
                      <Badge key={tech} variant="outline" className="text-xs">
                        {tech}
                      </Badge>
                    ))}
                  </div>

                  {/* MVP Features */}
                  {idea.mvpFeatures && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase mb-1.5">
                        MVP Features
                      </p>
                      <ul className="space-y-1">
                        {idea.mvpFeatures.map((feature, i) => (
                          <li key={i} className="text-sm flex items-center gap-2">
                            <Rocket className="h-3 w-3 text-primary flex-shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {idea.uniquenessFactor && (
                    <p className="text-xs text-primary bg-primary/5 px-3 py-2 rounded-md">
                      ✨ {idea.uniquenessFactor}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}

            {ideaMutation.isError && (
              <Card className="border-destructive/50">
                <CardContent className="py-6 text-center text-destructive">
                  Failed to generate ideas. Please try again.
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Team Formator Tab */}
      {activeTab === 'team' && (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Team Formation</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              Create a project first, then use AI to find teammates with complementary
              skills. The AI will analyze available users and suggest the optimal team composition.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
