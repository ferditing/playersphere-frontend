import { Trophy, Users, Calendar, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatsCard from '@/components/shared/StatsCard';
import MatchCard from '@/components/shared/MatchCard';
import EmptyState from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useCoachTeams } from '@/hooks/useTeams';
import { useMatches } from '@/hooks/useMatches';
import { usePendingInterests } from '@/hooks/useMatchInterests';

const Dashboard = () => {
  const { coach, user } = useAuth();
  const { data: teams } = useCoachTeams(coach?.id || '');
  const { data: liveMatches } = useMatches('live');
  const { data: upcomingMatches } = useMatches('scheduled');
  const { data: pendingInterests } = usePendingInterests(user?.id || '');

  // Filter matches for coach's teams
  const teamIds = teams?.map(t => t.id) || [];
  const myLiveMatches = liveMatches?.filter(m => 
    teamIds.includes(m.home_team_id) || teamIds.includes(m.away_team_id)
  ) || [];
  const myUpcomingMatches = upcomingMatches?.filter(m => 
    teamIds.includes(m.home_team_id) || teamIds.includes(m.away_team_id)
  ) || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome */}
        <div className="bg-card rounded-lg border p-6">
          <h1 className="text-2xl font-bold mb-2">
            Welcome back, {coach?.full_name || 'Coach'}! 👋
          </h1>
          <p className="text-muted-foreground">
            Here's an overview of your teams and upcoming activities.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatsCard
            title="My Teams"
            value={teams?.length || 0}
            icon={<Trophy className="h-5 w-5" />}
          />
          <StatsCard
            title="Total Players"
            value={teams?.reduce((acc, t) => acc, 0) || 0}
            icon={<Users className="h-5 w-5" />}
          />
          <StatsCard
            title="Upcoming Matches"
            value={myUpcomingMatches.length}
            icon={<Calendar className="h-5 w-5" />}
          />
          <StatsCard
            title="Match Requests"
            value={pendingInterests?.length || 0}
            icon={<Activity className="h-5 w-5" />}
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/dashboard/teams">
            <Button variant="outline" className="w-full h-20 text-left flex flex-col items-start justify-center">
              <Trophy className="h-5 w-5 mb-1 text-primary" />
              <span>Manage Teams</span>
            </Button>
          </Link>
          <Link to="/dashboard/players">
            <Button variant="outline" className="w-full h-20 text-left flex flex-col items-start justify-center">
              <Users className="h-5 w-5 mb-1 text-accent" />
              <span>Manage Players</span>
            </Button>
          </Link>
          <Link to="/dashboard/matches">
            <Button variant="outline" className="w-full h-20 text-left flex flex-col items-start justify-center">
              <Calendar className="h-5 w-5 mb-1 text-muted-foreground" />
              <span>Schedule Match</span>
            </Button>
          </Link>
        </div>

        {/* Pending Match Requests */}
        {pendingInterests && pendingInterests.length > 0 && (
          <div className="bg-card rounded-lg border p-6">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Activity className="h-5 w-5 text-destructive" />
              Pending Match Requests
              <span className="ml-2 bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded-full">
                {pendingInterests.length}
              </span>
            </h2>
            <div className="space-y-3">
              {pendingInterests.slice(0, 3).map(interest => (
                <div key={interest.id} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                  <div>
                    <p className="font-medium">
                      {interest.requesting_team?.name} wants to play
                    </p>
                    <p className="text-sm text-muted-foreground">
                      vs {interest.target_team?.name}
                    </p>
                  </div>
                  <Link to="/dashboard/match-requests">
                    <Button size="sm">Review</Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Live Matches */}
        {myLiveMatches.length > 0 && (
          <div>
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span className="w-3 h-3 bg-destructive rounded-full animate-pulse" />
              Live Now
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myLiveMatches.map(match => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          </div>
        )}

        {/* Upcoming Matches */}
        <div>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Your Upcoming Matches
          </h2>
          {myUpcomingMatches.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {myUpcomingMatches.slice(0, 3).map(match => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
              title="No Upcoming Matches"
              description="You don't have any scheduled matches. Start by expressing interest in playing another team!"
              action={{
                label: 'Find Opponents',
                onClick: () => {}
              }}
            />
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
