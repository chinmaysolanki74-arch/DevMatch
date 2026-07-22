/**
 * Socket.io Real-Time Communication
 * ====================================
 * Handles WebSocket connections for:
 * - Project chat rooms (join/leave/send messages)
 * - @Gemini AI mentor commands in chat
 * - Real-time task board updates (DnD sync across clients)
 * - Typing indicators
 *
 * Architecture:
 * - Each project has its own room: `project:{projectId}`
 * - Socket auth uses Clerk JWT verification
 * - AI mentor responses are broadcast to the entire room
 */

import { Server } from 'socket.io';
import { verifyToken } from '@clerk/express';
import { clerkClient } from './config/clerk.js';
import User from './models/User.model.js';
import Message from './models/Message.model.js';
import Project from './models/Project.model.js';
import { GeminiService } from './services/gemini.service.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';

/** Socket.io server instance (module-level singleton) */
let io;

/**
 * Initialize Socket.io on the HTTP server.
 * Sets up authentication middleware and event handlers.
 * @param {http.Server} httpServer - The HTTP server to attach to
 * @returns {Server} Socket.io server instance
 */
export const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: env.CLIENT_URL,
      methods: ['GET', 'POST'],
      credentials: true,
    },
    // Connection settings for reliability
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // ─── Authentication Middleware ────────────────────────────────────
  // Verify Clerk JWT before allowing socket connection
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication token required'));
      }

      // Verify the JWT with Clerk
      const sessionClaims = await verifyToken(token, {
        secretKey: process.env.CLERK_SECRET_KEY,
      });

      if (!sessionClaims || !sessionClaims.sub) {
        return next(new Error('Invalid authentication token'));
      }

      // Find the user in our database
      const user = await User.findOne({ clerkId: sessionClaims.sub })
        .select('name avatar _id')
        .lean();

      if (!user) {
        return next(new Error('User not found'));
      }

      // Attach user to socket for use in event handlers
      socket.user = user;
      next();
    } catch (error) {
      logger.error('[Socket] Auth middleware error:', error.message);
      next(new Error('Authentication failed'));
    }
  });

  // ─── Connection Handler ───────────────────────────────────────────
  io.on('connection', (socket) => {
    logger.info(`[Socket] User connected: ${socket.user.name} (${socket.id})`);

    // ─── Join Project Room ──────────────────────────────────────────
    socket.on('join-project', (projectId) => {
      const room = `project:${projectId}`;
      socket.join(room);

      // Notify other room members
      socket.to(room).emit('user-joined', {
        user: {
          _id: socket.user._id,
          name: socket.user.name,
          avatar: socket.user.avatar,
        },
      });

      logger.debug(`[Socket] ${socket.user.name} joined room: ${room}`);
    });

    // ─── Leave Project Room ─────────────────────────────────────────
    socket.on('leave-project', (projectId) => {
      const room = `project:${projectId}`;
      socket.leave(room);

      socket.to(room).emit('user-left', {
        userId: socket.user._id,
      });

      logger.debug(`[Socket] ${socket.user.name} left room: ${room}`);
    });

    // ─── Send Message ───────────────────────────────────────────────
    socket.on('send-message', async ({ projectId, content }) => {
      try {
        const room = `project:${projectId}`;

        // Save message to database
        const message = await Message.create({
          content,
          sender: socket.user._id,
          project: projectId,
        });

        // Populate sender info for the broadcast
        const populated = await Message.findById(message._id)
          .populate('sender', 'name avatar')
          .lean();

        // Broadcast to ALL room members (including sender for confirmation)
        io.to(room).emit('new-message', populated);

        // ─── Detect @Gemini Command ───────────────────────────────
        if (content.toLowerCase().startsWith('@gemini')) {
          await handleAIMentorCommand(socket, projectId, content, room);
        }
      } catch (error) {
        logger.error('[Socket] Error sending message:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // ─── Typing Indicator ───────────────────────────────────────────
    socket.on('typing', ({ projectId, isTyping }) => {
      const room = `project:${projectId}`;
      socket.to(room).emit('user-typing', {
        user: { _id: socket.user._id, name: socket.user.name },
        isTyping,
      });
    });

    // ─── Task Board Update (Real-time sync) ─────────────────────────
    socket.on('task-updated', ({ projectId, task }) => {
      const room = `project:${projectId}`;
      // Broadcast to OTHER room members (sender already updated locally)
      socket.to(room).emit('task-changed', task);
    });

    // ─── Disconnect ─────────────────────────────────────────────────
    socket.on('disconnect', (reason) => {
      logger.info(`[Socket] User disconnected: ${socket.user.name} (${reason})`);
    });
  });

  logger.info('[Socket] Socket.io initialized successfully');
  return io;
};

/**
 * Handle @Gemini AI mentor commands in chat.
 * Extracts the question, fetches project context, calls Gemini,
 * and broadcasts the AI response to the room.
 */
async function handleAIMentorCommand(socket, projectId, content, room) {
  // Extract the actual question (strip "@Gemini" prefix)
  const question = content.replace(/@gemini\s*/i, '').trim();

  if (!question) {
    io.to(room).emit('ai-error', { message: 'Please provide a question after @Gemini' });
    return;
  }

  // Notify room that AI is generating a response
  io.to(room).emit('ai-typing', true);

  try {
    // Fetch project context for relevant answers
    const project = await Project.findById(projectId).select('title description techStack').lean();

    // Call Gemini AI service
    const aiResult = await GeminiService.mentorResponse({
      question,
      projectContext: project,
      chatHistory: [], // Could pass recent messages for context
    });

    // Save AI response as a message in the database
    const aiMessage = await Message.create({
      content: aiResult.answer || JSON.stringify(aiResult),
      sender: socket.user._id, // Attributed to the asking user
      project: projectId,
      isAI: true,
      codeSnippet: aiResult.codeSnippet || { language: '', code: '' },
    });

    const populatedAI = await Message.findById(aiMessage._id)
      .populate('sender', 'name avatar')
      .lean();

    // Broadcast AI response to the room
    io.to(room).emit('new-message', populatedAI);
  } catch (error) {
    logger.error('[Socket] AI Mentor error:', error.message);
    io.to(room).emit('ai-error', {
      message: 'AI mentor is temporarily unavailable. Please try again.',
    });
  } finally {
    // Always clear the typing indicator
    io.to(room).emit('ai-typing', false);
  }
}

/**
 * Get the Socket.io server instance.
 * Used by controllers that need to emit events outside of socket handlers.
 * @returns {Server} Socket.io server instance
 * @throws {Error} If Socket.io hasn't been initialized yet
 */
export const getIO = () => {
  if (!io) {
    throw new Error('Socket.io has not been initialized. Call initializeSocket() first.');
  }
  return io;
};
