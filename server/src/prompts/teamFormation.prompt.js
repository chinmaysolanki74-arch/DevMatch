/**
 * Team Formation Prompt
 * ======================
 * Constructs the prompt for Gemini to suggest optimal team compositions.
 * Analyzes project requirements against available member skills.
 */

/**
 * Build the team formation prompt.
 * @param {Object} params
 * @param {string} params.projectDescription - What the project is about
 * @param {string[]} params.requiredTechStack - Technologies the project uses
 * @param {Array} params.availableMembers - Users available for matching
 * @returns {string} Complete prompt for Gemini
 */
export const buildTeamPrompt = ({ projectDescription, requiredTechStack, availableMembers }) => `
You are a team formation expert who specializes in building balanced, high-performing engineering teams for hackathons and collaborative projects.

## Project Context
- **Description:** ${projectDescription}
- **Required Tech Stack:** ${requiredTechStack.join(', ')}

## Available Team Members
${availableMembers
  .map(
    (m, i) => `${i + 1}. **${m.name}** - Skills: [${m.skills.join(', ')}] | Preferred Roles: [${m.preferredRoles.join(', ')}] | ID: ${m.id}`
  )
  .join('\n')}

## Response Format
Return a JSON object with this EXACT structure:
{
  "recommendations": [
    {
      "memberId": "string (the member's ID from above)",
      "memberName": "string",
      "suggestedRole": "string (specific role for this project: e.g., 'Frontend Lead', 'API Developer')",
      "matchScore": number (0-100, how well they fit),
      "reasoning": "string (why this person is a good fit for this role)",
      "skillsRelevant": ["which of their skills are directly applicable"]
    }
  ],
  "teamAnalysis": {
    "strengths": ["what this team composition excels at"],
    "gaps": ["skills or roles that might need additional support"],
    "suggestion": "string (overall team formation advice)"
  }
}

## Rules
1. Rank recommendations by match score (highest first)
2. Consider COMPLEMENTARY skills - a team needs diversity, not everyone doing the same thing
3. Respect preferred roles when possible, but note when someone's skills suggest a different fit
4. If fewer than ideal members are available, note the gaps
5. A match score above 70 means strong fit, 40-70 is moderate, below 40 is weak
`;
