import { format } from 'date-fns';
import { X, MapPin, Calendar, Clock, Users, Target, Shield, Activity, TrendingUp } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useMatchEvents } from '@/hooks/useMatches';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import type { Match, MatchEvent } from '@/types';

interface MatchDetailModalProps {
  match: Match | null;
  open: boolean;
  onClose: () => void;
}

interface StatBarProps {
  label: string;
  homeValue: number;
  awayValue: number;
}

const StatBar = ({ label, homeValue, awayValue }: StatBarProps) => {
  const total = homeValue + awayValue || 1;
  const homePercent = (homeValue / total) * 100;
  const awayPercent = (awayValue / total) * 100;

  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="font-medium">{homeValue}</span>
        <span className="text-muted-foreground text-xs">{label}</span>
        <span className="font-medium">{awayValue}</span>
      </div>
      <div className="flex gap-1 h-2">
        <div 
          className="bg-primary rounded-l transition-all" 
          style={{ width: `${homePercent}%` }}
        />
        <div 
          className="bg-secondary rounded-r transition-all" 
          style={{ width: `${awayPercent}%` }}
        />
      </div>
    </div>
  );
};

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

const MatchDetailModal = ({ match, open, onClose }: MatchDetailModalProps) => {
  const { data: events, isLoading: loadingEvents } = useMatchEvents(match?.id || '');

  if (!match) return null;

  const isLive = match.status === 'live';
  const isFinished = match.status === 'finished';
  const isScheduled = match.status === 'scheduled';

  // Calculate stats from events
  const homeEvents = events?.filter(e => e.team_id === match.home_team_id) || [];
  const awayEvents = events?.filter(e => e.team_id === match.away_team_id) || [];

  const getEventCount = (teamEvents: MatchEvent[], type: string) => 
    teamEvents.filter(e => e.event_type === type).length;

  const homeShots = getEventCount(homeEvents, 'shot_on_target') + getEventCount(homeEvents, 'shot_off_target');
  const awayShots = getEventCount(awayEvents, 'shot_on_target') + getEventCount(awayEvents, 'shot_off_target');
  const homeShotsOnTarget = getEventCount(homeEvents, 'shot_on_target');
  const awayShotsOnTarget = getEventCount(awayEvents, 'shot_on_target');
  const homeCorners = getEventCount(homeEvents, 'corner');
  const awayCorners = getEventCount(awayEvents, 'corner');
  const homeFouls = getEventCount(homeEvents, 'foul');
  const awayFouls = getEventCount(awayEvents, 'foul');
  const homeYellows = getEventCount(homeEvents, 'yellow_card');
  const awayYellows = getEventCount(awayEvents, 'yellow_card');
  const homeReds = getEventCount(homeEvents, 'red_card');
  const awayReds = getEventCount(awayEvents, 'red_card');

  // Mock possession (can be calculated from events or stored separately)
  const homePossession = 50 + Math.floor(Math.random() * 20) - 10;
  const awayPossession = 100 - homePossession;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] p-0 overflow-hidden">
        {/* Match Header Banner */}
        <div className={`p-6 ${isLive ? 'bg-destructive/10' : 'bg-gradient-to-r from-primary/10 to-accent/10'}`}>
          {/* Status */}
          <div className="flex justify-center mb-4">
            {isLive ? (
              <Badge className="bg-destructive text-destructive-foreground animate-pulse px-4 py-1">
                🔴 LIVE - {match.current_minute}'
              </Badge>
            ) : isFinished ? (
              <Badge variant="secondary" className="px-4 py-1">Full Time</Badge>
            ) : (
              <Badge variant="outline" className="px-4 py-1">
                <Clock className="h-3 w-3 mr-1" />
                {format(new Date(match.match_date), 'MMM d, yyyy • HH:mm')}
              </Badge>
            )}
          </div>

          {/* Teams & Score */}
          <div className="flex items-center justify-between gap-4">
            {/* Home Team */}
            <div className="flex-1 text-center">
              <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-card border-2 flex items-center justify-center">
                <span className="font-display text-xl">
                  {match.home_team?.name?.slice(0, 2).toUpperCase() || 'HM'}
                </span>
              </div>
              <h3 className="font-bold text-sm truncate">{match.home_team?.name}</h3>
              <p className="text-xs text-muted-foreground">Home</p>
            </div>

            {/* Score */}
            <div className="text-center px-4">
              {isScheduled ? (
                <div className="text-3xl font-display text-muted-foreground">VS</div>
              ) : (
                <div className={`text-5xl font-display tracking-wider ${isLive ? 'text-destructive' : ''}`}>
                  {match.home_score} - {match.away_score}
                </div>
              )}
            </div>

            {/* Away Team */}
            <div className="flex-1 text-center">
              <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-card border-2 flex items-center justify-center">
                <span className="font-display text-xl">
                  {match.away_team?.name?.slice(0, 2).toUpperCase() || 'AW'}
                </span>
              </div>
              <h3 className="font-bold text-sm truncate">{match.away_team?.name}</h3>
              <p className="text-xs text-muted-foreground">Away</p>
            </div>
          </div>

          {/* Venue & Competition */}
          <div className="flex items-center justify-center gap-4 mt-4 text-xs text-muted-foreground">
            {match.venue && (
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                <span>{match.venue}</span>
              </div>
            )}
            {match.competition && (
              <div className="flex items-center gap-1">
                <Shield className="h-3 w-3" />
                <span>{match.competition}</span>
              </div>
            )}
          </div>
        </div>

        {/* Tabs Content */}
        <Tabs defaultValue="stats" className="flex-1">
          <TabsList className="w-full rounded-none border-b bg-transparent h-11">
            <TabsTrigger value="stats" className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
              <Activity className="h-4 w-4 mr-2" />
              Stats
            </TabsTrigger>
            <TabsTrigger value="events" className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
              <TrendingUp className="h-4 w-4 mr-2" />
              Events
            </TabsTrigger>
            <TabsTrigger value="info" className="flex-1 data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">
              <Users className="h-4 w-4 mr-2" />
              Info
            </TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[300px]">
            {/* Stats Tab */}
            <TabsContent value="stats" className="p-4 space-y-4 mt-0">
              {isScheduled ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Target className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Match statistics will be available once the game starts</p>
                </div>
              ) : loadingEvents ? (
                <LoadingSpinner />
              ) : (
                <div className="space-y-4">
                  {/* Possession */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{homePossession}%</span>
                      <span className="text-muted-foreground text-xs">Possession</span>
                      <span className="font-medium">{awayPossession}%</span>
                    </div>
                    <div className="flex h-3 rounded-full overflow-hidden">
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

                  <StatBar label="Total Shots" homeValue={homeShots} awayValue={awayShots} />
                  <StatBar label="Shots on Target" homeValue={homeShotsOnTarget} awayValue={awayShotsOnTarget} />
                  <StatBar label="Corners" homeValue={homeCorners} awayValue={awayCorners} />
                  <StatBar label="Fouls" homeValue={homeFouls} awayValue={awayFouls} />
                  
                  {/* Cards */}
                  <div className="flex justify-between items-center py-2">
                    <div className="flex gap-2">
                      {homeYellows > 0 && (
                        <span className="flex items-center gap-1 text-xs">
                          🟨 {homeYellows}
                        </span>
                      )}
                      {homeReds > 0 && (
                        <span className="flex items-center gap-1 text-xs">
                          🟥 {homeReds}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">Cards</span>
                    <div className="flex gap-2">
                      {awayYellows > 0 && (
                        <span className="flex items-center gap-1 text-xs">
                          🟨 {awayYellows}
                        </span>
                      )}
                      {awayReds > 0 && (
                        <span className="flex items-center gap-1 text-xs">
                          🟥 {awayReds}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* Events/Commentary Tab */}
            <TabsContent value="events" className="p-4 mt-0">
              {isScheduled ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Match events will appear here during the game</p>
                </div>
              ) : loadingEvents ? (
                <LoadingSpinner />
              ) : events && events.length > 0 ? (
                <div className="space-y-2">
                  {events.map((event) => {
                    const isHomeEvent = event.team_id === match.home_team_id;
                    return (
                      <div 
                        key={event.id} 
                        className={`flex items-center gap-3 p-3 rounded-lg bg-muted/50 ${
                          isHomeEvent ? '' : 'flex-row-reverse text-right'
                        }`}
                      >
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-card flex items-center justify-center text-lg">
                          {getEventIcon(event.event_type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm capitalize">
                            {event.event_type.replace('_', ' ')}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {event.player?.full_name || isHomeEvent ? match.home_team?.name : match.away_team?.name}
                          </p>
                        </div>
                        <Badge variant="outline" className="flex-shrink-0">
                          {event.minute}'
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No events recorded yet</p>
                </div>
              )}
            </TabsContent>

            {/* Info Tab */}
            <TabsContent value="info" className="p-4 space-y-4 mt-0">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-1">Date & Time</p>
                  <p className="font-medium text-sm flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(match.match_date), 'MMMM d, yyyy')}
                  </p>
                  <p className="text-sm text-muted-foreground ml-6">
                    {format(new Date(match.match_date), 'HH:mm')}
                  </p>
                </div>
                
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-1">Venue</p>
                  <p className="font-medium text-sm flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {match.venue || 'TBD'}
                  </p>
                  <p className="text-sm text-muted-foreground ml-6">
                    {match.city && `${match.city}, `}{match.region || match.country}
                  </p>
                </div>
              </div>

              {match.competition && (
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-1">Competition</p>
                  <p className="font-medium text-sm flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    {match.competition}
                  </p>
                </div>
              )}

              {/* Team Info Cards */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-2">Home Team</p>
                  <p className="font-bold">{match.home_team?.name}</p>
                  {match.home_team?.city && (
                    <p className="text-xs text-muted-foreground">
                      {match.home_team.city}, {match.home_team.region}
                    </p>
                  )}
                </div>
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-2">Away Team</p>
                  <p className="font-bold">{match.away_team?.name}</p>
                  {match.away_team?.city && (
                    <p className="text-xs text-muted-foreground">
                      {match.away_team.city}, {match.away_team.region}
                    </p>
                  )}
                </div>
              </div>
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default MatchDetailModal;
