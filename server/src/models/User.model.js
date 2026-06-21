/**
 * User Model
 * ============
 * Represents application users, synced from Clerk via webhooks.
 * Stores developer profile data: skills, roles, bio, GitHub link.
 * The clerkId field is the bridge between Clerk auth and our database.
 */

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    /** Clerk's unique user identifier - the auth bridge */
    clerkId: {
      type: String,
      required: [true, 'Clerk ID is required'],
      unique: true,
      index: true,
    },

    /** User's primary email from Clerk */
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },

    /** Display name (first + last from Clerk, editable later) */
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },

    /** Profile picture URL (from Clerk's social login or uploaded) */
    avatar: {
      type: String,
      default: '',
    },

    /** Technical skills for matching and discovery */
    skills: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 20,
        message: 'Maximum 20 skills allowed',
      },
    },

    /** Preferred team roles for AI team formation */
    preferredRoles: {
      type: [String],
      enum: {
        values: ['frontend', 'backend', 'fullstack', 'devops', 'design', 'ml', 'mobile', 'pm'],
        message: '{VALUE} is not a valid role',
      },
      default: [],
    },

    /** GitHub profile URL for portfolio linking */
    githubProfile: {
      type: String,
      default: '',
      trim: true,
    },

    /** Short bio for profile display */
    bio: {
      type: String,
      default: '',
      maxlength: [500, 'Bio cannot exceed 500 characters'],
    },

    /** Tracks whether user completed the onboarding flow */
    onboardingComplete: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt automatically
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

/**
 * Virtual: Get all projects where this user is a member.
 * Avoids storing project references on the user document (denormalization).
 */
userSchema.virtual('projects', {
  ref: 'Project',
  localField: '_id',
  foreignField: 'members',
});

/**
 * Index: Enable text search on skills for the team formation feature.
 */
userSchema.index({ skills: 1 });

export default mongoose.model('User', userSchema);
