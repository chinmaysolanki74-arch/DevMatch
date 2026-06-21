/**
 * Socket.io Hook
 * ================
 * Manages WebSocket connection lifecycle for a project room.
 * Handles connection, disconnection, and event listeners.
 * Integrates with Clerk for authentication and Zustand for state.
 */

import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '@clerk/clerk-react';
import { useChatStore } from '../stores/useChatStore';
import { useKanbanStore } from '../stores/useKanbanStore';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

/**
 * Custom hook for Socket.io connection management.
 * Connects to a project room and sets up event listeners.
 *
 * @param {string} projectId - Project ID to join the room for
 * @returns {{ sendMessage, emitTyping, emitTaskUpdate }}
 */
export const useSocket = (projectId) => {
  const socketRef = useRef(null);
  const { getToken } = useAuth();
  const { addMessage, setTypingUser, setAITyping } = useChatStore();
  const { addOrUpdateTask } = useKanbanStore();

  useEffect(() => {
    if (!projectId) return;

    let mounted = true;

    const connectSocket = async () => {
      try {
        const token = await getToken();

        // Create socket connection with auth token
        socketRef.current = io(SOCKET_URL, {
          auth: { token },
          transports: ['websocket', 'polling'],
          reconnection: true,
          reconnectionAttempts: 5,
          reconnectionDelay: 1000,
        });

        // ─── Connection Events ─────────────────────────────────
        socketRef.current.on('connect', () => {
          if (mounted && projectId) {
            socketRef.current.emit('join-project', projectId);
          }
        });

        socketRef.current.on('connect_error', (error) => {
          console.error('[Socket] Connection error:', error.message);
        });

        // ─── Chat Events ───────────────────────────────────────
        socketRef.current.on('new-message', (message) => {
          if (mounted) addMessage(message);
        });

        socketRef.current.on('user-typing', ({ user, isTyping }) => {
          if (mounted) setTypingUser(user, isTyping);
        });

        socketRef.current.on('ai-typing', (isTyping) => {
          if (mounted) setAITyping(isTyping);
        });

        socketRef.current.on('ai-error', ({ message }) => {
          console.error('[Socket] AI Error:', message);
        });

        // ─── Kanban Events ─────────────────────────────────────
        socketRef.current.on('task-changed', (task) => {
          if (mounted) addOrUpdateTask(task);
        });

        // ─── Room Events ───────────────────────────────────────
        socketRef.current.on('user-joined', ({ user }) => {
          // Could show a toast notification
          console.log(`${user.name} joined the project`);
        });

        socketRef.current.on('user-left', ({ userId }) => {
          console.log(`User ${userId} left the project`);
        });
      } catch (error) {
        console.error('[Socket] Failed to connect:', error);
      }
    };

    connectSocket();

    // Cleanup: leave room and disconnect on unmount
    return () => {
      mounted = false;
      if (socketRef.current) {
        socketRef.current.emit('leave-project', projectId);
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [projectId, getToken, addMessage, setTypingUser, setAITyping, addOrUpdateTask]);

  /**
   * Send a chat message to the current project room.
   */
  const sendMessage = useCallback(
    (content) => {
      if (socketRef.current && projectId) {
        socketRef.current.emit('send-message', { projectId, content });
      }
    },
    [projectId]
  );

  /**
   * Emit typing indicator to other room members.
   */
  const emitTyping = useCallback(
    (isTyping) => {
      if (socketRef.current && projectId) {
        socketRef.current.emit('typing', { projectId, isTyping });
      }
    },
    [projectId]
  );

  /**
   * Emit a task update event to sync other clients' Kanban boards.
   */
  const emitTaskUpdate = useCallback(
    (task) => {
      if (socketRef.current && projectId) {
        socketRef.current.emit('task-updated', { projectId, task });
      }
    },
    [projectId]
  );

  return { sendMessage, emitTyping, emitTaskUpdate };
};
