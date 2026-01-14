import { useState } from 'react';
import { Users, Target, Award, Calendar } from 'lucide-react';
import { format, differenceInYears } from 'date-fns';
import PublicLayout from '@/components/layout/PublicLayout';
import LocationFilter from '@/components/shared/LocationFilter';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import { usePlayerStats } from '@/hooks/useStats';
import { usePlayers } from '@/hooks/usePlayers';
import type { LocationFilter as LocationFilterType } from '@/types';

const PlayerStatsPage = () => {
  const [locationFilter, setLocationFilter] = useState<LocationFilterType>({});

  const { data: playerStats, isLoading: loadingStats } = usePlayerStats(locationFilter);
  const { data: players, isLoading: loadingPlayers } = usePlayers(locationFilter);

  const isLoading = loadingStats || loadingPlayers;

  // Combine players with their stats
  const playersWithStats = players?.map(player => ({
    ...player,
    stats: playerStats?.find(s => s.player_id === player.id),
    age: differenceInYears(new Date(), new Date(player.date_of_birth))
  })) || [];

  // Sort by goals
  const sortedPlayers = [...playersWithStats].sort((a, b) => 
    (b.stats?.goals || 0) - (a.stats?.goals || 0)
  );

  return (
    <PublicLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="bg-card rounded-lg border p-6">
          <h1 className="text-2xl font-bold flex items-center gap-2 mb-2">
            <Users className="h-7 w-7 text-primary" />
            Player Statistics
          </h1>
          <p className="text-muted-foreground">
            Explore player performance data. Central for transfers and scouting.
          </p>
        </div>

        {/* Location Filter */}
        <LocationFilter value={locationFilter} onChange={setLocationFilter} />

        {isLoading ? (
          <div className="py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : sortedPlayers.length === 0 ? (
          <EmptyState
            icon={<Users className="h-8 w-8 text-muted-foreground" />}
            title="No Players Found"
            description="No players match your current filters. Try adjusting the location filter."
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
                      <th className="text-left p-4 font-semibold">Player</th>
                      <th className="text-left p-4 font-semibold">Team</th>
                      <th className="text-center p-4 font-semibold">Age</th>
                      <th className="text-center p-4 font-semibold">Pos</th>
                      <th className="text-center p-4 font-semibold">MP</th>
                      <th className="text-center p-4 font-semibold">G</th>
                      <th className="text-center p-4 font-semibold">A</th>
                      <th className="text-center p-4 font-semibold">YC</th>
                      <th className="text-center p-4 font-semibold">RC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedPlayers.map((player, index) => {
                      const stats = player.stats;
                      
                      return (
                        <tr key={player.id} className="border-t hover:bg-secondary/50 transition-colors">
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
                                {player.jersey_number ? (
                                  <span className="font-display text-sm">{player.jersey_number}</span>
                                ) : (
                                  <span className="font-display text-sm">
                                    {player.full_name.slice(0, 2).toUpperCase()}
                                  </span>
                                )}
                              </div>
                              <div>
                                <p className="font-medium">{player.full_name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {player.city}, {player.region}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="text-sm">
                              {player.team?.name || 'Free Agent'}
                            </span>
                          </td>
                          <td className="p-4 text-center">{player.age}</td>
                          <td className="p-4 text-center">
                            <span className="px-2 py-1 bg-secondary rounded text-xs font-medium">
                              {player.position}
                            </span>
                          </td>
                          <td className="p-4 text-center">{stats?.matches_played || 0}</td>
                          <td className="p-4 text-center font-bold text-accent">{stats?.goals || 0}</td>
                          <td className="p-4 text-center font-medium">{stats?.assists || 0}</td>
                          <td className="p-4 text-center">
                            <span className="text-yellow-500">{stats?.yellow_cards || 0}</span>
                          </td>
                          <td className="p-4 text-center">
                            <span className="text-destructive">{stats?.red_cards || 0}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span>Pos = Position</span>
              <span>MP = Matches Played</span>
              <span>G = Goals</span>
              <span>A = Assists</span>
              <span>YC = Yellow Cards</span>
              <span>RC = Red Cards</span>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
};

export default PlayerStatsPage;
