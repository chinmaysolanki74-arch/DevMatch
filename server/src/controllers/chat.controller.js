/**
 * Chat Controller
 * =================
 * Handles chat message retrieval with cursor-based pagination.
 * Message sending is handled via Socket.io (real-time), but retrieval
 * of history needs a REST endpoint for initial page load.
 */

import Message from '../models/Message.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/projects/:id/messages?cursor=<messageId>&limit=50
 * Retrieve chat messages for a project with cursor-based pagination.
 *
 * Cursor-based pagination is better than offset-based for chat because:
 * 1. New messages don't shift page boundaries
 * 2. No "skipped messages" when scrolling while new messages arrive
 * 3. More efficient MongoDB queries (no skip operations)
 */
export const getMessages = asyncHandler(async (req, res) => {
  const { id: projectId } = req.params;
  const { cursor, limit = 50 } = req.query;
  const messageLimit = Math.min(parseInt(limit), 100); // Cap at 100

  // Build query: if cursor provided, get messages BEFORE that message
  const query = { project: projectId };
  if (cursor) {
    query._id = { $lt: cursor }; // Messages older than the cursor
  }

  const messages = await Message.find(query)
    .populate('sender', 'name avatar')
    .sort({ createdAt: -1 }) // Newest first
    .limit(messageLimit + 1) // Fetch one extra to check if more exist
    .lean();

  // Determine if there are more messages (for infinite scroll)
  const hasMore = messages.length > messageLimit;
  if (hasMore) {
    messages.pop(); // Remove the extra message
  }

  // Reverse so messages are in chronological order for display
  messages.reverse();

  // Next cursor is the oldest message ID in this batch
  const nextCursor = hasMore ? messages[0]?._id : null;

  res.status(200).json(
    ApiResponse.paginated(messages, {
      hasMore,
      nextCursor,
      count: messages.length,
    })
  );
});
