/**
 * Clerk Provider Wrapper
 * ========================
 * Wraps the app with Clerk authentication context.
 * Also registers the token getter globally for the API interceptor.
 */

import { ClerkProvider, useAuth } from '@clerk/clerk-react';
import { useEffect } from 'react';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

if (!PUBLISHABLE_KEY) {
  console.error('Missing VITE_CLERK_PUBLISHABLE_KEY environment variable');
}

/**
 * Inner component that registers the Clerk token getter globally.
 * This allows the Axios interceptor to access the token without
 * being inside a React component tree.
 */
function TokenRegistrar({ children }) {
  const { getToken } = useAuth();

  useEffect(() => {
    // Make getToken available to the Axios interceptor
    window.__clerkGetToken = getToken;
    return () => {
      window.__clerkGetToken = null;
    };
  }, [getToken]);

  return children;
}

export function ClerkProviderWrapper({ children }) {
  return (
    <ClerkProvider
      publishableKey={PUBLISHABLE_KEY}
      appearance={{
        // Custom styling for Clerk components to match our theme
        elements: {
          formButtonPrimary: 'bg-primary hover:bg-primary/90 text-primary-foreground',
          card: 'shadow-lg',
          headerTitle: 'text-foreground',
          headerSubtitle: 'text-muted-foreground',
        },
      }}
    >
      <TokenRegistrar>{children}</TokenRegistrar>
    </ClerkProvider>
  );
}
