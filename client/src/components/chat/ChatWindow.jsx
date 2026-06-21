/**
 * Chat Window
 * =============
 * Reusable scrollable message container.
 * Used by ChatPage — encapsulates the message list rendering logic.
 */

import { useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import { Skeleton } from '@/components/ui/skeleton';
import { Bot } from 'lucide-react';

export default function ChatWindow({ messages, isLoading }) {
  const containerRef = useRef(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-12 w-3/4 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <Bot className="h-8 w-8 text-primary" />
        </div>
        <h3 className="text-lg font-semibold mb-1">No messages yet</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          Start a conversation with your team. Type <code className="px-1 py-0.5 bg-muted rounded text-xs">@Gemini</code> followed by your question to get AI-powered help.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto py-4 space-y-3 scrollbar-thin"
    >
      {messages.map((message) => (
        <MessageBubble key={message._id || message.tempId} message={message} />
      ))}
    </div>
  );
}
