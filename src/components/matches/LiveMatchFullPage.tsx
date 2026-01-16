import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Play, Pause, Square, Plus, Minus, Timer, Target, 
  AlertTriangle, Trophy, RefreshCw, ArrowLeft, Cloud, Thermometer,
  Activity, Flag, Users, Clock, Trash2, Send
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { useTeamPlayers } from '@/hooks/usePlayers';
import { useMatchEvents, useUpdateMatch, useCreateMatchEvent, useDeleteMatchEvent } from '@/hooks/useMatches';
import { cn } from '@/lib/utils';
import type { Match, EventType, MatchEvent } from '@/types';

const EVENT_TYPES: { type: EventType; label: string; icon: any; color: string }[] = [
  { type: 'goal', label: 'Goal', icon: Target, color: 'bg-green-500' },
  { type: 'own_goal', label: 'Own Goal', icon: Target, color: 'bg-red-500' },
  { type: 'assist', label: 'Assist', icon: Trophy, color: 'bg-blue-500' },
  { type: 'yellow_card', label: 'Yellow Card', icon: AlertTriangle, color: 'bg-yellow-500' },
  { type: 'red_card', label: 'Red Card', icon: AlertTriangle, color: 'bg-red-600' },
  { type: 'substitution', label: 'Substitution', icon: RefreshCw, color: 'bg-purple-500' },
  { type: 'shot_on_target', label: 'Shot on Target', icon: Target, color: 'bg-emerald-500' },
  { type: 'shot_off_target', label: 'Shot off Target', icon: Target, color: 'bg-gray-500' },
  { type: 'corner', label: 'Corner', icon: Flag, color: 'bg-orange-500' },
  { type: 'foul', label: 'Foul', icon: AlertTriangle, color: 'bg-amber-500' },
  { type: 'save', label: 'Save', icon: Target, color: 'bg-cyan-500' },
];

const WEATHER_OPTIONS = ['Clear', 'Cloudy', 'Rainy', 'Windy', 'Hot', 'Cold'];

interface LiveMatchFullPageProps {
  match: Match;
  onBack: () => void;
  onMatchUpdate: () => void;
}

export const LiveMatchFullPage = ({ match, onBack, onMatchUpdate }: LiveMatchFullPageProps) => {
  const [isRunning, setIsRunning] = useState(false);
  const [currentMinute, setCurrentMinute] = useState(0);
  const [currentSecond, setCurrentSecond] = useState(0);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<'home' | 'away' | null>(null);
  const [selectedEventType, setSelectedEventType] = useState<EventType | null>(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [injuryStoppages, setInjuryStoppages] = useState<number[]>([]);
  const [weatherCondition, setWeatherCondition] = useState<string>('Clear');
  const [isAutoTimer, setIsAutoTimer] = useState(false);
  const [activeTab, setActiveTab] = useState('stats');
  
  const { toast } = useToast();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const updateMatch = useUpdateMatch();
  const createEvent = useCreateMatchEvent();
  const deleteEvent = useDeleteMatchEvent();
  const { data: matchEvents, refetch: refetchEvents } = useMatchEvents(match.id);
  const { data: homePlayers } = useTeamPlayers(match.home_team_id);
  const { data: awayPlayers } = useTeamPlayers(match.away_team_id);

  // Calculate stats from events
  const calculateStats = useCallback(() => {
    const homeEvents = matchEvents?.filter(e => e.team_id === match.home_team_id) || [];
    const awayEvents = matchEvents?.filter(e => e.team_id === match.away_team_id) || [];
    
    const countByType = (events: MatchEvent[], type: EventType) => 
      events.filter(e => e.event_type === type).length;

    const homeShotsOn = countByType(homeEvents, 'shot_on_target');
    const homeShotsOff = countByType(homeEvents, 'shot_off_target');
    const awayShotsOn = countByType(awayEvents, 'shot_on_target');
    const awayShotsOff = countByType(awayEvents, 'shot_off_target');

    return {
      homeTotalShots: homeShotsOn + homeShotsOff + (match.home_score || 0),
      awayTotalShots: awayShotsOn + awayShotsOff + (match.away_score || 0),
      homeShotsOnTarget: homeShotsOn + (match.home_score || 0),
      awayShotsOnTarget: awayShotsOn + (match.away_score || 0),
      homeCorners: countByType(homeEvents, 'corner'),
      awayCorners: countByType(awayEvents, 'corner'),
      homeFouls: countByType(homeEvents, 'foul'),
      awayFouls: countByType(awayEvents, 'foul'),
      homeYellowCards: countByType(homeEvents, 'yellow_card'),
      awayYellowCards: countByType(awayEvents, 'yellow_card'),
      homeRedCards: countByType(homeEvents, 'red_card'),
      awayRedCards: countByType(awayEvents, 'red_card'),
      homeSaves: countByType(awayEvents, 'save'),
      awaySaves: countByType(homeEvents, 'save'),
    };
  }, [matchEvents, match]);

  const stats = calculateStats();

  // Calculate possession (based on total events or simple 50/50 if no events)
  const totalEvents = (matchEvents?.length || 0);
  const homeEventCount = matchEvents?.filter(e => e.team_id === match.home_team_id).length || 0;
  const homePossession = totalEvents > 0 ? Math.round((homeEventCount / totalEvents) * 100) : 50;
  const awayPossession = 100 - homePossession;

  // Calculate suggested extra time based on injury stoppages
  const suggestedExtraTime = Math.ceil(injuryStoppages.reduce((a, b) => a + b, 0) / 60);

  // Timer effect with second precision
  useEffect(() => {
    if (isRunning && isAutoTimer) {
      timerRef.current = setInterval(() => {
        setCurrentSecond(prev => {
          if (prev >= 59) {
            setCurrentMinute(m => m + 1);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, isAutoTimer]);

  // Half-time and full-time notifications
  useEffect(() => {
    const checkTimeNotifications = () => {
      if (currentMinute === 45 && !match.half_time_notified) {
        // Vibrate and notify for half-time
        if ('vibrate' in navigator) {
          navigator.vibrate([200, 100, 200, 100, 200]);
        }
        toast({ 
          title: '⏰ HALF-TIME!', 
          description: `Suggested extra time: ${suggestedExtraTime} min`,
        });
        updateMatch.mutate({ id: match.id, half_time_notified: true });
      }
      
      if (currentMinute === 90 && !match.full_time_notified) {
        if ('vibrate' in navigator) {
          navigator.vibrate([500, 200, 500, 200, 500]);
        }
        toast({ 
          title: '⏰ FULL-TIME!', 
          description: `Suggested extra time: ${suggestedExtraTime} min`,
        });
        updateMatch.mutate({ id: match.id, full_time_notified: true });
      }
    };
    
    checkTimeNotifications();
  }, [currentMinute]);

  // Sync from match data
  useEffect(() => {
    if (match) {
      setCurrentMinute(match.current_minute || 0);
      setIsRunning(match.status === 'live');
      setWeatherCondition(match.weather_conditions || 'Clear');
      setIsAutoTimer(match.is_auto_timer || false);
    }
  }, [match]);

  const handlePauseResume = () => {
    const newState = !isRunning;
    setIsRunning(newState);
    
    if (!newState) {
      // Record stoppage time when pausing
      setInjuryStoppages(prev => [...prev, currentSecond]);
    }
    
    toast({ title: newState ? 'Timer resumed' : 'Timer paused (Stoppage recorded)' });
  };

  const handleEndMatch = async () => {
    try {
      await updateMatch.mutateAsync({ 
        id: match.id, 
        status: 'finished',
        current_minute: currentMinute 
      });
      setIsRunning(false);
      toast({ title: 'Match ended!' });
      onBack();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleAddEvent = async () => {
    if (!selectedTeam || !selectedEventType) return;

    const teamId = selectedTeam === 'home' ? match.home_team_id : match.away_team_id;

    try {
      await createEvent.mutateAsync({
        match_id: match.id,
        team_id: teamId,
        player_id: selectedPlayerId || undefined,
        event_type: selectedEventType,
        minute: currentMinute,
      });
      
      toast({ 
        title: 'Event recorded!',
        description: `${selectedEventType.replace('_', ' ')} at ${currentMinute}'`
      });
      
      setEventDialogOpen(false);
      setSelectedTeam(null);
      setSelectedEventType(null);
      setSelectedPlayerId(null);
      refetchEvents();
      onMatchUpdate();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleScoreChange = async (team: 'home' | 'away', change: number) => {
    const currentScore = team === 'home' ? (match.home_score || 0) : (match.away_score || 0);
    const newScore = Math.max(0, currentScore + change);
    
    try {
      await updateMatch.mutateAsync({
        id: match.id,
        [team === 'home' ? 'home_score' : 'away_score']: newScore
      });
      onMatchUpdate();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleMinuteChange = (change: number) => {
    const newMinute = Math.max(0, currentMinute + change);
    setCurrentMinute(newMinute);
    updateMatch.mutate({ id: match.id, current_minute: newMinute });
  };

  const handleWeatherChange = (weather: string) => {
    setWeatherCondition(weather);
    updateMatch.mutate({ id: match.id, weather_conditions: weather });
  };

  const toggleAutoTimer = () => {
    const newState = !isAutoTimer;
    setIsAutoTimer(newState);
    updateMatch.mutate({ id: match.id, is_auto_timer: newState });
    toast({ title: newState ? 'Auto timer enabled' : 'Auto timer disabled' });
  };

  const addInjuryStoppage = (seconds: number) => {
    setInjuryStoppages(prev => [...prev, seconds]);
    toast({ title: `Added ${seconds}s injury stoppage`, description: `Suggested extra time: ${suggestedExtraTime + Math.ceil(seconds/60)} min` });
  };

  const openEventDialog = (team: 'home' | 'away') => {
    setSelectedTeam(team);
    setEventDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-gradient-to-r from-destructive/20 to-destructive/10 backdrop-blur-lg border-b">
        <div className="container max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Badge variant="destructive" className="animate-pulse flex items-center gap-2">
              <span className="w-2 h-2 bg-white rounded-full animate-ping" />
              LIVE - {currentMinute}'
              {isAutoTimer && <span className="text-xs">:{currentSecond.toString().padStart(2, '0')}</span>}
            </Badge>
          </div>
        </div>
      </div>

      <div className="container max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Score Section */}
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-primary/10 via-background to-secondary/10 p-6">
            <div className="grid grid-cols-3 gap-4 items-center">
              {/* Home Team */}
              <div className="text-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full bg-primary/20 flex items-center justify-center mb-2 border-2 border-primary/30">
                  <span className="font-display text-xl sm:text-2xl">
                    {match.home_team?.name?.slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <h3 className="font-bold text-sm sm:text-lg truncate">{match.home_team?.name}</h3>
                <p className="text-xs text-muted-foreground">Home</p>
                
                <div className="flex items-center justify-center gap-2 mt-3">
                  <Button 
                    size="icon" 
                    variant="outline" 
                    className="h-8 w-8"
                    onClick={() => handleScoreChange('home', -1)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-4xl sm:text-5xl font-bold w-14 text-center">{match.home_score || 0}</span>
                  <Button 
                    size="icon" 
                    variant="outline" 
                    className="h-8 w-8"
                    onClick={() => handleScoreChange('home', 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Timer & Controls */}
              <div className="flex flex-col items-center gap-3">
                <div className="bg-background rounded-xl px-4 py-3 shadow-lg border text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => handleMinuteChange(-1)}>
                      <Minus className="h-3 w-3" />
                    </Button>
                    <Timer className="h-5 w-5 text-primary" />
                    <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => handleMinuteChange(1)}>
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  <span className="font-mono text-3xl sm:text-4xl font-bold">
                    {currentMinute}'
                    {isAutoTimer && <span className="text-lg">:{currentSecond.toString().padStart(2, '0')}</span>}
                  </span>
                </div>
                
                <div className="flex gap-2">
                  <Button 
                    size="icon" 
                    variant={isRunning ? 'secondary' : 'default'}
                    onClick={handlePauseResume}
                  >
                    {isRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                  </Button>
                  <Button 
                    size="icon" 
                    variant={isAutoTimer ? 'default' : 'outline'}
                    onClick={toggleAutoTimer}
                    title="Toggle auto-timer"
                  >
                    <Clock className="h-5 w-5" />
                  </Button>
                  <Button 
                    size="icon" 
                    variant="destructive"
                    onClick={handleEndMatch}
                  >
                    <Square className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              {/* Away Team */}
              <div className="text-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full bg-secondary/20 flex items-center justify-center mb-2 border-2 border-secondary/30">
                  <span className="font-display text-xl sm:text-2xl">
                    {match.away_team?.name?.slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <h3 className="font-bold text-sm sm:text-lg truncate">{match.away_team?.name}</h3>
                <p className="text-xs text-muted-foreground">Away</p>
                
                <div className="flex items-center justify-center gap-2 mt-3">
                  <Button 
                    size="icon" 
                    variant="outline" 
                    className="h-8 w-8"
                    onClick={() => handleScoreChange('away', -1)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-4xl sm:text-5xl font-bold w-14 text-center">{match.away_score || 0}</span>
                  <Button 
                    size="icon" 
                    variant="outline" 
                    className="h-8 w-8"
                    onClick={() => handleScoreChange('away', 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Weather & Match Info */}
            <div className="flex flex-wrap items-center justify-center gap-4 mt-6 pt-4 border-t">
              <Select value={weatherCondition} onValueChange={handleWeatherChange}>
                <SelectTrigger className="w-32">
                  <Cloud className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WEATHER_OPTIONS.map(w => (
                    <SelectItem key={w} value={w}>{w}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Badge variant="outline" className="gap-2">
                <Activity className="h-3 w-3" />
                Extra time: +{suggestedExtraTime} min
              </Badge>
              
              <div className="flex gap-2">
                {[30, 60, 120].map(sec => (
                  <Button key={sec} size="sm" variant="outline" onClick={() => addInjuryStoppage(sec)}>
                    +{sec}s injury
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Tabs for Stats, Events, Info */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="stats">Stats</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
            <TabsTrigger value="info">Info</TabsTrigger>
          </TabsList>

          <TabsContent value="stats" className="space-y-4 mt-4">
            {/* Stats Display */}
            <Card>
              <CardContent className="p-6 space-y-6">
                {/* Possession */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-medium">
                    <span>{homePossession}%</span>
                    <span className="text-muted-foreground">Possession</span>
                    <span>{awayPossession}%</span>
                  </div>
                  <div className="flex h-3 rounded-full overflow-hidden">
                    <div className="bg-primary transition-all" style={{ width: `${homePossession}%` }} />
                    <div className="bg-secondary transition-all" style={{ width: `${awayPossession}%` }} />
                  </div>
                </div>

                {/* Stats Grid */}
                {[
                  { label: 'Total Shots', home: stats.homeTotalShots, away: stats.awayTotalShots },
                  { label: 'Shots on Target', home: stats.homeShotsOnTarget, away: stats.awayShotsOnTarget },
                  { label: 'Corners', home: stats.homeCorners, away: stats.awayCorners },
                  { label: 'Fouls', home: stats.homeFouls, away: stats.awayFouls },
                  { label: 'Saves', home: stats.homeSaves, away: stats.awaySaves },
                ].map(stat => (
                  <div key={stat.label} className="flex items-center justify-between py-2 border-b last:border-0">
                    <span className="font-bold text-lg w-12 text-center">{stat.home}</span>
                    <span className="text-muted-foreground text-sm">{stat.label}</span>
                    <span className="font-bold text-lg w-12 text-center">{stat.away}</span>
                  </div>
                ))}

                {/* Cards Section */}
                <div className="pt-4 border-t">
                  <p className="text-center text-sm text-muted-foreground mb-4">Cards</p>
                  <div className="flex justify-around">
                    <div className="text-center">
                      <div className="flex gap-2 justify-center">
                        <Badge className="bg-yellow-500">{stats.homeYellowCards}</Badge>
                        <Badge className="bg-red-500">{stats.homeRedCards}</Badge>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="flex gap-2 justify-center">
                        <Badge className="bg-yellow-500">{stats.awayYellowCards}</Badge>
                        <Badge className="bg-red-500">{stats.awayRedCards}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground font-medium">{match.home_team?.name}</p>
                    <div className="flex flex-wrap gap-2">
                      {EVENT_TYPES.map(eventType => (
                        <Button
                          key={`home-${eventType.type}`}
                          size="sm"
                          variant="outline"
                          className="text-xs"
                          onClick={() => {
                            setSelectedTeam('home');
                            setSelectedEventType(eventType.type);
                            setEventDialogOpen(true);
                          }}
                        >
                          <div className={cn("w-2 h-2 rounded-full mr-1", eventType.color)} />
                          {eventType.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground font-medium">{match.away_team?.name}</p>
                    <div className="flex flex-wrap gap-2">
                      {EVENT_TYPES.map(eventType => (
                        <Button
                          key={`away-${eventType.type}`}
                          size="sm"
                          variant="outline"
                          className="text-xs"
                          onClick={() => {
                            setSelectedTeam('away');
                            setSelectedEventType(eventType.type);
                            setEventDialogOpen(true);
                          }}
                        >
                          <div className={cn("w-2 h-2 rounded-full mr-1", eventType.color)} />
                          {eventType.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="events" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Trophy className="h-5 w-5" />
                    Match Events
                  </span>
                  <Button 
                    size="sm" 
                    onClick={() => {
                      refetchEvents();
                      onMatchUpdate();
                      toast({ title: 'Updates synced!', description: 'Match data synced to all viewers' });
                    }}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Sync Updates
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!matchEvents || matchEvents.length === 0 ? (
                  <p className="text-center text-muted-foreground py-6">No events recorded yet</p>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {matchEvents.map(event => {
                      const eventConfig = EVENT_TYPES.find(e => e.type === event.event_type);
                      const isHomeTeam = event.team_id === match.home_team_id;
                      
                      return (
                        <div 
                          key={event.id} 
                          className={cn(
                            "flex items-center gap-3 p-3 rounded-lg border",
                            isHomeTeam ? "bg-primary/5" : "bg-secondary/5"
                          )}
                        >
                          <Badge className={cn("text-white min-w-[40px] justify-center", eventConfig?.color)}>
                            {event.minute}'
                          </Badge>
                          <div className="flex-1 min-w-0">
                            <span className="font-medium text-sm">
                              {event.event_type.replace('_', ' ').toUpperCase()}
                            </span>
                            {event.player && (
                              <span className="text-muted-foreground text-sm ml-2 truncate">
                                - {event.player.full_name}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground hidden sm:block">
                            {isHomeTeam ? match.home_team?.name : match.away_team?.name}
                          </span>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={async () => {
                              try {
                                await deleteEvent.mutateAsync({
                                  eventId: event.id,
                                  matchId: event.match_id,
                                  eventType: event.event_type,
                                  teamId: event.team_id
                                });
                                toast({ title: 'Event deleted', description: 'The event has been removed and score adjusted' });
                                refetchEvents();
                                onMatchUpdate();
                              } catch (error: any) {
                                toast({ title: 'Error', description: error.message, variant: 'destructive' });
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="info" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Match Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Venue</p>
                    <p className="font-medium">{match.venue || 'Not specified'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Competition</p>
                    <p className="font-medium">{match.competition || 'Friendly'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Date</p>
                    <p className="font-medium">{new Date(match.match_date).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Weather</p>
                    <p className="font-medium">{weatherCondition}</p>
                  </div>
                </div>

                {/* Injury Stoppages */}
                <div className="pt-4 border-t">
                  <p className="text-muted-foreground text-sm mb-2">Recorded Stoppages ({injuryStoppages.length})</p>
                  <div className="flex flex-wrap gap-2">
                    {injuryStoppages.length === 0 ? (
                      <p className="text-xs text-muted-foreground">No stoppages recorded</p>
                    ) : (
                      injuryStoppages.map((sec, i) => (
                        <Badge key={i} variant="outline">{sec}s</Badge>
                      ))
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Event Dialog */}
      <Dialog open={eventDialogOpen} onOpenChange={setEventDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              Add Event - {selectedTeam === 'home' ? match.home_team?.name : match.away_team?.name}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Event Type *</label>
              <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                {EVENT_TYPES.map(eventType => (
                  <button
                    key={eventType.type}
                    type="button"
                    onClick={() => setSelectedEventType(eventType.type)}
                    className={cn(
                      "p-3 rounded-lg border text-center transition-all",
                      selectedEventType === eventType.type
                        ? "border-primary bg-primary/10 ring-2 ring-primary/20"
                        : "hover:border-primary/50"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-full mx-auto mb-1 flex items-center justify-center",
                      eventType.color
                    )}>
                      <eventType.icon className="h-4 w-4 text-white" />
                    </div>
                    <span className="text-xs">{eventType.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Player (Optional)</label>
              <Select value={selectedPlayerId || ''} onValueChange={setSelectedPlayerId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select player" />
                </SelectTrigger>
                <SelectContent>
                  {(selectedTeam === 'home' ? homePlayers : awayPlayers)?.map(player => (
                    <SelectItem key={player.id} value={player.id}>
                      {player.jersey_number ? `#${player.jersey_number} ` : ''}{player.full_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="text-center p-3 bg-muted rounded-lg">
              <span className="text-sm text-muted-foreground">Minute: </span>
              <span className="font-mono text-lg font-bold">{currentMinute}'</span>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setEventDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                className="flex-1" 
                onClick={handleAddEvent}
                disabled={!selectedEventType}
              >
                Add Event
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LiveMatchFullPage;
