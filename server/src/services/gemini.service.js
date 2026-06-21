/**
 * Gemini AI Service
 * ===================
 * Centralized service for all Google Gemini API interactions.
 * Handles prompt construction, API calls, and response parsing.
 * All methods return parsed JSON objects (Gemini is configured for JSON output).
 *
 * Design Decision: Using a class with static methods for namespace organization
 * without requiring instantiation. Each method maps to a specific AI feature.
 */

import { geminiClient, DEFAULT_GENERATION_CONFIG, MENTOR_GENERATION_CONFIG } from '../config/gemini.js';
import { buildIdeaPrompt } from '../prompts/ideaGeneration.prompt.js';
import { buildTeamPrompt } from '../prompts/teamFormation.prompt.js';
import { buildBacklogPrompt } from '../prompts/taskBacklog.prompt.js';
import { buildMentorPrompt } from '../prompts/aiMentor.prompt.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';

export class GeminiService {
  /**
   * Generate hackathon project ideas based on a theme.
   * @param {Object} params - { theme, teamSize, duration, techPreferences }
   * @returns {Object} Parsed JSON with ideas array
   */
  static async generateIdeas({ theme, teamSize, duration, techPreferences }) {
    const prompt = buildIdeaPrompt({ theme, teamSize, duration, techPreferences });
    return this.#callGemini(prompt, DEFAULT_GENERATION_CONFIG, 'generateIdeas');
  }

  /**
   * Suggest optimal team composition for a project.
   * @param {Object} params - { projectDescription, requiredTechStack, availableMembers }
   * @returns {Object} Parsed JSON with recommendations and team analysis
   */
  static async formTeam({ projectDescription, requiredTechStack, availableMembers }) {
    const prompt = buildTeamPrompt({ projectDescription, requiredTechStack, availableMembers });
    return this.#callGemini(prompt, DEFAULT_GENERATION_CONFIG, 'formTeam');
  }

  /**
   * Generate a task backlog for a project's Kanban board.
   * @param {Object} params - { projectTitle, projectDescription, techStack }
   * @returns {Object} Parsed JSON with tasks array
   */
  static async generateBacklog({ projectTitle, projectDescription, techStack }) {
    const prompt = buildBacklogPrompt({ projectTitle, projectDescription, techStack });
    return this.#callGemini(prompt, DEFAULT_GENERATION_CONFIG, 'generateBacklog');
  }

  /**
   * Get AI mentor response for a chat question.
   * @param {Object} params - { question, projectContext, chatHistory }
   * @returns {Object} Parsed JSON with answer, codeSnippet, followUpSuggestions
   */
  static async mentorResponse({ question, projectContext, chatHistory }) {
    const prompt = buildMentorPrompt({ question, projectContext, chatHistory });
    // Mentor uses JSON config too for structured response parsing
    return this.#callGemini(prompt, DEFAULT_GENERATION_CONFIG, 'mentorResponse');
  }

  /**
   * Private method: Execute a Gemini API call with error handling.
   * @param {string} prompt - The constructed prompt text
   * @param {Object} generationConfig - Model configuration
   * @param {string} operation - Operation name for logging
   * @returns {Object} Parsed JSON response
   * @throws {ApiError} On API failure or invalid response format
   */
  static async #callGemini(prompt, generationConfig, operation) {
    try {
      logger.debug(`[Gemini] Calling ${operation}...`);

      // Get the generative model with configuration
      const model = geminiClient.getGenerativeModel({
        model: 'gemini-1.5-flash', // Fast, cost-effective model
        generationConfig,
      });

      // Generate content from the prompt
      const result = await model.generateContent(prompt);
      const response = result.response;
      const text = response.text();

      // Parse the JSON response
      const parsed = JSON.parse(text);

      logger.debug(`[Gemini] ${operation} completed successfully`);
      return parsed;
    } catch (error) {
      logger.error(`[Gemini] ${operation} failed:`, {
        message: error.message,
        name: error.name,
      });

      // Handle JSON parsing failures (Gemini returned non-JSON)
      if (error instanceof SyntaxError) {
        throw new ApiError(
          502,
          'AI returned an invalid response format. Please try again.'
        );
      }

      // Handle Gemini API-specific errors
      if (error.message?.includes('SAFETY')) {
        throw new ApiError(
          422,
          'The AI flagged your input as potentially unsafe. Please rephrase your request.'
        );
      }

      if (error.message?.includes('QUOTA') || error.message?.includes('429')) {
        throw new ApiError(
          429,
          'AI service rate limit reached. Please try again in a minute.'
        );
      }

      // Generic AI service error
      throw new ApiError(502, 'AI service is temporarily unavailable. Please try again later.');
    }
  }
}
