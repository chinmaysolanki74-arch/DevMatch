/**
 * Project Request Validators
 * ============================
 * Joi schemas for validating project-related API requests.
 * Used with the validate middleware to ensure data integrity.
 */

import Joi from 'joi';

/** Validate create project request body */
export const createProjectSchema = {
  body: Joi.object({
    title: Joi.string().trim().min(3).max(150).required().messages({
      'string.min': 'Title must be at least 3 characters',
      'string.max': 'Title cannot exceed 150 characters',
      'any.required': 'Project title is required',
    }),
    description: Joi.string().trim().min(10).max(2000).required().messages({
      'string.min': 'Description must be at least 10 characters',
      'string.max': 'Description cannot exceed 2000 characters',
      'any.required': 'Project description is required',
    }),
    techStack: Joi.array().items(Joi.string().trim()).max(15).default([]),
    maxMembers: Joi.number().integer().min(2).max(10).default(5),
  }),
};

/** Validate update project request body */
export const updateProjectSchema = {
  body: Joi.object({
    title: Joi.string().trim().min(3).max(150),
    description: Joi.string().trim().min(10).max(2000),
    techStack: Joi.array().items(Joi.string().trim()).max(15),
    status: Joi.string().valid('planning', 'active', 'completed', 'archived'),
    maxMembers: Joi.number().integer().min(2).max(10),
  }).min(1), // At least one field must be provided
};

/** Validate join project request */
export const joinProjectSchema = {
  body: Joi.object({
    inviteCode: Joi.string().trim().required().messages({
      'any.required': 'Invite code is required to join a project',
    }),
  }),
};
