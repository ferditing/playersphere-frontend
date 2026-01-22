import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Trophy, Radio } from 'lucide-react';
import PublicLayout from '@/components/layout/PublicLayout';
import LocationFilter from '@/components/shared/LocationFilter';
import MatchListItem from '@/components/matches/MatchListItem';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import { useMatches } from '@/hooks/useMatches';
import { useAutoRefresh } from '@/hooks/useAutoRefresh';
import type { Match } from '@/types';

const Feeds = () => {
  const navigate = useNavigate();
  const [locationFilter, setLocationFilter] = useState<{ county?: string; constituency?: string; ward?: string }>({});
  
  // Auto-refresh every 3 seconds
  useAutoRefresh(3000);

  console.log('About to call useMatches for live');
  const { data: liveMatches, isLoading: loadingLive } = useMatches({ status: 'live' });
  console.log('About to call useMatches for scheduled');
  const { data: upcomingMatches, isLoading: loadingUpcoming } = useMatches({ status: 'scheduled' });
  console.log('About to call useMatches for finished');
  const { data: pastMatches, isLoading: loadingPast } = useMatches({ status: 'finished' });

  console.log('Feeds data:', { liveMatches, upcomingMatches, pastMatches });
  console.log('Past matches count:', pastMatches?.length || 0);
  console.log('Past matches details:', pastMatches);

  const isLoading = loadingLive || loadingUpcoming || loadingPast;
  const now = new Date();

  // Client-side stricter classification to avoid duplicates across sections
  const safeLiveMatches = (liveMatches || []).filter(m => m.status === 'live' && !!m.started_at);
  const safeUpcomingMatches = (upcomingMatches || []).filter(m => {
    // treat as upcoming only if scheduled and start time is in the future
    const start = new Date(m.match_date);
    return m.status === 'scheduled' && start > now;
  });
  const safePastMatches = (pastMatches || []).filter(m => {
    console.log('Filtering match:', m.id, 'status:', m.status, 'type:', typeof m.status);
    return m.status === 'finished' || !!m.ended_at;
  });
  
  console.log('Filtered matches:', { safeLiveMatches, safeUpcomingMatches, safePastMatches });

  const handleMatchClick = (match: Match) => {
    // Force URL update in browser
    window.history.pushState({}, '', `/match/${match.id}`);
    navigate(`/match/${match.id}`);
  };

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
        ) : (
          <div className="space-y-8">
            {/* Live Matches Section */}
            {safeLiveMatches.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <Radio className="h-5 w-5 text-destructive animate-pulse" />
                  Live Matches
                  <span className="ml-2 text-xs font-normal bg-destructive/10 text-destructive px-2 py-0.5 rounded-full">
                    {safeLiveMatches.length} live
                  </span>
                </h2>
                <div className="space-y-2">
                  {safeLiveMatches.map((match) => (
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
              {safeUpcomingMatches && safeUpcomingMatches.length > 0 ? (
                <div className="space-y-2">
                  {safeUpcomingMatches.slice(0, 10).map((match) => (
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
              {safePastMatches && safePastMatches.length > 0 ? (
                <div className="space-y-2">
                  {safePastMatches.slice(0, 10).map((match) => (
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
    </PublicLayout>
  );
};

export default Feeds;
