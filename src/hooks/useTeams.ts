import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Team, LocationFilter } from '@/types';

export function useTeams(filter?: LocationFilter) {
  return useQuery({
    queryKey: ['teams', filter],
    queryFn: async () => {
      let query = supabase
        .from('teams')
        .select('*, coach:coaches(*)');

      // Map county to region for database compatibility
      if (filter?.county) {
        query = query.eq('region', filter.county);
      }
      if (filter?.constituency) {
        query = query.eq('city', filter.constituency);
      }
      if (filter?.ward) {
        query = query.eq('area', filter.ward);
      }

      const { data, error } = await query.order('name');

      if (error) throw error;
      return data as Team[];
    }
  });
}

export function useTeam(id: string) {
  return useQuery({
    queryKey: ['team', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('teams')
        .select('*, coach:coaches(*)')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data as Team;
    },
    enabled: !!id
  });
}

export function useCoachTeams(coachId: string) {
  return useQuery({
    queryKey: ['coach-teams', coachId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('teams')
        .select('*')
        .eq('coach_id', coachId)
        .order('name');

      if (error) throw error;
      return data as Team[];
    },
    enabled: !!coachId
  });
}

export function useCreateTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (team: Omit<Team, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('teams')
        .insert(team)
        .select()
        .single();

      if (error) throw error;
      return data as Team;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['coach-teams'] });
    }
  });
}

export function useUpdateTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Team> & { id: string }) => {
      const { data, error } = await supabase
        .from('teams')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as Team;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['team', data.id] });
      queryClient.invalidateQueries({ queryKey: ['coach-teams'] });
    }
  });
}

export function useDeleteTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('teams')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      queryClient.invalidateQueries({ queryKey: ['coach-teams'] });
    }
  });
}
