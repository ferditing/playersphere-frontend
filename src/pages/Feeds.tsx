import { useState } from 'react';
import { Calendar, Trophy, Users, Activity } from 'lucide-react';
import PublicLayout from '@/components/layout/PublicLayout';
import LocationFilter from '@/components/shared/LocationFilter';
import MatchCard from '@/components/shared/MatchCard';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import { useMatches, useRealtimeMatches } from '@/hooks/useMatches';
import { useTeams } from '@/hooks/useTeams';
import { usePlayers } from '@/hooks/usePlayers';
import type { LocationFilter as LocationFilterType } from '@/types';

const Feeds = () => {
  const [locationFilter, setLocationFilter] = useState<LocationFilterType>({});
  
  // Enable realtime updates
  useRealtimeMatches();

  const { data: liveMatches, isLoading: loadingLive } = useMatches('live');
  const { data: upcomingMatches, isLoading: loadingUpcoming } = useMatches('scheduled');
  const { data: pastMatches, isLoading: loadingPast } = useMatches('finished');
  const { data: teams } = useTeams(locationFilter);
  const { data: players } = usePlayers(locationFilter);

  const isLoading = loadingLive || loadingUpcoming || loadingPast;

  return (
    <PublicLayout>
      <div className="space-y-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-card rounded-lg border p-4 text-center">
            <Trophy className="h-8 w-8 mx-auto mb-2 text-primary" />
            <p className="text-2xl font-bold">{teams?.length || 0}</p>
            <p className="text-sm text-muted-foreground">Teams</p>
          </div>
          <div className="bg-card rounded-lg border p-4 text-center">
            <Users className="h-8 w-8 mx-auto mb-2 text-accent" />
            <p className="text-2xl font-bold">{players?.length || 0}</p>
            <p className="text-sm text-muted-foreground">Players</p>
          </div>
          <div className="bg-card rounded-lg border p-4 text-center">
            <Activity className="h-8 w-8 mx-auto mb-2 text-destructive" />
            <p className="text-2xl font-bold">{liveMatches?.length || 0}</p>
            <p className="text-sm text-muted-foreground">Live Now</p>
          </div>
          <div className="bg-card rounded-lg border p-4 text-center">
            <Calendar className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-2xl font-bold">{upcomingMatches?.length || 0}</p>
            <p className="text-sm text-muted-foreground">Upcoming</p>
          </div>
        </div>

        {/* Location Filter */}
        <LocationFilter value={locationFilter} onChange={setLocationFilter} />

        {isLoading ? (
          <div className="py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Live Matches */}
            {liveMatches && liveMatches.length > 0 && (
              <section>
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 bg-destructive rounded-full animate-pulse" />
                  Live Matches
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {liveMatches.map((match) => (
                    <MatchCard key={match.id} match={match} />
                  ))}
                </div>
              </section>
            )}

            {/* Upcoming Matches */}
            <section>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Upcoming Matches
              </h2>
              {upcomingMatches && upcomingMatches.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {upcomingMatches.slice(0, 6).map((match) => (
                    <MatchCard key={match.id} match={match} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
                  title="No Upcoming Matches"
                  description="There are no matches scheduled at the moment. Check back later!"
                />
              )}
            </section>

            {/* Past Matches */}
            <section>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Trophy className="h-5 w-5 text-accent" />
                Recent Results
              </h2>
              {pastMatches && pastMatches.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {pastMatches.slice(0, 6).map((match) => (
                    <MatchCard key={match.id} match={match} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={<Trophy className="h-8 w-8 text-muted-foreground" />}
                  title="No Match Results Yet"
                  description="Match results will appear here once games are completed."
                />
              )}
            </section>
          </div>
        )}
      </div>
    </PublicLayout>
  );
};

export default Feeds;
