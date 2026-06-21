/**
 * User Controller
 * =================
 * Handles user profile operations: view, update, search.
 * All routes require authentication (requireAuth middleware).
 */

import User from '../models/User.model.js';
import { UserService } from '../services/user.service.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/users/me
 * Get the authenticated user's full profile.
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
  // req.user is attached by requireAuth middleware
  const user = await User.findById(req.user._id).lean();

  res.status(200).json(new ApiResponse(200, user, 'Profile retrieved successfully'));
});

/**
 * PATCH /api/users/me
 * Update the authenticated user's profile.
 * Allows updating: skills, preferredRoles, bio, githubProfile, name, onboardingComplete
 */
export const updateCurrentUser = asyncHandler(async (req, res) => {
  // Whitelist of fields that users can update themselves
  const allowedFields = ['name', 'skills', 'preferredRoles', 'bio', 'githubProfile', 'onboardingComplete'];

  // Build update object from allowed fields only
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  if (Object.keys(updates).length === 0) {
    throw ApiError.badRequest('No valid fields provided for update');
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true, // Return the updated document
    runValidators: true, // Run Mongoose validators on updates
  });

  res.status(200).json(new ApiResponse(200, user, 'Profile updated successfully'));
});

/**
 * GET /api/users/search?skills=react,node&limit=20
 * Search users by skills for team formation.
 * Returns users sorted by skill match count (most matches first).
 */
export const searchUsers = asyncHandler(async (req, res) => {
  const { skills, limit } = req.query;

  if (!skills) {
    throw ApiError.badRequest('Skills query parameter is required (comma-separated)');
  }

  // Parse comma-separated skills string into array
  const skillsArray = skills
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  if (skillsArray.length === 0) {
    throw ApiError.badRequest('At least one valid skill is required');
  }

  const users = await UserService.searchBySkills(
    skillsArray,
    req.user._id,
    parseInt(limit) || 20
  );

  res.status(200).json(new ApiResponse(200, users, `Found ${users.length} matching users`));
});
