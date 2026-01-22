import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { API_BASE_URL } from '../config/api';
import { MatchInterest } from '../types';

const getAuthHeaders = () => {
  const token = localStorage.getItem('authToken');
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

export const useMatchInterests = () => {
  return useQuery({
    queryKey: ['matchInterests'],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/match-interests`, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) {
        throw new Error('Failed to fetch match interests');
      }
      return response.json();
    },
  });
};

export const useCreateMatchInterest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (interestData: Omit<MatchInterest, 'id' | 'status' | 'responded_at' | 'created_at'>) => {
      const response = await fetch(`${API_BASE_URL}/match-interests`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(interestData),
      });
      if (!response.ok) {
        throw new Error('Failed to create match interest');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matchInterests'] });
    },
  });
};

export const usePendingInterests = () => {
  return useQuery({
    queryKey: ['pendingInterests'],
    queryFn: async () => {
      const response = await fetch(`${API_BASE_URL}/match-interests?status=pending`, {
        headers: getAuthHeaders(),
      });
      if (!response.ok) {
        throw new Error('Failed to fetch pending interests');
      }
      return response.json();
    },
  });
};

export const useRespondToInterest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await fetch(`${API_BASE_URL}/match-interests/${id}/respond`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        throw new Error('Failed to respond to interest');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matchInterests'] });
      queryClient.invalidateQueries({ queryKey: ['pendingInterests'] });
    },
  });
};

export const useUpdateMatchInterest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<MatchInterest> }) => {
      const response = await fetch(`${API_BASE_URL}/match-interests/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error('Failed to update match interest');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matchInterests'] });
      queryClient.invalidateQueries({ queryKey: ['pendingInterests'] });
    },
  });
};
