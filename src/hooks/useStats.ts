import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { PlayerStats, TeamStats, LocationFilter } from '@/types';

export function useTeamStats(filter?: LocationFilter, season?: string) {
  return useQuery({
    queryKey: ['team-stats', filter, season],
    queryFn: async () => {
      let query = supabase
        .from('team_stats')
        .select('*, team:teams(*)');

      if (season) {
        query = query.eq('season', season);
      }

      const { data, error } = await query.order('wins', { ascending: false });

      if (error) throw error;

      // Filter by location if specified
      let filteredData = data as (TeamStats & { team: any })[];
      
      if (filter?.country) {
        filteredData = filteredData.filter(s => s.team?.country === filter.country);
      }
      if (filter?.region) {
        filteredData = filteredData.filter(s => s.team?.region === filter.region);
      }
      if (filter?.city) {
        filteredData = filteredData.filter(s => s.team?.city === filter.city);
      }

      return filteredData as TeamStats[];
    }
  });
}

export function usePlayerStats(filter?: LocationFilter, season?: string) {
  return useQuery({
    queryKey: ['player-stats', filter, season],
    queryFn: async () => {
      let query = supabase
        .from('player_stats')
        .select('*, player:players(*, team:teams(*))');

      if (season) {
        query = query.eq('season', season);
      }

      const { data, error } = await query.order('goals', { ascending: false });

      if (error) throw error;

      // Filter by location if specified
      let filteredData = data as (PlayerStats & { player: any })[];
      
      if (filter?.country) {
        filteredData = filteredData.filter(s => s.player?.country === filter.country);
      }
      if (filter?.region) {
        filteredData = filteredData.filter(s => s.player?.region === filter.region);
      }
      if (filter?.city) {
        filteredData = filteredData.filter(s => s.player?.city === filter.city);
      }

      return filteredData as PlayerStats[];
    }
  });
}

export function useSingleTeamStats(teamId: string, season?: string) {
  return useQuery({
    queryKey: ['single-team-stats', teamId, season],
    queryFn: async () => {
      let query = supabase
        .from('team_stats')
        .select('*')
        .eq('team_id', teamId);

      if (season) {
        query = query.eq('season', season);
      }

      const { data, error } = await query.maybeSingle();

      if (error) throw error;
      return data as TeamStats | null;
    },
    enabled: !!teamId
  });
}

export function useSinglePlayerStats(playerId: string, season?: string) {
  return useQuery({
    queryKey: ['single-player-stats', playerId, season],
    queryFn: async () => {
      let query = supabase
        .from('player_stats')
        .select('*')
        .eq('player_id', playerId);

      if (season) {
        query = query.eq('season', season);
      }

      const { data, error } = await query.maybeSingle();

      if (error) throw error;
      return data as PlayerStats | null;
    },
    enabled: !!playerId
  });
}
