/**
 * Authentication & Authorization Middleware
 * ===========================================
 * Provides two middleware functions:
 * 1. requireAuth - Verifies Clerk JWT token and attaches user to request
 * 2. requireProjectMember - Ensures authenticated user is a project member
 *
 * Usage in routes:
 *   router.get('/protected', requireAuth, controller);
 *   router.get('/project/:id', requireAuth, requireProjectMember, controller);
 */

import { verifyToken } from '@clerk/express';
import { clerkClient } from '../config/clerk.js';
import User from '../models/User.model.js';
import Project from '../models/Project.model.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Verify Clerk session token from Authorization header.
 * Extracts the Bearer token, verifies with Clerk, and attaches
 * the MongoDB user document to req.user for downstream handlers.
 */
export const requireAuth = asyncHandler(async (req, res, next) => {
  // Extract token from Authorization header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Authentication required. Please sign in.');
  }

  const token = authHeader.replace('Bearer ', '');

  try {
    // Verify the JWT with Clerk's backend SDK
    const sessionClaims = await verifyToken(token, {
      secretKey: process.env.CLERK_SECRET_KEY,
    });

    if (!sessionClaims || !sessionClaims.sub) {
      throw ApiError.unauthorized('Invalid session token');
    }

    // Find the corresponding user in our database
    let user = await User.findOne({ clerkId: sessionClaims.sub });

    if (!user) {
      try {
        // Fallback: Lazy creation for local development when webhooks are missed
        const clerkUser = await clerkClient.users.getUser(sessionClaims.sub);
        
        user = await User.create({
          clerkId: clerkUser.id,
          email: clerkUser.emailAddresses?.[0]?.emailAddress || '',
          name: `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim() || 'User',
          avatar: clerkUser.imageUrl || '',
        });
      } catch (err) {
        throw ApiError.unauthorized(
          'User profile not found. Please complete the signup process.'
        );
      }
    }

    // Attach user data to request for downstream middleware/controllers
    req.user = user;
    req.clerkUserId = sessionClaims.sub;
    next();
  } catch (error) {
    console.error('[Clerk Verification Error]:', error);
    // If it's already an ApiError, rethrow it
    if (error instanceof ApiError) throw error;

    // Clerk verification errors
    throw ApiError.unauthorized('Session expired or invalid. Please sign in again.');
  }
});

/**
 * Verify that the authenticated user is a member of the requested project.
 * Must be used AFTER requireAuth middleware.
 * Looks for project ID in: req.params.id, req.params.projectId, or req.body.projectId
 */
export const requireProjectMember = asyncHandler(async (req, res, next) => {
  // Determine project ID from various possible sources
  const projectId = req.params.id || req.params.projectId || req.body.projectId;

  if (!projectId) {
    throw ApiError.badRequest('Project ID is required');
  }

  // Fetch the project and check membership
  const project = await Project.findById(projectId);

  if (!project) {
    throw ApiError.notFound('Project not found');
  }

  // Check if the authenticated user is in the members array
  const isMember = project.members.some((memberId) => memberId.equals(req.user._id));

  if (!isMember) {
    throw ApiError.forbidden('You are not a member of this project');
  }

  // Attach project to request for downstream use
  req.project = project;
  next();
});

/**
 * Verify that the authenticated user is the owner of the project.
 * Used for destructive operations (delete project, remove members, etc.)
 * Must be used AFTER requireAuth middleware.
 */
export const requireProjectOwner = asyncHandler(async (req, res, next) => {
  const projectId = req.params.id || req.params.projectId;

  if (!projectId) {
    throw ApiError.badRequest('Project ID is required');
  }

  const project = await Project.findById(projectId);

  if (!project) {
    throw ApiError.notFound('Project not found');
  }

  if (!project.owner.equals(req.user._id)) {
    throw ApiError.forbidden('Only the project owner can perform this action');
  }

  req.project = project;
  next();
});
