/**
 * Environment Configuration & Validation
 * ========================================
 * Centralizes all environment variable access and validates them at startup.
 * If any required variable is missing, the server fails fast with a clear error.
 * This prevents cryptic runtime errors from undefined env vars.
 */

import Joi from 'joi';
import dotenv from 'dotenv';

// Load .env file into process.env
dotenv.config();

/**
 * Define the schema for all required environment variables.
 * Using Joi provides type coercion, defaults, and human-readable error messages.
 */
const envSchema = Joi.object({
  // Server
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development')
    .description('Application environment'),
  PORT: Joi.number().default(5000).description('Server port number'),

  // MongoDB
  MONGODB_URI: Joi.string().required().description('MongoDB connection string'),

  // Clerk Authentication
  CLERK_SECRET_KEY: Joi.string().required().description('Clerk secret key for backend verification'),
  CLERK_PUBLISHABLE_KEY: Joi.string()
    .required()
    .description('Clerk publishable key'),
  CLERK_WEBHOOK_SECRET: Joi.string()
    .required()
    .description('Clerk webhook signing secret (from Svix)'),

  // Google Gemini AI
  GEMINI_API_KEY: Joi.string().required().description('Google Gemini API key'),

  // AWS S3
  AWS_ACCESS_KEY_ID: Joi.string().optional().allow('').description('AWS IAM access key'),
  AWS_SECRET_ACCESS_KEY: Joi.string().optional().allow('').description('AWS IAM secret key'),
  AWS_REGION: Joi.string().default('us-east-1').description('AWS region'),
  AWS_S3_BUCKET: Joi.string().optional().allow('').description('S3 bucket name'),

  // Client
  CLIENT_URL: Joi.string()
    .uri()
    .default('http://localhost:5173')
    .description('Frontend URL for CORS'),
})
  .unknown(true) // Allow other env vars (PATH, HOME, etc.)
  .required();

// Validate process.env against schema
const { error, value: validatedEnv } = envSchema.validate(process.env, {
  abortEarly: false, // Report ALL missing vars, not just the first one
  stripUnknown: false,
});

// If validation fails, log all errors and exit
if (error) {
  const errorMessages = error.details.map((detail) => `  - ${detail.message}`).join('\n');
  console.error(`\n❌ Environment validation failed:\n${errorMessages}\n`);
  console.error('💡 Tip: Copy .env.example to .env and fill in your values.\n');
  process.exit(1);
}

/**
 * Export validated environment variables.
 * All consumers import from here instead of accessing process.env directly.
 * This provides a single source of truth with guaranteed types.
 */
export const env = {
  NODE_ENV: validatedEnv.NODE_ENV,
  PORT: validatedEnv.PORT,
  MONGODB_URI: validatedEnv.MONGODB_URI,
  CLERK_SECRET_KEY: validatedEnv.CLERK_SECRET_KEY,
  CLERK_PUBLISHABLE_KEY: validatedEnv.CLERK_PUBLISHABLE_KEY,
  CLERK_WEBHOOK_SECRET: validatedEnv.CLERK_WEBHOOK_SECRET,
  GEMINI_API_KEY: validatedEnv.GEMINI_API_KEY,
  AWS_ACCESS_KEY_ID: validatedEnv.AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY: validatedEnv.AWS_SECRET_ACCESS_KEY,
  AWS_REGION: validatedEnv.AWS_REGION,
  AWS_S3_BUCKET: validatedEnv.AWS_S3_BUCKET,
  CLIENT_URL: validatedEnv.CLIENT_URL,
  IS_PRODUCTION: validatedEnv.NODE_ENV === 'production',
  IS_DEVELOPMENT: validatedEnv.NODE_ENV === 'development',
};
