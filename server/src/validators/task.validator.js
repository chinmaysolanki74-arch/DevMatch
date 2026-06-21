/**
 * Task Request Validators
 * =========================
 * Joi schemas for validating task-related API requests.
 */

import Joi from 'joi';

/** Validate create task request body */
export const createTaskSchema = {
  body: Joi.object({
    title: Joi.string().trim().min(3).max(200).required().messages({
      'string.min': 'Title must be at least 3 characters',
      'string.max': 'Title cannot exceed 200 characters',
      'any.required': 'Task title is required',
    }),
    description: Joi.string().trim().max(2000).default(''),
    status: Joi.string().valid('backlog', 'todo', 'inProgress', 'done').default('backlog'),
    priority: Joi.string().valid('low', 'medium', 'high', 'critical').default('medium'),
    assignee: Joi.string().hex().length(24).allow(null).default(null),
    labels: Joi.array().items(Joi.string().trim()).max(5).default([]),
    dueDate: Joi.date().iso().allow(null).default(null),
  }),
};

/** Validate update task request body */
export const updateTaskSchema = {
  body: Joi.object({
    title: Joi.string().trim().min(3).max(200),
    description: Joi.string().trim().max(2000),
    status: Joi.string().valid('backlog', 'todo', 'inProgress', 'done'),
    priority: Joi.string().valid('low', 'medium', 'high', 'critical'),
    assignee: Joi.string().hex().length(24).allow(null),
    labels: Joi.array().items(Joi.string().trim()).max(5),
    dueDate: Joi.date().iso().allow(null),
    order: Joi.number().integer().min(0),
  }).min(1),
};

/** Validate batch reorder request (for drag-and-drop) */
export const reorderTasksSchema = {
  body: Joi.object({
    tasks: Joi.array()
      .items(
        Joi.object({
          _id: Joi.string().hex().length(24).required(),
          status: Joi.string().valid('backlog', 'todo', 'inProgress', 'done').required(),
          order: Joi.number().integer().min(0).required(),
        })
      )
      .min(1)
      .max(100)
      .required(),
  }),
};
