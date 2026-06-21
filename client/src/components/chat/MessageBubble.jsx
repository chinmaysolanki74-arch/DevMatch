/**
 * Message Bubble
 * ================
 * Displays a single chat message with different styling for AI vs human.
 */

import { cn } from '@/lib/utils';
import { Bot } from 'lucide-react';
import { formatRelativeTime, getInitials } from '@/lib/utils';

export default function MessageBubble({ message }) {
  const { sender, content, isAI, codeSnippet, createdAt } = message;

  return (
    <div className={cn('flex gap-3 px-4', isAI && 'bg-primary/5 py-3 rounded-lg mx-2')}>
      {/* Avatar */}
      <div
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium',
          isAI
            ? 'bg-gradient-to-br from-primary to-violet-500 text-white'
            : 'bg-muted text-muted-foreground'
        )}
      >
        {isAI ? <Bot className="h-4 w-4" /> : getInitials(sender?.name)}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium">
            {isAI ? 'AI Mentor' : sender?.name || 'Unknown'}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatRelativeTime(createdAt)}
          </span>
          {isAI && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
              AI
            </span>
          )}
        </div>

        <p className="text-sm whitespace-pre-wrap break-words">{content}</p>

        {/* Code Snippet */}
        {codeSnippet?.code && (
          <div className="mt-2 rounded-lg overflow-hidden border border-border">
            <div className="px-3 py-1.5 bg-muted text-xs font-mono text-muted-foreground border-b border-border">
              {codeSnippet.language || 'code'}
            </div>
            <pre className="p-3 overflow-x-auto text-xs bg-card">
              <code>{codeSnippet.code}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
