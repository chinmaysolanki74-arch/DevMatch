/**
 * Chat Input
 * ============
 * Message input with send button and typing indicator emission.
 */

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';

export default function ChatInput({ onSend, onTyping }) {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    onSend(message.trim());
    setMessage('');
    setIsTyping(false);
    onTyping(false);
  };

  const handleChange = (e) => {
    setMessage(e.target.value);

    // Emit typing indicator
    if (!isTyping) {
      setIsTyping(true);
      onTyping(true);
    }

    // Stop typing after 2 seconds of inactivity
    clearTimeout(window.__typingTimeout);
    window.__typingTimeout = setTimeout(() => {
      setIsTyping(false);
      onTyping(false);
    }, 2000);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 pt-4 border-t border-border">
      <Input
        value={message}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder="Type a message... (use @Gemini for AI help)"
        className="flex-1"
        autoComplete="off"
      />
      <Button type="submit" size="icon" disabled={!message.trim()}>
        <Send className="h-4 w-4" />
      </Button>
    </form>
  );
}
