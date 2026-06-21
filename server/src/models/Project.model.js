/**
 * Project Model
 * ==============
 * Represents a hackathon/collaboration project.
 * Contains team members, tech stack, and status tracking.
 * Each project has its own Kanban board (tasks), chat room, and files.
 */

import mongoose from 'mongoose';
import crypto from 'crypto';

const projectSchema = new mongoose.Schema(
  {
    /** Project title displayed on cards and headers */
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },

    /** Detailed description for context and AI features */
    description: {
      type: String,
      required: [true, 'Project description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },

    /** Technologies used - powers AI matching and display badges */
    techStack: {
      type: [String],
      default: [],
    },

    /** User who created the project (has admin privileges) */
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Project must have an owner'],
      index: true,
    },

    /** All team members including the owner */
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],

    /** Project lifecycle status */
    status: {
      type: String,
      enum: {
        values: ['planning', 'active', 'completed', 'archived'],
        message: '{VALUE} is not a valid project status',
      },
      default: 'planning',
    },

    /** Unique code for joining the project (shareable link) */
    inviteCode: {
      type: String,
      unique: true,
      sparse: true, // Allows null values without unique constraint violation
    },

    /** Maximum team size limit */
    maxMembers: {
      type: Number,
      default: 5,
      min: [2, 'Team must have at least 2 members'],
      max: [10, 'Team cannot exceed 10 members'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

/**
 * Virtual: Access all tasks associated with this project.
 * Used for populating the Kanban board.
 */
projectSchema.virtual('tasks', {
  ref: 'Task',
  localField: '_id',
  foreignField: 'project',
});

/**
 * Virtual: Access all messages in this project's chat.
 */
projectSchema.virtual('messages', {
  ref: 'Message',
  localField: '_id',
  foreignField: 'project',
});

/**
 * Pre-save hook: Ensure the owner is always in the members array.
 * Prevents edge cases where the creator isn't listed as a member.
 */
projectSchema.pre('save', function (next) {
  if (this.owner && !this.members.some((m) => m.equals(this.owner))) {
    this.members.push(this.owner);
  }
  next();
});

/**
 * Pre-save hook: Auto-generate invite code if not set.
 * Uses crypto for URL-safe random strings.
 */
projectSchema.pre('save', function (next) {
  if (!this.inviteCode) {
    this.inviteCode = crypto.randomBytes(6).toString('hex'); // 12-char hex string
  }
  next();
});

/** Compound index for efficient member-based queries */
projectSchema.index({ members: 1 });
projectSchema.index({ status: 1, createdAt: -1 });

export default mongoose.model('Project', projectSchema);
