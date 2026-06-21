/**
 * Application Constants
 * ======================
 * Centralized constants for routes, statuses, and configuration.
 * Prevents magic strings scattered throughout the codebase.
 */

/** Route paths used by React Router */
export const ROUTES = {
  HOME: '/',
  SIGN_IN: '/sign-in',
  SIGN_UP: '/sign-up',
  DASHBOARD: '/dashboard',
  CREATE_PROJECT: '/projects/new',
  PROJECT_DETAIL: '/projects/:id',
  KANBAN: '/projects/:id/board',
  CHAT: '/projects/:id/chat',
  FILES: '/projects/:id/files',
  AI_HUB: '/ai-hub',
  PROFILE: '/profile',
};

/** Kanban board column definitions */
export const KANBAN_COLUMNS = {
  backlog: { id: 'backlog', title: 'Backlog', color: 'bg-gray-500' },
  todo: { id: 'todo', title: 'To Do', color: 'bg-blue-500' },
  inProgress: { id: 'inProgress', title: 'In Progress', color: 'bg-yellow-500' },
  done: { id: 'done', title: 'Done', color: 'bg-green-500' },
};

/** Task priority configuration */
export const PRIORITIES = {
  low: { label: 'Low', color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
  medium: { label: 'Medium', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },
  high: { label: 'High', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300' },
  critical: { label: 'Critical', color: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' },
};

/** Project status options */
export const PROJECT_STATUSES = {
  planning: { label: 'Planning', color: 'bg-gray-100 text-gray-700' },
  active: { label: 'Active', color: 'bg-green-100 text-green-700' },
  completed: { label: 'Completed', color: 'bg-blue-100 text-blue-700' },
  archived: { label: 'Archived', color: 'bg-yellow-100 text-yellow-700' },
};

/** Available developer roles */
export const DEVELOPER_ROLES = [
  { value: 'frontend', label: 'Frontend Developer' },
  { value: 'backend', label: 'Backend Developer' },
  { value: 'fullstack', label: 'Full Stack Developer' },
  { value: 'devops', label: 'DevOps Engineer' },
  { value: 'design', label: 'UI/UX Designer' },
  { value: 'ml', label: 'ML Engineer' },
  { value: 'mobile', label: 'Mobile Developer' },
  { value: 'pm', label: 'Project Manager' },
];

/** Common tech skills for tags */
export const COMMON_SKILLS = [
  'React', 'Next.js', 'Vue', 'Angular', 'Svelte',
  'Node.js', 'Express', 'Python', 'Django', 'FastAPI',
  'Java', 'Spring Boot', 'Go', 'Rust',
  'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind',
  'MongoDB', 'PostgreSQL', 'MySQL', 'Redis',
  'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure',
  'GraphQL', 'REST', 'gRPC',
  'TensorFlow', 'PyTorch', 'OpenAI',
  'React Native', 'Flutter', 'Swift',
  'Git', 'CI/CD', 'Testing',
];
