import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE_URL } from '../config/api';
import { Player, PlayerFilters } from '../types';

const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

export const usePlayers = (filters?: PlayerFilters) => {
  return useQuery({
    queryKey: ['players', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.age_group) params.append('age_group', filters.age_group);

      const response = await fetch(`${API_BASE_URL}/public/players?${params}`, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to fetch players');
      return response.json() as Promise<Player[]>;
    },
  });
};

export const useCreatePlayer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (playerData: any) => {
      const response = await fetch(`${API_BASE_URL}/players/`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(playerData),
      });
      if (!response.ok) throw new Error('Failed to create player');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      queryClient.invalidateQueries({ queryKey: ['teamPlayers'] });
    },
  });
};

export const useTeamPlayers = (teamId: string) => {
  return useQuery({
    queryKey: ['teamPlayers', teamId],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/public/teams/${teamId}/players`, {
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Failed to fetch team players');
      return response.json() as Promise<Player[]>;
    },
    enabled: !!teamId,
  });
};

export const useUpdatePlayer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ playerId, data }: { playerId: string; data: any }) => {
      const response = await fetch(`${API_BASE_URL}/players/${playerId}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error('Failed to update player');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      queryClient.invalidateQueries({ queryKey: ['teamPlayers'] });
    },
  });
};

export const useDeletePlayer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (playerId: string) => {
      const response = await fetch(`${API_BASE_URL}/players/${playerId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to delete player');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      queryClient.invalidateQueries({ queryKey: ['teamPlayers'] });
    },
  });
};
