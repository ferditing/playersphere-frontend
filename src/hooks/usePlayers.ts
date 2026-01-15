import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Player, LocationFilter } from '@/types';

export function usePlayers(filter?: LocationFilter) {
  return useQuery({
    queryKey: ['players', filter],
    queryFn: async () => {
      let query = supabase
        .from('players')
        .select('*, team:teams(*)');

      // Map county to region for database compatibility
      if (filter?.county) {
        query = query.eq('region', filter.county);
      }
      if (filter?.constituency) {
        query = query.eq('city', filter.constituency);
      }
      if (filter?.ward) {
        // Players don't have area field, skip this filter
      }

      const { data, error } = await query.eq('is_active', true).order('full_name');

      if (error) throw error;
      return data as Player[];
    }
  });
}

export function usePlayer(id: string) {
  return useQuery({
    queryKey: ['player', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('players')
        .select('*, team:teams(*)')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data as Player;
    },
    enabled: !!id
  });
}

export function useTeamPlayers(teamId: string) {
  return useQuery({
    queryKey: ['team-players', teamId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('players')
        .select('*')
        .eq('team_id', teamId)
        .eq('is_active', true)
        .order('jersey_number');

      if (error) throw error;
      return data as Player[];
    },
    enabled: !!teamId
  });
}

export function useCreatePlayer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (player: Omit<Player, 'id' | 'created_at' | 'updated_at' | 'is_active'>) => {
      const { data, error } = await supabase
        .from('players')
        .insert({ ...player, is_active: true })
        .select()
        .single();

      if (error) throw error;
      return data as Player;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      queryClient.invalidateQueries({ queryKey: ['team-players'] });
    }
  });
}

export function useUpdatePlayer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Player> & { id: string }) => {
      const { data, error } = await supabase
        .from('players')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as Player;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      queryClient.invalidateQueries({ queryKey: ['player', data.id] });
      queryClient.invalidateQueries({ queryKey: ['team-players'] });
    }
  });
}

export function useDeletePlayer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      // Soft delete - just mark as inactive
      const { error } = await supabase
        .from('players')
        .update({ is_active: false })
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      queryClient.invalidateQueries({ queryKey: ['team-players'] });
    }
  });
}
