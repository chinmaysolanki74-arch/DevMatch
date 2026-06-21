/**
 * App Component
 * ===============
 * Root component that sets up providers and routing.
 * Uses React.lazy for code-splitting page components.
 */

import React, { Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ClerkProviderWrapper } from './providers/ClerkProviderWrapper';
import { QueryProvider } from './providers/QueryProvider';
import { ThemeProvider } from './providers/ThemeProvider';
import { Skeleton } from './components/ui/skeleton';

// ─── Lazy-loaded Pages (Code Splitting) ──────────────────────────────
const Landing = React.lazy(() => import('./pages/Landing'));
const SignIn = React.lazy(() => import('./pages/SignIn'));
const SignUp = React.lazy(() => import('./pages/SignUp'));
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const CreateProject = React.lazy(() => import('./pages/CreateProject'));
const ProjectDetail = React.lazy(() => import('./pages/ProjectDetail'));
const KanbanPage = React.lazy(() => import('./pages/KanbanPage'));
const ChatPage = React.lazy(() => import('./pages/ChatPage'));
const FilesPage = React.lazy(() => import('./pages/FilesPage'));
const AIHub = React.lazy(() => import('./pages/AIHub'));
const ProfilePage = React.lazy(() => import('./pages/ProfilePage'));
const NotFound = React.lazy(() => import('./pages/NotFound'));

// Layout and auth
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';

/** Loading fallback for lazy-loaded pages */
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="space-y-4 w-full max-w-md p-8">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-32 w-full" />
      </div>
    </div>
  );
}

/** Application routes configuration */
const router = createBrowserRouter([
  // Public routes
  { path: '/', element: <Landing /> },
  { path: '/sign-in/*', element: <SignIn /> },
  { path: '/sign-up/*', element: <SignUp /> },

  // Protected routes (authenticated users only)
  {
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: '/dashboard', element: <Dashboard /> },
      { path: '/projects/new', element: <CreateProject /> },
      { path: '/projects/:id', element: <ProjectDetail /> },
      { path: '/projects/:id/board', element: <KanbanPage /> },
      { path: '/projects/:id/chat', element: <ChatPage /> },
      { path: '/projects/:id/files', element: <FilesPage /> },
      { path: '/ai-hub', element: <AIHub /> },
      { path: '/profile', element: <ProfilePage /> },
    ],
  },

  // 404 catch-all
  { path: '*', element: <NotFound /> },
]);

export default function App() {
  return (
    <ClerkProviderWrapper>
      <QueryProvider>
        <ThemeProvider>
          <Suspense fallback={<PageLoader />}>
            <RouterProvider router={router} />
          </Suspense>
        </ThemeProvider>
      </QueryProvider>
    </ClerkProviderWrapper>
  );
}
