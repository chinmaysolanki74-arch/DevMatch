/**
 * Project Controller
 * ====================
 * CRUD operations for projects plus team management (join/invite).
 * Projects are the core entity - they contain tasks, messages, and files.
 */

import Project from '../models/Project.model.js';
import Task from '../models/Task.model.js';
import Message from '../models/Message.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/projects
 * List all projects the authenticated user is a member of.
 * Populates owner and members with basic info.
 */
export const getProjects = asyncHandler(async (req, res) => {
  console.log(`[DEBUG] getProjects called by user: ${req.user._id} (Clerk: ${req.user.clerkId})`);
  const projects = await Project.find({ members: req.user._id })
    .populate('owner', 'name avatar')
    .populate('members', 'name avatar')
    .sort({ updatedAt: -1 })
    .lean();
  
  console.log(`[DEBUG] Found ${projects.length} projects for user ${req.user._id}`);
  res.status(200).json(new ApiResponse(200, projects));
});

/**
 * GET /api/projects/:id
 * Get a single project with full details.
 * Requires project membership (enforced by middleware).
 */
export const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id)
    .populate('owner', 'name avatar email')
    .populate('members', 'name avatar email skills preferredRoles')
    .lean();

  if (!project) {
    throw ApiError.notFound('Project not found');
  }

  res.status(200).json(new ApiResponse(200, project));
});

/**
 * POST /api/projects
 * Create a new project. The authenticated user becomes the owner and first member.
 */
export const createProject = asyncHandler(async (req, res) => {
  const { title, description, techStack, maxMembers } = req.body;

  const project = await Project.create({
    title,
    description,
    techStack,
    maxMembers,
    owner: req.user._id,
    members: [req.user._id], // Owner is automatically the first member
  });

  // Populate for response
  const populated = await Project.findById(project._id)
    .populate('owner', 'name avatar')
    .populate('members', 'name avatar');

  res.status(201).json(new ApiResponse(201, populated, 'Project created successfully'));
});

/**
 * PATCH /api/projects/:id
 * Update project details. Only the project owner can update.
 */
export const updateProject = asyncHandler(async (req, res) => {
  const { title, description, techStack, status, maxMembers } = req.body;

  // req.project is attached by requireProjectOwner middleware
  const project = await Project.findByIdAndUpdate(
    req.params.id,
    { title, description, techStack, status, maxMembers },
    { new: true, runValidators: true }
  )
    .populate('owner', 'name avatar')
    .populate('members', 'name avatar');

  res.status(200).json(new ApiResponse(200, project, 'Project updated successfully'));
});

/**
 * DELETE /api/projects/:id
 * Delete a project and all associated data (tasks, messages).
 * Only the project owner can delete. This is irreversible.
 */
export const deleteProject = asyncHandler(async (req, res) => {
  const projectId = req.params.id;

  // Delete associated data in parallel
  await Promise.all([
    Task.deleteMany({ project: projectId }),
    Message.deleteMany({ project: projectId }),
    Project.findByIdAndDelete(projectId),
  ]);

  res.status(200).json(new ApiResponse(200, null, 'Project and all associated data deleted'));
});

/**
 * POST /api/projects/join
 * Join a project using an invite code.
 * Checks team capacity before allowing join.
 */
export const joinProject = asyncHandler(async (req, res) => {
  const { inviteCode } = req.body;

  const project = await Project.findOne({ inviteCode });

  if (!project) {
    throw ApiError.notFound('Invalid invite code. Project not found.');
  }

  // Check if user is already a member
  if (project.members.some((m) => m.equals(req.user._id))) {
    throw ApiError.conflict('You are already a member of this project');
  }

  // Check team capacity
  if (project.members.length >= project.maxMembers) {
    throw ApiError.badRequest('This project has reached its maximum team size');
  }

  // Add user to members array
  project.members.push(req.user._id);
  await project.save();

  const populated = await Project.findById(project._id)
    .populate('owner', 'name avatar')
    .populate('members', 'name avatar');

  res.status(200).json(new ApiResponse(200, populated, 'Successfully joined the project!'));
});
