/**
 * TanStack Query Provider
 * =========================
 * Configures the global QueryClient with default options.
 * Provides caching, background refetching, and error handling.
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Create a client with sensible defaults
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Don't refetch on window focus in development (annoying)
      refetchOnWindowFocus: false,
      // Data stays fresh for 5 minutes before background refetch
      staleTime: 5 * 60 * 1000,
      // Keep data in cache for 10 minutes after becoming unused
      gcTime: 10 * 60 * 1000,
      // Retry failed requests 2 times
      retry: 2,
      // Show stale data while refetching in background
      refetchOnMount: 'always',
    },
    mutations: {
      // Don't retry mutations (they're not idempotent)
      retry: false,
    },
  },
});

export function QueryProvider({ children }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
