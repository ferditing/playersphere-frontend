import { useQuery } from '@tanstack/react-query';
import { API_BASE_URL } from '../config/api';
import { PlayerStats, TeamStats, StatsFilters } from '../types';

const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

export const usePlayerStats = (playerId?: string, filters?: StatsFilters) => {
  return useQuery({
    queryKey: ['playerStats', playerId, filters],
    queryFn: async () => {
      const url = playerId
        ? `${API_BASE_URL}/public/player-stats/${playerId}`
        : `${API_BASE_URL}/public/player-stats`;
      const response = await fetch(url, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to fetch player stats');
      return response.json() as Promise<PlayerStats[]>;
    },
    enabled: playerId !== undefined || true, // Always enabled when no playerId required
  });
};

export const useTeamStats = (teamId?: string, filters?: StatsFilters) => {
  return useQuery({
    queryKey: ['teamStats', teamId, filters],
    queryFn: async () => {
      const url = teamId
        ? `${API_BASE_URL}/public/team-stats/${teamId}`
        : `${API_BASE_URL}/public/team-stats`;
      const response = await fetch(url, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) throw new Error('Failed to fetch team stats');
      return response.json() as Promise<TeamStats[]>;
    },
    enabled: teamId !== undefined || true, // Always enabled when no teamId required
  });
};
