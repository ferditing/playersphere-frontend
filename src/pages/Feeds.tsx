import { useState } from 'react';
import { Calendar, Trophy, Radio } from 'lucide-react';
import PublicLayout from '@/components/layout/PublicLayout';
import LocationFilter from '@/components/shared/LocationFilter';
import MatchListItem from '@/components/matches/MatchListItem';
import MatchDetailModal from '@/components/matches/MatchDetailModal';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import { useMatches, useRealtimeMatches } from '@/hooks/useMatches';
import type { Match } from '@/types';

const Feeds = () => {
  const [locationFilter, setLocationFilter] = useState<{ county?: string; constituency?: string; ward?: string }>({});
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  
  // Enable realtime updates
  useRealtimeMatches();

  const { data: liveMatches, isLoading: loadingLive } = useMatches('live');
  const { data: upcomingMatches, isLoading: loadingUpcoming } = useMatches('scheduled');
  const { data: pastMatches, isLoading: loadingPast } = useMatches('finished');

  const isLoading = loadingLive || loadingUpcoming || loadingPast;

  const handleMatchClick = (match: Match) => {
    setSelectedMatch(match);
    setModalOpen(true);
  };

  return (
    <PublicLayout>
      <div className="space-y-6">
        {/* Location Filter */}
        <LocationFilter value={locationFilter} onChange={setLocationFilter} />

        {isLoading ? (
          <div className="py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Live Matches Section */}
            {liveMatches && liveMatches.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Radio className="h-5 w-5 text-destructive animate-pulse" />
                  Live Matches
                  <span className="ml-2 text-xs font-normal bg-destructive/10 text-destructive px-2 py-0.5 rounded-full">
                    {liveMatches.length} live
                  </span>
                </h2>
                <div className="space-y-2">
                  {liveMatches.map((match) => (
                    <MatchListItem 
                      key={match.id} 
                      match={match} 
                      onClick={() => handleMatchClick(match)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Upcoming Matches Section */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Upcoming Matches
              </h2>
              {upcomingMatches && upcomingMatches.length > 0 ? (
                <div className="space-y-2">
                  {upcomingMatches.slice(0, 10).map((match) => (
                    <MatchListItem 
                      key={match.id} 
                      match={match} 
                      onClick={() => handleMatchClick(match)}
                    />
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

            {/* Recent Results Section */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Trophy className="h-5 w-5 text-accent" />
                Recent Results
              </h2>
              {pastMatches && pastMatches.length > 0 ? (
                <div className="space-y-2">
                  {pastMatches.slice(0, 10).map((match) => (
                    <MatchListItem 
                      key={match.id} 
                      match={match} 
                      onClick={() => handleMatchClick(match)}
                    />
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

      {/* Match Detail Modal */}
      <MatchDetailModal 
        match={selectedMatch} 
        open={modalOpen} 
        onClose={() => setModalOpen(false)}
      />
    </PublicLayout>
  );
};

export default Feeds;
