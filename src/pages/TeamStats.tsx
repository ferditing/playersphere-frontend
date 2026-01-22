import { useState } from 'react';
import { Trophy } from 'lucide-react';
import PublicLayout from '@/components/layout/PublicLayout';
import LocationFilter from '@/components/shared/LocationFilter';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import { useTeamStats } from '@/hooks/useStats';
import { usePublicTeams } from '@/hooks/useTeams';

const TeamStatsPage = () => {
  const [locationFilter, setLocationFilter] = useState<{ county?: string; constituency?: string; ward?: string }>({});

  const { data: teamStats, isLoading: loadingStats } = useTeamStats();
  const { data: teams, isLoading: loadingTeams } = usePublicTeams(locationFilter);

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
        {/* Floating Location Filter - stays at top while header scrolls away */}
        <div className="sticky top-0 z-40">
          <LocationFilter value={locationFilter} onChange={setLocationFilter} />
        </div>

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
            {/* Mobile Card View */}
            <div className="block sm:hidden space-y-3">
              {sortedTeams.map((team, index) => {
                const stats = team.stats;
                const points = (stats?.wins || 0) * 3 + (stats?.draws || 0);
                const goalDiff = (stats?.goals_for || 0) - (stats?.goals_against || 0);
                
                return (
                  <div key={team.id} className="bg-card rounded-lg border p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <span className={`font-bold text-lg w-6 ${index < 3 ? 'text-primary' : 'text-muted-foreground'}`}>
                        {index + 1}
                      </span>
                      <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center border flex-shrink-0">
                        <span className="font-display text-sm">
                          {team.name.slice(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">{team.name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {team.city}, {team.region}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg text-primary">{points} pts</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-center text-sm">
                      <div className="bg-muted/50 rounded p-2">
                        <p className="text-muted-foreground text-xs">P</p>
                        <p className="font-medium">{stats?.matches_played || 0}</p>
                      </div>
                      <div className="bg-accent/10 rounded p-2">
                        <p className="text-muted-foreground text-xs">W</p>
                        <p className="font-medium text-accent">{stats?.wins || 0}</p>
                      </div>
                      <div className="bg-muted/50 rounded p-2">
                        <p className="text-muted-foreground text-xs">D</p>
                        <p className="font-medium">{stats?.draws || 0}</p>
                      </div>
                      <div className="bg-destructive/10 rounded p-2">
                        <p className="text-muted-foreground text-xs">L</p>
                        <p className="font-medium text-destructive">{stats?.losses || 0}</p>
                      </div>
                    </div>
                    <div className="flex justify-between mt-2 pt-2 border-t text-xs text-muted-foreground">
                      <span>GF: {stats?.goals_for || 0}</span>
                      <span>GA: {stats?.goals_against || 0}</span>
                      <span className={goalDiff > 0 ? 'text-accent' : goalDiff < 0 ? 'text-destructive' : ''}>
                        GD: {goalDiff > 0 ? '+' : ''}{goalDiff}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View */}
            <div className="hidden sm:block bg-card rounded-lg border overflow-hidden">
              <table className="w-full">
                <thead className="bg-secondary">
                  <tr>
                    <th className="text-left p-4 font-semibold w-12">#</th>
                    <th className="text-left p-4 font-semibold">Team</th>
                    <th className="text-center p-4 font-semibold w-12">P</th>
                    <th className="text-center p-4 font-semibold w-12">W</th>
                    <th className="text-center p-4 font-semibold w-12">D</th>
                    <th className="text-center p-4 font-semibold w-12">L</th>
                    <th className="text-center p-4 font-semibold w-12">GF</th>
                    <th className="text-center p-4 font-semibold w-12">GA</th>
                    <th className="text-center p-4 font-semibold w-12">GD</th>
                    <th className="text-center p-4 font-semibold w-14">PTS</th>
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
                          <span className={`font-bold ${index < 3 ? 'text-primary' : 'text-muted-foreground'}`}>
                            {index + 1}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center border flex-shrink-0">
                              <span className="font-display text-sm">
                                {team.name.slice(0, 2).toUpperCase()}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium truncate">{team.name}</p>
                              <p className="text-xs text-muted-foreground truncate">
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

            {/* Legend - Desktop only */}
            <div className="hidden sm:flex flex-wrap gap-4 text-sm text-muted-foreground">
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
