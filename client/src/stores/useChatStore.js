/**
 * Chat Store (Zustand)
 * ======================
 * Manages real-time chat state: messages, typing indicators, AI status.
 * Updated by Socket.io event handlers.
 */

import { create } from 'zustand';

export const useChatStore = create((set) => ({
  /** Array of message objects for the current project chat */
  messages: [],

  /** Users currently typing in the chat */
  typingUsers: [],

  /** Whether the AI mentor is generating a response */
  isAITyping: false,

  /** Set initial messages (from API fetch) */
  setMessages: (messages) => set({ messages }),

  /** Add a new message to the list (from socket event) */
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  /** Prepend older messages (for infinite scroll backward) */
  prependMessages: (olderMessages) =>
    set((state) => ({
      messages: [...olderMessages, ...state.messages],
    })),

  /** Update typing indicator for a user */
  setTypingUser: (user, isTyping) =>
    set((state) => ({
      typingUsers: isTyping
        ? [...state.typingUsers.filter((u) => u._id !== user._id), user]
        : state.typingUsers.filter((u) => u._id !== user._id),
    })),

  /** Set AI typing indicator */
  setAITyping: (isTyping) => set({ isAITyping: isTyping }),

  /** Clear all chat state (when leaving a project) */
  clearChat: () => set({ messages: [], typingUsers: [], isAITyping: false }),
}));
