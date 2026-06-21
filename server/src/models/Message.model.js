/**
 * Message Model
 * ==============
 * Represents a chat message within a project's workspace.
 * Supports both human messages and AI mentor responses.
 * Code snippets get special treatment for syntax highlighting on the frontend.
 */

import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    /** Message text content */
    content: {
      type: String,
      required: [true, 'Message content is required'],
      maxlength: [5000, 'Message cannot exceed 5000 characters'],
    },

    /** User who sent the message (or who triggered the AI response) */
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Message must have a sender'],
    },

    /** Project chat room this message belongs to */
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Message must belong to a project'],
      index: true,
    },

    /** Flag indicating this is an AI-generated response */
    isAI: {
      type: Boolean,
      default: false,
    },

    /** Optional code snippet (rendered with syntax highlighting on frontend) */
    codeSnippet: {
      language: { type: String, default: '' },
      code: { type: String, default: '' },
    },

    /** Reference to parent message for reply threading */
    replyTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Message',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Compound index: Optimizes cursor-based pagination for chat.
 * Query pattern: Message.find({ project }).sort({ createdAt: -1 }).limit(50)
 */
messageSchema.index({ project: 1, createdAt: -1 });

export default mongoose.model('Message', messageSchema);
