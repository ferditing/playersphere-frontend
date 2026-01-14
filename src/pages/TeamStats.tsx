import { useState } from 'react';
import { BarChart3, Trophy, Target, Shield } from 'lucide-react';
import PublicLayout from '@/components/layout/PublicLayout';
import LocationFilter from '@/components/shared/LocationFilter';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import { useTeamStats } from '@/hooks/useStats';
import { useTeams } from '@/hooks/useTeams';
import type { LocationFilter as LocationFilterType, TeamStats } from '@/types';

const TeamStatsPage = () => {
  const [locationFilter, setLocationFilter] = useState<LocationFilterType>({});

  const { data: teamStats, isLoading: loadingStats } = useTeamStats(locationFilter);
  const { data: teams, isLoading: loadingTeams } = useTeams(locationFilter);

  const isLoading = loadingStats || loadingTeams;

  // Combine teams with their stats
  const teamsWithStats = teams?.map(team => ({
    ...team,
    stats: teamStats?.find(s => s.team_id === team.id)
  })) || [];

  // Sort by wins
  const sortedTeams = [...teamsWithStats].sort((a, b) => 
    (b.stats?.wins || 0) - (a.stats?.wins || 0)
  );

  return (
    <PublicLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-card rounded-lg border p-6">
          <h1 className="text-2xl font-bold flex items-center gap-2 mb-2">
            <BarChart3 className="h-7 w-7 text-primary" />
            Team Statistics
          </h1>
          <p className="text-muted-foreground">
            View comprehensive statistics for all registered teams. Use filters to find teams in your area.
          </p>
        </div>

        {/* Location Filter */}
        <LocationFilter value={locationFilter} onChange={setLocationFilter} />

        {isLoading ? (
          <div className="py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : sortedTeams.length === 0 ? (
          <EmptyState
            icon={<Trophy className="h-8 w-8 text-muted-foreground" />}
            title="No Teams Found"
            description="No teams match your current filters. Try adjusting the location filter."
          />
        ) : (
          <div className="space-y-4">
            {/* Stats Table */}
            <div className="bg-card rounded-lg border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-secondary">
                    <tr>
                      <th className="text-left p-4 font-semibold">#</th>
                      <th className="text-left p-4 font-semibold">Team</th>
                      <th className="text-center p-4 font-semibold">P</th>
                      <th className="text-center p-4 font-semibold">W</th>
                      <th className="text-center p-4 font-semibold">D</th>
                      <th className="text-center p-4 font-semibold">L</th>
                      <th className="text-center p-4 font-semibold">GF</th>
                      <th className="text-center p-4 font-semibold">GA</th>
                      <th className="text-center p-4 font-semibold">GD</th>
                      <th className="text-center p-4 font-semibold">PTS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedTeams.map((team, index) => {
                      const stats = team.stats;
                      const points = (stats?.wins || 0) * 3 + (stats?.draws || 0);
                      const goalDiff = (stats?.goals_for || 0) - (stats?.goals_against || 0);
                      
                      return (
                        <tr key={team.id} className="border-t hover:bg-secondary/50 transition-colors">
                          <td className="p-4">
                            <span className={`
                              font-bold
                              ${index < 3 ? 'text-primary' : 'text-muted-foreground'}
                            `}>
                              {index + 1}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center border">
                                <span className="font-display text-sm">
                                  {team.name.slice(0, 2).toUpperCase()}
                                </span>
                              </div>
                              <div>
                                <p className="font-medium">{team.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {team.city}, {team.region}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-center">{stats?.matches_played || 0}</td>
                          <td className="p-4 text-center text-accent font-medium">{stats?.wins || 0}</td>
                          <td className="p-4 text-center">{stats?.draws || 0}</td>
                          <td className="p-4 text-center text-destructive">{stats?.losses || 0}</td>
                          <td className="p-4 text-center">{stats?.goals_for || 0}</td>
                          <td className="p-4 text-center">{stats?.goals_against || 0}</td>
                          <td className="p-4 text-center">
                            <span className={goalDiff > 0 ? 'text-accent' : goalDiff < 0 ? 'text-destructive' : ''}>
                              {goalDiff > 0 ? '+' : ''}{goalDiff}
                            </span>
                          </td>
                          <td className="p-4 text-center font-bold text-primary">{points}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span>P = Played</span>
              <span>W = Won</span>
              <span>D = Drawn</span>
              <span>L = Lost</span>
              <span>GF = Goals For</span>
              <span>GA = Goals Against</span>
              <span>GD = Goal Difference</span>
              <span>PTS = Points</span>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
};

export default TeamStatsPage;
