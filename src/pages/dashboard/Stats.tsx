import { BarChart3, Target, Trophy } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatsCard from '@/components/shared/StatsCard';
import EmptyState from '@/components/shared/EmptyState';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { useAuth } from '@/contexts/AuthContext';
import { useCoachTeams } from '@/hooks/useTeams';
import { useTeamStats, usePlayerStats } from '@/hooks/useStats';
import { useTeamPlayers } from '@/hooks/usePlayers';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState } from 'react';

const StatsPage = () => {
  const { coach } = useAuth();
  const [selectedTeam, setSelectedTeam] = useState<string>('');

  const { data: teams, isLoading: loadingTeams } = useCoachTeams(coach?.id || '');
  const { data: players } = useTeamPlayers(selectedTeam);
  const { data: allTeamStats } = useTeamStats();
  const { data: allPlayerStats } = usePlayerStats();

  const selectedTeamStats = allTeamStats?.find(s => s.team_id === selectedTeam);
  const teamPlayerStats = allPlayerStats?.filter(s => 
    players?.some(p => p.id === s.player_id)
  ) || [];

  const totalGoals = teamPlayerStats.reduce((acc, s) => acc + (s.goals || 0), 0);
  const totalAssists = teamPlayerStats.reduce((acc, s) => acc + (s.assists || 0), 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Statistics</h1>
            <p className="text-muted-foreground">View team and player performance data</p>
          </div>
          <Select value={selectedTeam} onValueChange={setSelectedTeam}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select a team" />
            </SelectTrigger>
            <SelectContent>
              {teams?.map(team => (
                <SelectItem key={team.id} value={team.id}>{team.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loadingTeams ? (
          <LoadingSpinner size="lg" className="py-12" />
        ) : !teams || teams.length === 0 ? (
          <EmptyState
            icon={<BarChart3 className="h-8 w-8 text-muted-foreground" />}
            title="No Teams Created"
            description="Create a team first to start tracking statistics."
          />
        ) : !selectedTeam ? (
          <EmptyState
            icon={<BarChart3 className="h-8 w-8 text-muted-foreground" />}
            title="Select a Team"
            description="Choose a team from the dropdown to view its statistics."
          />
        ) : (
          <div className="space-y-6">
            {/* Team Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatsCard
                title="Matches Played"
                value={selectedTeamStats?.matches_played || 0}
                icon={<Trophy className="h-5 w-5" />}
              />
              <StatsCard
                title="Wins"
                value={selectedTeamStats?.wins || 0}
                icon={<Trophy className="h-5 w-5 text-accent" />}
              />
              <StatsCard
                title="Goals Scored"
                value={selectedTeamStats?.goals_for || 0}
                icon={<Target className="h-5 w-5" />}
              />
              <StatsCard
                title="Goals Conceded"
                value={selectedTeamStats?.goals_against || 0}
                icon={<Target className="h-5 w-5 text-destructive" />}
              />
            </div>

            {/* Form Stats */}
            <div className="bg-card rounded-lg border p-6">
              <h3 className="font-bold mb-4">Season Summary</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
                <div>
                  <p className="text-3xl font-bold text-accent">{selectedTeamStats?.wins || 0}</p>
                  <p className="text-sm text-muted-foreground">Wins</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-muted-foreground">{selectedTeamStats?.draws || 0}</p>
                  <p className="text-sm text-muted-foreground">Draws</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-destructive">{selectedTeamStats?.losses || 0}</p>
                  <p className="text-sm text-muted-foreground">Losses</p>
                </div>
                <div>
                  <p className="text-3xl font-bold">{selectedTeamStats?.clean_sheets || 0}</p>
                  <p className="text-sm text-muted-foreground">Clean Sheets</p>
                </div>
                <div>
                  <p className="text-3xl font-bold">
                    {(selectedTeamStats?.wins || 0) * 3 + (selectedTeamStats?.draws || 0)}
                  </p>
                  <p className="text-sm text-muted-foreground">Points</p>
                </div>
              </div>
            </div>

            {/* Player Stats */}
            <div className="bg-card rounded-lg border overflow-hidden">
              <div className="p-4 border-b">
                <h3 className="font-bold">Player Statistics</h3>
              </div>
              {players && players.length > 0 ? (
                <table className="w-full">
                  <thead className="bg-secondary">
                    <tr>
                      <th className="text-left p-4 font-semibold">Player</th>
                      <th className="text-center p-4 font-semibold">MP</th>
                      <th className="text-center p-4 font-semibold">G</th>
                      <th className="text-center p-4 font-semibold">A</th>
                      <th className="text-center p-4 font-semibold">YC</th>
                      <th className="text-center p-4 font-semibold">RC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {players.map(player => {
                      const stats = teamPlayerStats.find(s => s.player_id === player.id);
                      return (
                        <tr key={player.id} className="border-t hover:bg-secondary/50">
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <span className="font-display text-sm w-6">{player.jersey_number || '-'}</span>
                              <span className="font-medium">{player.full_name}</span>
                              <span className="text-xs px-2 py-0.5 bg-secondary rounded">{player.position}</span>
                            </div>
                          </td>
                          <td className="p-4 text-center">{stats?.matches_played || 0}</td>
                          <td className="p-4 text-center font-bold text-accent">{stats?.goals || 0}</td>
                          <td className="p-4 text-center">{stats?.assists || 0}</td>
                          <td className="p-4 text-center text-yellow-500">{stats?.yellow_cards || 0}</td>
                          <td className="p-4 text-center text-destructive">{stats?.red_cards || 0}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot className="bg-secondary font-bold">
                    <tr>
                      <td className="p-4">Total</td>
                      <td className="p-4 text-center">-</td>
                      <td className="p-4 text-center text-accent">{totalGoals}</td>
                      <td className="p-4 text-center">{totalAssists}</td>
                      <td className="p-4 text-center">-</td>
                      <td className="p-4 text-center">-</td>
                    </tr>
                  </tfoot>
                </table>
              ) : (
                <div className="p-8 text-center text-muted-foreground">
                  No players in this team yet.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default StatsPage;
