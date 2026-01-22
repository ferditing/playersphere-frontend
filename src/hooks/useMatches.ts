import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE_URL } from '../config/api';
import { Match, MatchFilters } from '../types';

const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

export const useMatches = (filters?: MatchFilters) => {
  console.log('useMatches called with filters:', filters);
  return useQuery({
    queryKey: ['matches', filters],
    queryFn: async () => {
      console.log('Fetching matches with filters:', filters, 'at', new Date().toISOString());
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.date) params.append('date', filters.date);
      if (filters?.team) params.append('team', filters.team);
      if (filters?.competition) params.append('competition', filters.competition);
      if (filters?.region) params.append('region', filters.region);
      if (filters?.city) params.append('city', filters.city);

      const url = `${API_BASE_URL}/public/feeds?${params}`;
      console.log('Fetching from URL:', url);
      const response = await fetch(url, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to fetch matches');
      const data = await response.json();
      console.log('Fetched matches:', data.length, 'items for status:', filters?.status, 'at', new Date().toISOString());
      return data as Promise<Match[]>;
    },
  });
};

export const useCreateMatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (matchData: any) => {
      const response = await fetch(`${API_BASE_URL}/matches/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(matchData),
      });
      if (!response.ok) throw new Error('Failed to create match');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'], exact: false });
    },
  });
};

export const useStartMatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (matchId: string) => {
      const response = await fetch(`${API_BASE_URL}/matches/${matchId}/start`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to start match');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'], exact: false });
    },
  });
};

export const useFinishMatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (matchId: string) => {
      const response = await fetch(`${API_BASE_URL}/matches/${matchId}/finish`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to finish match');
      return response.json();
    },
    onSuccess: (data, matchId) => {
      console.log('Match finished successfully:', data);
      // Update the specific match query
      queryClient.setQueryData(['match', matchId], data);
      
      // 🔥 THIS IS THE FIX
      queryClient.invalidateQueries({
        queryKey: ['matches'],
        exact: false, // VERY IMPORTANT
      });
    },
  });
};

export const useMatch = (matchId: string) => {
  return useQuery({
    queryKey: ['match', matchId],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/matches/${matchId}`, {
        headers: { 'Content-Type': 'application/json' }, // Public endpoint, no auth required
      });
      if (!response.ok) throw new Error('Failed to fetch match');
      return response.json();
    },
    enabled: !!matchId,
  });
};

export const useUpdateMatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ matchId, data }: { matchId: string; data: any }) => {
      const response = await fetch(`${API_BASE_URL}/matches/${matchId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update match');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['match'] });
    },
  });
};

export const useMatchEvents = (matchId: string) => {
  return useQuery({
    queryKey: ['matchEvents', matchId],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/match-events/${matchId}`, {
        headers: { 'Content-Type': 'application/json' }, // Public endpoint, no auth required
      });
      if (!response.ok) throw new Error('Failed to fetch match events');
      return response.json();
    },
    enabled: !!matchId,
  });
};

export const useCreateMatchEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventData: any) => {
      const response = await fetch(`${API_BASE_URL}/match-events/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(eventData),
      });
      if (!response.ok) throw new Error('Failed to create match event');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['matchEvents'] });
    },
  });
};

export const useDeleteMatchEvent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: string) => {
      const response = await fetch(`${API_BASE_URL}/match-events/${eventId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to delete match event');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'], exact: false });
      queryClient.invalidateQueries({ queryKey: ['matchEvents'] });
    },
  });
};
