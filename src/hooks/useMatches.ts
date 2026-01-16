import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Match, MatchEvent, MatchStatus, EventType } from '@/types';

export function useMatches(status?: MatchStatus) {
  return useQuery({
    queryKey: ['matches', status],
    queryFn: async () => {
      let query = supabase
        .from('matches')
        .select('*, home_team:teams!matches_home_team_id_fkey(*), away_team:teams!matches_away_team_id_fkey(*)');

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query.order('match_date', { ascending: status === 'scheduled' });

      if (error) throw error;
      return data as Match[];
    }
  });
}

export function useMatch(id: string) {
  return useQuery({
    queryKey: ['match', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('matches')
        .select('*, home_team:teams!matches_home_team_id_fkey(*), away_team:teams!matches_away_team_id_fkey(*)')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data as Match;
    },
    enabled: !!id
  });
}

export function useMatchEvents(matchId: string) {
  return useQuery({
    queryKey: ['match-events', matchId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('match_events')
        .select('*, player:players(*), team:teams(*)')
        .eq('match_id', matchId)
        .order('minute', { ascending: true });

      if (error) throw error;
      return data as MatchEvent[];
    },
    enabled: !!matchId
  });
}

export function useRealtimeMatches() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('matches-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'matches' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['matches'] });
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'match_events' },
        () => {
          queryClient.invalidateQueries({ queryKey: ['match-events'] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
}

export function useCreateMatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (match: Omit<Match, 'id' | 'created_at' | 'updated_at' | 'home_score' | 'away_score' | 'current_minute'>) => {
      const { data, error } = await supabase
        .from('matches')
        .insert({
          ...match,
          home_score: 0,
          away_score: 0,
          current_minute: 0
        })
        .select()
        .single();

      if (error) throw error;
      return data as Match;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
    }
  });
}

export function useUpdateMatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Match> & { id: string }) => {
      const { data, error } = await supabase
        .from('matches')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as Match;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      queryClient.invalidateQueries({ queryKey: ['match', data.id] });
    }
  });
}

export function useCreateMatchEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (event: { match_id: string; team_id: string; player_id?: string; event_type: EventType; minute: number; additional_info?: Record<string, any> }) => {
      const { data, error } = await supabase
        .from('match_events')
        .insert(event)
        .select()
        .single();

      if (error) throw error;

      // Update match score if goal
      if (event.event_type === 'goal' || event.event_type === 'own_goal') {
        const { data: match } = await supabase
          .from('matches')
          .select('home_team_id, away_team_id, home_score, away_score')
          .eq('id', event.match_id)
          .single();

        if (match) {
          const isHomeGoal = event.event_type === 'goal' 
            ? event.team_id === match.home_team_id
            : event.team_id !== match.home_team_id; // Own goal goes to opponent

          await supabase
            .from('matches')
            .update({
              home_score: isHomeGoal ? (match.home_score || 0) + 1 : match.home_score,
              away_score: !isHomeGoal ? (match.away_score || 0) + 1 : match.away_score
            })
            .eq('id', event.match_id);
        }
      }

      return data as MatchEvent;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['match-events', data.match_id] });
      queryClient.invalidateQueries({ queryKey: ['matches'] });
    }
  });
}

export function useDeleteMatchEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ eventId, matchId, eventType, teamId }: { eventId: string; matchId: string; eventType: EventType; teamId: string }) => {
      // If it was a goal, decrement the score
      if (eventType === 'goal' || eventType === 'own_goal') {
        const { data: match } = await supabase
          .from('matches')
          .select('home_team_id, away_team_id, home_score, away_score')
          .eq('id', matchId)
          .single();

        if (match) {
          const isHomeGoal = eventType === 'goal' 
            ? teamId === match.home_team_id
            : teamId !== match.home_team_id;

          await supabase
            .from('matches')
            .update({
              home_score: isHomeGoal ? Math.max(0, (match.home_score || 0) - 1) : match.home_score,
              away_score: !isHomeGoal ? Math.max(0, (match.away_score || 0) - 1) : match.away_score
            })
            .eq('id', matchId);
        }
      }

      const { error } = await supabase
        .from('match_events')
        .delete()
        .eq('id', eventId);

      if (error) throw error;
      return { matchId };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['match-events', data.matchId] });
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      queryClient.invalidateQueries({ queryKey: ['match'] });
    }
  });
}
