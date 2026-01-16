import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Radio, MapPin, Shield, Calendar, Clock, Target, Activity, TrendingUp, Users } from 'lucide-react';
import { format } from 'date-fns';
import PublicLayout from '@/components/layout/PublicLayout';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { useMatch, useMatchEvents, useRealtimeMatches } from '@/hooks/useMatches';
import { useAutoRefresh } from '@/hooks/useAutoRefresh';
import { cn } from '@/lib/utils';
import type { MatchEvent } from '@/types';

const getEventIcon = (type: string) => {
  switch (type) {
    case 'goal': return '⚽';
    case 'own_goal': return '🔴⚽';
    case 'yellow_card': return '🟨';
    case 'red_card': return '🟥';
    case 'substitution': return '🔄';
    case 'shot_on_target': return '🎯';
    case 'shot_off_target': return '❌';
    case 'corner': return '📐';
    case 'foul': return '⚠️';
    case 'save': return '🧤';
    case 'assist': return '👟';
    default: return '•';
  }
};

interface StatBarProps {
  label: string;
  homeValue: number;
  awayValue: number;
}

const StatBar = ({ label, homeValue, awayValue }: StatBarProps) => {
  const total = homeValue + awayValue || 1;
  const homePercent = (homeValue / total) * 100;

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="font-bold text-lg">{homeValue}</span>
        <span className="text-muted-foreground">{label}</span>
        <span className="font-bold text-lg">{awayValue}</span>
      </div>
      <div className="flex gap-1 h-3 rounded-full overflow-hidden">
        <div 
          className="bg-primary transition-all rounded-l-full" 
          style={{ width: `${homePercent}%` }}
        />
        <div 
          className="bg-secondary transition-all rounded-r-full flex-1" 
        />
      </div>
    </div>
  );
};

const LiveMatchView = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  // Enable realtime updates
  useRealtimeMatches();
  
  // Auto-refresh every 3 seconds for live stats
  useAutoRefresh(3000);
  
  const { data: match, isLoading: loadingMatch } = useMatch(id || '');
  const { data: events, isLoading: loadingEvents } = useMatchEvents(id || '');

  if (loadingMatch) {
    return (
      <PublicLayout>
        <LoadingSpinner size="lg" className="py-12" />
      </PublicLayout>
    );
  }

  if (!match) {
    return (
      <PublicLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Match not found</p>
          <Button variant="link" onClick={() => navigate('/feeds')}>
            Go back to feeds
          </Button>
        </div>
      </PublicLayout>
    );
  }

  const isLive = match.status === 'live';
  const isFinished = match.status === 'finished';
  const isScheduled = match.status === 'scheduled';

  // Calculate stats from events
  const homeEvents = events?.filter(e => e.team_id === match.home_team_id) || [];
  const awayEvents = events?.filter(e => e.team_id === match.away_team_id) || [];

  const getEventCount = (teamEvents: MatchEvent[], type: string) => 
    teamEvents.filter(e => e.event_type === type).length;

  const homeShots = getEventCount(homeEvents, 'shot_on_target') + getEventCount(homeEvents, 'shot_off_target') + (match.home_score || 0);
  const awayShots = getEventCount(awayEvents, 'shot_on_target') + getEventCount(awayEvents, 'shot_off_target') + (match.away_score || 0);
  const homeShotsOnTarget = getEventCount(homeEvents, 'shot_on_target') + (match.home_score || 0);
  const awayShotsOnTarget = getEventCount(awayEvents, 'shot_on_target') + (match.away_score || 0);
  const homeCorners = getEventCount(homeEvents, 'corner');
  const awayCorners = getEventCount(awayEvents, 'corner');
  const homeFouls = getEventCount(homeEvents, 'foul');
  const awayFouls = getEventCount(awayEvents, 'foul');
  const homeYellows = getEventCount(homeEvents, 'yellow_card');
  const awayYellows = getEventCount(awayEvents, 'yellow_card');
  const homeReds = getEventCount(homeEvents, 'red_card');
  const awayReds = getEventCount(awayEvents, 'red_card');

  // Calculate possession based on events
  const totalEvents = (events?.length || 0);
  const homeEventCount = homeEvents.length;
  const homePossession = totalEvents > 0 ? Math.round((homeEventCount / totalEvents) * 100) : 50;
  const awayPossession = 100 - homePossession;

  return (
    <PublicLayout>
      <div className="min-h-[calc(100vh-200px)] flex flex-col">
        {/* Back Button */}
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="self-start mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        {/* Match Header */}
        <div className={cn(
          "rounded-xl p-6 mb-6",
          isLive ? "bg-gradient-to-r from-destructive/20 via-destructive/10 to-destructive/20" : "bg-gradient-to-r from-primary/10 via-background to-secondary/10"
        )}>
          {/* Status Badge */}
          <div className="flex justify-center mb-6">
            {isLive ? (
              <Badge className="bg-destructive text-destructive-foreground animate-pulse px-6 py-2 text-lg">
                <Radio className="h-4 w-4 mr-2 animate-pulse" />
                LIVE - {match.current_minute}'
              </Badge>
            ) : isFinished ? (
              <Badge variant="secondary" className="px-6 py-2 text-lg">Full Time</Badge>
            ) : (
              <Badge variant="outline" className="px-6 py-2">
                <Clock className="h-4 w-4 mr-2" />
                {format(new Date(match.match_date), 'MMM d, yyyy • HH:mm')}
              </Badge>
            )}
          </div>

          {/* Teams & Score */}
          <div className="grid grid-cols-3 gap-4 items-center">
            {/* Home Team */}
            <div className="text-center">
              <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-3 rounded-full bg-card border-4 border-primary/30 flex items-center justify-center shadow-lg">
                <span className="font-display text-2xl sm:text-3xl">
                  {match.home_team?.name?.slice(0, 2).toUpperCase() || 'HM'}
                </span>
              </div>
              <h3 className="font-bold text-lg sm:text-xl">{match.home_team?.name}</h3>
              <p className="text-sm text-muted-foreground">Home</p>
            </div>

            {/* Score */}
            <div className="text-center">
              {isScheduled ? (
                <div className="text-4xl sm:text-5xl font-display text-muted-foreground">VS</div>
              ) : (
                <div className={cn(
                  "text-6xl sm:text-7xl font-display tracking-wider",
                  isLive && "text-destructive"
                )}>
                  {match.home_score} - {match.away_score}
                </div>
              )}
            </div>

            {/* Away Team */}
            <div className="text-center">
              <div className="w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-3 rounded-full bg-card border-4 border-secondary/30 flex items-center justify-center shadow-lg">
                <span className="font-display text-2xl sm:text-3xl">
                  {match.away_team?.name?.slice(0, 2).toUpperCase() || 'AW'}
                </span>
              </div>
              <h3 className="font-bold text-lg sm:text-xl">{match.away_team?.name}</h3>
              <p className="text-sm text-muted-foreground">Away</p>
            </div>
          </div>

          {/* Venue & Competition */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-6 pt-4 border-t border-border/50">
            {match.venue && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{match.venue}</span>
              </div>
            )}
            {match.competition && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Shield className="h-4 w-4" />
                <span>{match.competition}</span>
              </div>
            )}
          </div>
        </div>

        {/* Tabs for Stats, Events, Info */}
        <Tabs defaultValue="stats" className="flex-1">
          <TabsList className="w-full grid grid-cols-3 mb-4">
            <TabsTrigger value="stats" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              <span className="hidden sm:inline">Stats</span>
            </TabsTrigger>
            <TabsTrigger value="events" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Events</span>
            </TabsTrigger>
            <TabsTrigger value="info" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Info</span>
            </TabsTrigger>
          </TabsList>

          {/* Stats Tab */}
          <TabsContent value="stats" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Match Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isScheduled ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Target className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">Match statistics will be available once the game starts</p>
                  </div>
                ) : loadingEvents ? (
                  <LoadingSpinner />
                ) : (
                  <div className="space-y-6">
                    {/* Possession */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-bold text-2xl text-primary">{homePossession}%</span>
                        <span className="text-muted-foreground font-medium">Possession</span>
                        <span className="font-bold text-2xl text-secondary-foreground">{awayPossession}%</span>
                      </div>
                      <div className="flex h-4 rounded-full overflow-hidden">
                        <div 
                          className="bg-primary transition-all" 
                          style={{ width: `${homePossession}%` }}
                        />
                        <div 
                          className="bg-secondary transition-all" 
                          style={{ width: `${awayPossession}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <StatBar label="Total Shots" homeValue={homeShots} awayValue={awayShots} />
                      <StatBar label="Shots on Target" homeValue={homeShotsOnTarget} awayValue={awayShotsOnTarget} />
                      <StatBar label="Corners" homeValue={homeCorners} awayValue={awayCorners} />
                      <StatBar label="Fouls" homeValue={homeFouls} awayValue={awayFouls} />
                    </div>
                    
                    {/* Cards */}
                    <div className="flex justify-between items-center py-4 border-t">
                      <div className="flex gap-4">
                        <span className="flex items-center gap-2 text-lg">
                          🟨 {homeYellows}
                        </span>
                        <span className="flex items-center gap-2 text-lg">
                          🟥 {homeReds}
                        </span>
                      </div>
                      <span className="text-muted-foreground font-medium">Cards</span>
                      <div className="flex gap-4">
                        <span className="flex items-center gap-2 text-lg">
                          🟨 {awayYellows}
                        </span>
                        <span className="flex items-center gap-2 text-lg">
                          🟥 {awayReds}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Events Tab */}
          <TabsContent value="events" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Match Events
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isScheduled ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Activity className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">Match events will appear here during the game</p>
                  </div>
                ) : loadingEvents ? (
                  <LoadingSpinner />
                ) : events && events.length > 0 ? (
                  <div className="space-y-3 max-h-[50vh] overflow-y-auto">
                    {events.map((event) => {
                      const isHomeEvent = event.team_id === match.home_team_id;
                      return (
                        <div 
                          key={event.id} 
                          className={cn(
                            "flex items-center gap-4 p-4 rounded-lg bg-muted/50",
                            isHomeEvent ? "" : "flex-row-reverse text-right"
                          )}
                        >
                          <div className="flex-shrink-0 w-12 h-12 rounded-full bg-card flex items-center justify-center text-2xl shadow">
                            {getEventIcon(event.event_type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold capitalize">
                              {event.event_type.replace('_', ' ')}
                            </p>
                            <p className="text-sm text-muted-foreground truncate">
                              {event.player?.full_name || (isHomeEvent ? match.home_team?.name : match.away_team?.name)}
                            </p>
                          </div>
                          <Badge variant="outline" className="flex-shrink-0 text-lg px-4 py-2">
                            {event.minute}'
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <p className="text-lg">No events recorded yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Info Tab */}
          <TabsContent value="info" className="mt-0">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Match Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-muted/50 rounded-lg p-4">
                    <p className="text-sm text-muted-foreground mb-2">Date & Time</p>
                    <p className="font-bold flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      {format(new Date(match.match_date), 'MMMM d, yyyy')}
                    </p>
                    <p className="text-muted-foreground ml-7">
                      {format(new Date(match.match_date), 'HH:mm')}
                    </p>
                  </div>
                  
                  <div className="bg-muted/50 rounded-lg p-4">
                    <p className="text-sm text-muted-foreground mb-2">Venue</p>
                    <p className="font-bold flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      {match.venue || 'TBD'}
                    </p>
                    <p className="text-muted-foreground ml-7">
                      {match.city && `${match.city}, `}{match.region || match.country}
                    </p>
                  </div>
                </div>

                {match.competition && (
                  <div className="bg-muted/50 rounded-lg p-4">
                    <p className="text-sm text-muted-foreground mb-2">Competition</p>
                    <p className="font-bold flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      {match.competition}
                    </p>
                  </div>
                )}

                {/* Team Info Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                    <p className="text-sm text-muted-foreground mb-2">Home Team</p>
                    <p className="font-bold text-lg">{match.home_team?.name}</p>
                    {match.home_team?.city && (
                      <p className="text-sm text-muted-foreground">
                        {match.home_team.city}, {match.home_team.region}
                      </p>
                    )}
                  </div>
                  <div className="bg-secondary/5 border border-secondary/20 rounded-lg p-4">
                    <p className="text-sm text-muted-foreground mb-2">Away Team</p>
                    <p className="font-bold text-lg">{match.away_team?.name}</p>
                    {match.away_team?.city && (
                      <p className="text-sm text-muted-foreground">
                        {match.away_team.city}, {match.away_team.region}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PublicLayout>
  );
};

export default LiveMatchView;
