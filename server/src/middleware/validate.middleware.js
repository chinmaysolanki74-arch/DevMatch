/**
 * Request Validation Middleware
 * ==============================
 * Generic middleware factory that validates request data against Joi schemas.
 * Supports validating body, params, and query separately or together.
 *
 * Usage:
 *   import { createProjectSchema } from '../validators/project.validator.js';
 *   router.post('/projects', validate(createProjectSchema), controller);
 */

import { ApiError } from '../utils/ApiError.js';

/**
 * Creates a validation middleware from a Joi schema.
 * @param {Object} schema - Joi schema object with optional body, params, query keys
 * @returns {Function} Express middleware function
 *
 * Example schema:
 *   { body: Joi.object({ title: Joi.string().required() }) }
 */
export const validate = (schema) => {
  return (req, res, next) => {
    const validationErrors = [];

    // Validate each part of the request that has a schema defined
    ['body', 'params', 'query'].forEach((key) => {
      if (schema[key]) {
        const { error } = schema[key].validate(req[key], {
          abortEarly: false, // Report all errors, not just the first
          stripUnknown: true, // Remove unknown fields (security)
          allowUnknown: false,
        });

        if (error) {
          const errors = error.details.map((detail) => ({
            field: detail.path.join('.'),
            message: detail.message.replace(/"/g, ''),
          }));
          validationErrors.push(...errors);
        }
      }
    });

    // If there are validation errors, throw an ApiError
    if (validationErrors.length > 0) {
      throw new ApiError(400, 'Validation failed', validationErrors);
    }

    next();
  };
};
