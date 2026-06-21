/**
 * Google Gemini AI Configuration
 * ================================
 * Initializes the Google Generative AI client for use across
 * all AI-powered features (idea generation, backlog, mentor, etc.)
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from './env.js';

/**
 * Google Generative AI client instance.
 * All AI service methods use this to access Gemini models.
 */
export const geminiClient = new GoogleGenerativeAI(env.GEMINI_API_KEY);

/**
 * Default generation configuration for structured JSON output.
 * - temperature: 0.8 for creative but coherent responses
 * - responseMimeType: forces Gemini to return valid JSON
 * - maxOutputTokens: generous limit for detailed responses
 */
export const DEFAULT_GENERATION_CONFIG = {
  temperature: 0.8,
  topP: 0.95,
  topK: 40,
  maxOutputTokens: 4096,
  responseMimeType: 'application/json',
};

/**
 * Generation config for the AI mentor (chat context).
 * Higher temperature for more conversational responses.
 * Does NOT force JSON since mentor replies are freeform text.
 */
export const MENTOR_GENERATION_CONFIG = {
  temperature: 0.9,
  topP: 0.95,
  topK: 40,
  maxOutputTokens: 2048,
};
