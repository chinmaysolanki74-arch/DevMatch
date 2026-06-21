/**
 * AI Controller
 * ===============
 * Handles all AI-powered endpoints using the Gemini service.
 * Each endpoint validates input, calls Gemini, and returns structured results.
 * Rate-limited to prevent abuse of the Gemini API.
 */

import { GeminiService } from '../services/gemini.service.js';
import { UserService } from '../services/user.service.js';
import Project from '../models/Project.model.js';
import User from '../models/User.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * POST /api/ai/generate-ideas
 * Generate hackathon project ideas based on a theme.
 * Returns 3 unique ideas with tech stacks and architecture suggestions.
 */
export const generateIdeas = asyncHandler(async (req, res) => {
  const { theme, teamSize, duration, techPreferences } = req.body;

  const result = await GeminiService.generateIdeas({
    theme,
    teamSize,
    duration,
    techPreferences,
  });

  res.status(200).json(
    new ApiResponse(200, result, 'Project ideas generated successfully')
  );
});

/**
 * POST /api/ai/form-team
 * Suggest optimal team composition for a project.
 * Queries available users and asks Gemini to recommend team roles.
 */
export const formTeam = asyncHandler(async (req, res) => {
  const { projectId } = req.body;

  // Fetch the project details for context
  const project = await Project.findById(projectId);
  if (!project) {
    throw ApiError.notFound('Project not found');
  }

  // Find available users with relevant skills (exclude current members)
  const availableUsers = await User.find({
    _id: { $nin: project.members },
    onboardingComplete: true,
    skills: { $exists: true, $ne: [] },
  })
    .select('name skills preferredRoles')
    .limit(30)
    .lean();

  if (availableUsers.length === 0) {
    return res.status(200).json(
      new ApiResponse(200, {
        recommendations: [],
        teamAnalysis: {
          strengths: [],
          gaps: ['No available users found with matching skills'],
          suggestion: 'Invite more users to the platform to enable AI team formation.',
        },
      }, 'No available users for team formation')
    );
  }

  // Format members for the prompt
  const formattedMembers = availableUsers.map((u) => ({
    id: u._id.toString(),
    name: u.name,
    skills: u.skills,
    preferredRoles: u.preferredRoles,
  }));

  const result = await GeminiService.formTeam({
    projectDescription: project.description,
    requiredTechStack: project.techStack,
    availableMembers: formattedMembers,
  });

  res.status(200).json(
    new ApiResponse(200, result, 'Team recommendations generated successfully')
  );
});

/**
 * POST /api/ai/generate-backlog
 * Generate a task backlog for a project's Kanban board.
 * Creates 12-15 structured tasks based on the project description.
 */
export const generateBacklog = asyncHandler(async (req, res) => {
  const { projectId } = req.body;

  // Fetch project details for context
  const project = await Project.findById(projectId);
  if (!project) {
    throw ApiError.notFound('Project not found');
  }

  const result = await GeminiService.generateBacklog({
    projectTitle: project.title,
    projectDescription: project.description,
    techStack: project.techStack,
  });

  res.status(200).json(
    new ApiResponse(200, result, 'Task backlog generated successfully')
  );
});

/**
 * POST /api/ai/mentor
 * Get an AI mentor response for a technical question.
 * Provides project-aware context for relevant answers.
 */
export const getMentorResponse = asyncHandler(async (req, res) => {
  const { question, projectId } = req.body;

  // Fetch project context for relevant answers
  const project = await Project.findById(projectId).lean();
  if (!project) {
    throw ApiError.notFound('Project not found');
  }

  const result = await GeminiService.mentorResponse({
    question,
    projectContext: project,
    chatHistory: [], // Could be enhanced with recent messages
  });

  res.status(200).json(
    new ApiResponse(200, result, 'AI mentor response generated')
  );
});
