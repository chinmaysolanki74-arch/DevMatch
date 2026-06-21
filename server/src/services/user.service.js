/**
 * User Service
 * ==============
 * Business logic for user-related operations.
 * Separates data access patterns from controller logic.
 */

import User from '../models/User.model.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

export class UserService {
  /**
   * Create a new user from Clerk webhook data.
   * Called when 'user.created' event is received.
   * @param {Object} clerkData - Raw data from Clerk webhook
   * @returns {Object} Created user document
   */
  static async createFromClerk(clerkData) {
    const { id, email_addresses, first_name, last_name, image_url } = clerkData;

    const user = await User.create({
      clerkId: id,
      email: email_addresses?.[0]?.email_address || '',
      name: `${first_name || ''} ${last_name || ''}`.trim() || 'User',
      avatar: image_url || '',
    });

    logger.info(`[UserService] New user created: ${user.email}`);
    return user;
  }

  /**
   * Update user from Clerk webhook data.
   * Called when 'user.updated' event is received.
   * @param {Object} clerkData - Raw data from Clerk webhook
   * @returns {Object} Updated user document
   */
  static async updateFromClerk(clerkData) {
    const { id, email_addresses, first_name, last_name, image_url } = clerkData;

    const user = await User.findOneAndUpdate(
      { clerkId: id },
      {
        email: email_addresses?.[0]?.email_address,
        name: `${first_name || ''} ${last_name || ''}`.trim(),
        avatar: image_url || '',
      },
      { new: true }
    );

    if (!user) {
      logger.warn(`[UserService] Clerk update for unknown user: ${id}`);
      return null;
    }

    logger.info(`[UserService] User updated: ${user.email}`);
    return user;
  }

  /**
   * Delete user from Clerk webhook data.
   * Called when 'user.deleted' event is received.
   * @param {string} clerkId - Clerk user ID
   */
  static async deleteByClerkId(clerkId) {
    const user = await User.findOneAndDelete({ clerkId });

    if (user) {
      logger.info(`[UserService] User deleted: ${user.email}`);
    }

    return user;
  }

  /**
   * Search users by skills for team formation.
   * Finds users whose skills overlap with the requested set.
   * @param {string[]} skills - Skills to search for
   * @param {string} excludeUserId - User ID to exclude (the requester)
   * @param {number} limit - Maximum results to return
   * @returns {Array} Matching users sorted by skill overlap count
   */
  static async searchBySkills(skills, excludeUserId, limit = 20) {
    if (!skills || skills.length === 0) {
      throw ApiError.badRequest('At least one skill is required for search');
    }

    // Find users with any matching skills, exclude the requester
    const users = await User.find({
      skills: { $in: skills },
      _id: { $ne: excludeUserId },
      onboardingComplete: true,
    })
      .select('name avatar skills preferredRoles bio githubProfile')
      .limit(limit)
      .lean();

    // Sort by number of matching skills (most matches first)
    users.sort((a, b) => {
      const aMatches = a.skills.filter((s) => skills.includes(s)).length;
      const bMatches = b.skills.filter((s) => skills.includes(s)).length;
      return bMatches - aMatches;
    });

    return users;
  }
}
