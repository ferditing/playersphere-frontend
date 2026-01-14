import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { MatchInterest, MatchInterestStatus } from '@/types';

export function useMatchInterests(coachId?: string) {
  return useQuery({
    queryKey: ['match-interests', coachId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('match_interests')
        .select(`
          *,
          requesting_team:teams!match_interests_requesting_team_id_fkey(*),
          target_team:teams!match_interests_target_team_id_fkey(*),
          requesting_coach:coaches!match_interests_requesting_coach_id_fkey(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as MatchInterest[];
    },
    enabled: !!coachId
  });
}

export function usePendingInterests(coachId: string) {
  return useQuery({
    queryKey: ['pending-interests', coachId],
    queryFn: async () => {
      // Get coach's teams first
      const { data: coachData } = await supabase
        .from('coaches')
        .select('id')
        .eq('user_id', coachId)
        .single();

      if (!coachData) return [];

      const { data: teams } = await supabase
        .from('teams')
        .select('id')
        .eq('coach_id', coachData.id);

      if (!teams || teams.length === 0) return [];

      const teamIds = teams.map(t => t.id);

      const { data, error } = await supabase
        .from('match_interests')
        .select(`
          *,
          requesting_team:teams!match_interests_requesting_team_id_fkey(*),
          target_team:teams!match_interests_target_team_id_fkey(*),
          requesting_coach:coaches!match_interests_requesting_coach_id_fkey(*)
        `)
        .in('target_team_id', teamIds)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as MatchInterest[];
    },
    enabled: !!coachId
  });
}

export function useCreateMatchInterest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (interest: Omit<MatchInterest, 'id' | 'status' | 'responded_at' | 'created_at'>) => {
      const { data, error } = await supabase
        .from('match_interests')
        .insert({ ...interest, status: 'pending' as MatchInterestStatus })
        .select()
        .single();

      if (error) throw error;
      return data as MatchInterest;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['match-interests'] });
    }
  });
}

export function useRespondToInterest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: MatchInterestStatus }) => {
      const { data, error } = await supabase
        .from('match_interests')
        .update({ 
          status, 
          responded_at: new Date().toISOString() 
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      // If accepted, create the match
      if (status === 'accepted') {
        const { data: interest } = await supabase
          .from('match_interests')
          .select('*')
          .eq('id', id)
          .single();

        if (interest) {
          await supabase
            .from('matches')
            .insert({
              home_team_id: interest.requesting_team_id,
              away_team_id: interest.target_team_id,
              match_date: interest.proposed_date,
              venue: interest.proposed_venue,
              status: 'scheduled' as const,
              country: 'Kenya'
            });
        }
      }

      return data as MatchInterest;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['match-interests'] });
      queryClient.invalidateQueries({ queryKey: ['pending-interests'] });
      queryClient.invalidateQueries({ queryKey: ['matches'] });
    }
  });
}
