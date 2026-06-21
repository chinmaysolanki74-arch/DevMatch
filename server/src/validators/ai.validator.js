/**
 * AI Request Validators
 * =======================
 * Joi schemas for validating AI-related API requests.
 * Ensures proper input before making expensive Gemini API calls.
 */

import Joi from 'joi';

/** Validate idea generation request */
export const generateIdeasSchema = {
  body: Joi.object({
    theme: Joi.string().trim().min(3).max(200).required().messages({
      'string.min': 'Theme must be at least 3 characters',
      'any.required': 'A theme/topic is required for idea generation',
    }),
    teamSize: Joi.number().integer().min(1).max(10).default(4),
    duration: Joi.string().trim().max(50).default('48 hours'),
    techPreferences: Joi.array().items(Joi.string().trim()).max(10).default([]),
  }),
};

/** Validate team formation request */
export const formTeamSchema = {
  body: Joi.object({
    projectId: Joi.string().hex().length(24).required().messages({
      'any.required': 'Project ID is required for team formation',
    }),
  }),
};

/** Validate backlog generation request */
export const generateBacklogSchema = {
  body: Joi.object({
    projectId: Joi.string().hex().length(24).required().messages({
      'any.required': 'Project ID is required for backlog generation',
    }),
  }),
};

/** Validate AI mentor request */
export const mentorSchema = {
  body: Joi.object({
    question: Joi.string().trim().min(5).max(1000).required().messages({
      'string.min': 'Question must be at least 5 characters',
      'any.required': 'A question is required',
    }),
    projectId: Joi.string().hex().length(24).required(),
  }),
};
