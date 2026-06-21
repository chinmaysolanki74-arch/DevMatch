/**
 * Idea Generation Prompt
 * ========================
 * Constructs the prompt for Gemini to generate hackathon project ideas.
 * Returns structured JSON with project titles, descriptions, tech stacks, etc.
 */

/**
 * Build the idea generation prompt with user's input parameters.
 * @param {Object} params
 * @param {string} params.theme - Broad theme (e.g., "Web3 Health app")
 * @param {number} params.teamSize - Number of team members
 * @param {string} params.duration - Project duration (e.g., "48 hours", "1 week")
 * @param {string[]} params.techPreferences - Preferred technologies
 * @returns {string} Complete prompt for Gemini
 */
export const buildIdeaPrompt = ({ theme, teamSize, duration, techPreferences }) => `
You are an expert hackathon mentor and project advisor with extensive experience in guiding teams to build award-winning projects.

Generate 3 unique, innovative, and feasible project ideas based on the following context:

## Context
- **Theme/Domain:** ${theme}
- **Team Size:** ${teamSize} members
- **Duration:** ${duration}
- **Tech Preferences:** ${techPreferences?.length ? techPreferences.join(', ') : 'Open to suggestions'}

## Response Format
Return a JSON object with this EXACT structure:
{
  "ideas": [
    {
      "title": "string (creative project name, max 60 chars)",
      "tagline": "string (one-line elevator pitch, max 100 chars)",
      "description": "string (2-3 sentences explaining what it does and why it matters)",
      "techStack": ["array of specific technologies and frameworks"],
      "architecture": "string (brief system design: e.g., 'React SPA + Node.js REST API + MongoDB + Redis caching')",
      "mvpFeatures": ["3-5 core features that define the minimum viable product"],
      "complexity": "low | medium | high",
      "uniquenessFactor": "string (what makes this stand out from typical hackathon projects)",
      "targetUsers": "string (who would use this product)"
    }
  ]
}

## Rules
1. Each idea MUST be feasible within the given duration for the team size
2. Tech stack should align with preferences but may suggest complementary tools
3. Each idea should target a DIFFERENT problem domain or approach
4. Focus on ideas that demonstrate technical skill worthy of a software engineering portfolio
5. Avoid generic CRUD apps - aim for ideas with interesting technical challenges
6. Include at least one idea that involves a real-time or AI component
7. MVF features should be achievable, not aspirational
`;
