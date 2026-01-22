import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE_URL } from '../config/api';
import { Team, TeamFilters } from '../types';

/**
 * Build headers safely.
 * NEVER send `Authorization: Bearer null`
 */
const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

/**
 * =========================
 * PUBLIC TEAMS
 * =========================
 */
export const usePublicTeams = (filters?: TeamFilters) => {
  return useQuery({
    queryKey: ['publicTeams', filters],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/public/teams`, {
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch public teams');
      }

      return response.json() as Promise<Team[]>;
    },
  });
};

/**
 * =========================
 * MY TEAMS (AUTH)
 * =========================
 */
export const useTeams = (filters?: TeamFilters) => {
  return useQuery({
    queryKey: ['teams', filters],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/teams/`, {
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch teams');
      }

      return response.json() as Promise<Team[]>;
    },
  });
};

/**
 * =========================
 * CREATE TEAM
 * =========================
 */
export const useCreateTeam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (teamData: any) => {
      const response = await fetch(`${API_BASE_URL}/teams/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(teamData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error?.error || 'Failed to create team');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['coachTeams'] });
    },
  });
};

/**
 * =========================
 * COACH TEAMS
 * =========================
 */
export const useCoachTeams = (coachId: string) => {
  return useQuery({
    queryKey: ['coachTeams', coachId],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/teams/`, {
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch coach teams');
      }

      return response.json() as Promise<Team[]>;
    },
    enabled: !!coachId,
  });
};

/**
 * =========================
 * UPDATE TEAM
 * =========================
 */
export const useUpdateTeam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      teamId,
      data,
    }: {
      teamId: string;
      data: any;
    }) => {
      const response = await fetch(`${API_BASE_URL}/teams/${teamId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error?.error || 'Failed to update team');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['coachTeams'] });
    },
  });
};

/**
 * =========================
 * DELETE TEAM
 * =========================
 */
export const useDeleteTeam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (teamId: string) => {
      const response = await fetch(`${API_BASE_URL}/teams/${teamId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error?.error || 'Failed to delete team');
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['coachTeams'] });
    },
  });
};
