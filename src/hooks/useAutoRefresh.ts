import { useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';

/**
 * Hook that automatically refreshes all queries every 3 seconds
 * Provides instant data updates across all pages
 */
export function useAutoRefresh(interval: number = 3000) {
  const queryClient = useQueryClient();

  const refreshAll = useCallback(() => {
    queryClient.invalidateQueries();
  }, [queryClient]);

  useEffect(() => {
    // Initial refresh
    refreshAll();

    // Set up interval for continuous refresh
    const timer = setInterval(refreshAll, interval);

    return () => clearInterval(timer);
  }, [refreshAll, interval]);

  return { refreshAll };
}

/**
 * Hook for instant navigation with URL update
 * Forces browser history update and page reload feel
 */
export function useInstantNavigate() {
  const handleNavigate = useCallback((path: string) => {
    // Update browser URL immediately
    window.history.pushState({}, '', path);
    // Trigger popstate for React Router to pick up
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, []);

  return handleNavigate;
}
