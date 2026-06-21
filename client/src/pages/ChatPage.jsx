/**
 * Chat Page
 * ============
 * Real-time project chat with @Gemini AI mentor support.
 */

import { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useSocket } from '@/hooks/useSocket';
import { useChatStore } from '@/stores/useChatStore';
import ChatInput from '@/components/chat/ChatInput';
import MessageBubble from '@/components/chat/MessageBubble';
import { Skeleton } from '@/components/ui/skeleton';
import { Bot, Loader2 } from 'lucide-react';
import api from '@/services/api';

export default function ChatPage() {
  const { id: projectId } = useParams();
  const { sendMessage, emitTyping } = useSocket(projectId);
  const { messages, setMessages, typingUsers, isAITyping, clearChat } = useChatStore();
  const messagesEndRef = useRef(null);

  // Fetch initial messages
  const { isLoading } = useQuery({
    queryKey: ['messages', projectId],
    queryFn: async () => {
      const response = await api.get(`/projects/${projectId}/messages`);
      setMessages(response.data || []);
      return response;
    },
  });

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Clear chat when leaving
  useEffect(() => {
    return () => clearChat();
  }, [projectId, clearChat]);

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-2 pb-4 border-b border-border">
        <h1 className="text-xl font-bold">Project Chat</h1>
        <span className="text-sm text-muted-foreground">
          Type @Gemini to ask the AI mentor
        </span>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 scrollbar-thin">
        {isLoading ? (
          <div className="space-y-4 p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-16 w-64 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
            <Bot className="h-12 w-12 mb-4 opacity-50" />
            <p className="text-lg font-medium">No messages yet</p>
            <p className="text-sm">Start the conversation or ask @Gemini for help!</p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble key={message._id} message={message} />
          ))
        )}

        {/* AI Typing Indicator */}
        {isAITyping && (
          <div className="flex items-center gap-2 px-4 py-2">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/10 border border-primary/20">
              <Bot className="h-4 w-4 text-primary" />
              <Loader2 className="h-3 w-3 animate-spin text-primary" />
              <span className="text-sm text-primary">AI is thinking...</span>
            </div>
          </div>
        )}

        {/* User Typing Indicators */}
        {typingUsers.length > 0 && (
          <div className="px-4 text-sm text-muted-foreground">
            {typingUsers.map((u) => u.name).join(', ')}{' '}
            {typingUsers.length === 1 ? 'is' : 'are'} typing...
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <ChatInput onSend={sendMessage} onTyping={emitTyping} />
    </div>
  );
}
