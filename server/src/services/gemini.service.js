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
        model: 'gemini-flash-latest', // Fast, cost-effective model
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

      logger.warn(`[Gemini] Falling back to mock data for ${operation} due to API failure.`);
      
      // Return mock data so the UI doesn't break for local testing
      if (operation === 'generateIdeas') {
        return {
          ideas: [
            {
              title: "AI-Powered Health Tracker",
              description: "A comprehensive health tracking app utilizing web3 for secure data ownership. (Mock Idea: Please configure a valid GEMINI_API_KEY in server/.env for real AI ideas)",
              techStack: ["React", "Node.js", "Clerk", "Supabase"],
              difficulty: "Medium"
            },
            {
              title: "Decentralized Medical Records",
              description: "Store and share medical records securely using blockchain technology. (Mock Idea)",
              techStack: ["React", "Supabase", "Solidity"],
              difficulty: "Hard"
            },
            {
              title: "Healthy Habit Gamification",
              description: "Gamify your daily health routines and earn tokens. (Mock Idea)",
              techStack: ["React", "Node.js", "Clerk"],
              difficulty: "Easy"
            }
          ]
        };
      } else if (operation === 'formTeam') {
        return {
          recommendations: [
            {
              role: "Fullstack Developer",
              userId: "mock_user_1",
              reason: "This is a mock recommendation because the AI service failed."
            }
          ],
          analysis: "Mock analysis: Please configure your Gemini API key."
        };
      } else if (operation === 'generateBacklog') {
        return {
          tasks: [
            {
              title: "Configure Gemini API Key",
              description: "Update the GEMINI_API_KEY in server/.env to get real AI-generated tasks.",
              type: "setup",
              priority: "high",
              estimatedHours: 1
            },
            {
              title: "Design Database Schema",
              description: "Create the initial database schema (Mock Task)",
              type: "backend",
              priority: "high",
              estimatedHours: 4
            },
            {
              title: "Setup Auth",
              description: "Configure Clerk authentication (Mock Task)",
              type: "frontend",
              priority: "medium",
              estimatedHours: 3
            }
          ]
        };
      } else if (operation === 'mentorResponse') {
        return {
          answer: "This is a mock mentor response because your Gemini API key is invalid or the API request failed. Please update `GEMINI_API_KEY` in `server/.env` with a valid key from Google AI Studio to chat with the real AI mentor.",
          codeSnippet: "// Provide a valid GEMINI_API_KEY to see real code snippets",
          followUpSuggestions: ["Where can I get a Gemini API key?"]
        };
      }

      // Generic AI service error if operation is unknown
      throw new ApiError(502, 'AI service is temporarily unavailable. Please try again later.');
    }
  }
}
