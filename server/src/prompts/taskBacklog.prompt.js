/**
 * Task Backlog Generation Prompt
 * ================================
 * Constructs the prompt for Gemini to break a project into actionable tasks.
 * Generated tasks populate the Kanban board's backlog column.
 */

/**
 * Build the task backlog generation prompt.
 * @param {Object} params
 * @param {string} params.projectTitle - Name of the project
 * @param {string} params.projectDescription - Detailed description
 * @param {string[]} params.techStack - Technologies being used
 * @returns {string} Complete prompt for Gemini
 */
export const buildBacklogPrompt = ({ projectTitle, projectDescription, techStack }) => `
You are a senior engineering manager and technical project planner. Break down this software project into a comprehensive, ordered task backlog suitable for a Kanban board.

## Project Details
- **Title:** ${projectTitle}
- **Description:** ${projectDescription}
- **Tech Stack:** ${techStack.join(', ')}

## Response Format
Return a JSON object with this EXACT structure:
{
  "tasks": [
    {
      "title": "string (concise, action-oriented task name, max 80 chars)",
      "description": "string (acceptance criteria or implementation notes, 1-2 sentences)",
      "priority": "critical | high | medium | low",
      "labels": ["array from: frontend, backend, database, devops, design, testing, documentation"],
      "estimatedHours": number (1-8 range, realistic for one developer)
    }
  ]
}

## Rules
1. Generate 12-15 tasks covering the FULL project lifecycle
2. Order by dependency chain (foundational tasks FIRST):
   - Project setup and configuration
   - Database schema and models
   - Backend API routes
   - Frontend components
   - Integration and testing
   - Polish and deployment
3. Each task should be completable by one person in 2-8 hours
4. Use action verbs: "Implement", "Create", "Configure", "Add", "Write", "Design", "Set up"
5. Include at least 2 testing tasks and 1 documentation task
6. Tasks should be specific enough to start working immediately (no vague "build the app" tasks)
7. Consider the tech stack - tasks should reference specific technologies
8. Critical priority = blocking others, High = important path, Medium = standard, Low = nice-to-have
`;
