import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  Play, Pause, Square, Plus, Minus, Timer, Target, 
  AlertTriangle, Users, Trophy, ChevronDown, RefreshCw
} from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useCoachTeams } from '@/hooks/useTeams';
import { useTeamPlayers } from '@/hooks/usePlayers';
import { useMatches, useMatch, useMatchEvents, useUpdateMatch, useCreateMatchEvent, useRealtimeMatches } from '@/hooks/useMatches';
import { cn } from '@/lib/utils';
import type { Match, EventType, Player } from '@/types';

const EVENT_TYPES: { type: EventType; label: string; icon: any; color: string }[] = [
  { type: 'goal', label: 'Goal', icon: Target, color: 'bg-green-500' },
  { type: 'own_goal', label: 'Own Goal', icon: Target, color: 'bg-red-500' },
  { type: 'assist', label: 'Assist', icon: Trophy, color: 'bg-blue-500' },
  { type: 'yellow_card', label: 'Yellow Card', icon: AlertTriangle, color: 'bg-yellow-500' },
  { type: 'red_card', label: 'Red Card', icon: AlertTriangle, color: 'bg-red-600' },
  { type: 'substitution', label: 'Substitution', icon: RefreshCw, color: 'bg-purple-500' },
  { type: 'shot_on_target', label: 'Shot on Target', icon: Target, color: 'bg-emerald-500' },
  { type: 'shot_off_target', label: 'Shot off Target', icon: Target, color: 'bg-gray-500' },
  { type: 'corner', label: 'Corner', icon: Target, color: 'bg-orange-500' },
  { type: 'foul', label: 'Foul', icon: AlertTriangle, color: 'bg-amber-500' },
  { type: 'save', label: 'Save', icon: Target, color: 'bg-cyan-500' },
];

const LiveMatchControl = () => {
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [currentMinute, setCurrentMinute] = useState(0);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<'home' | 'away' | null>(null);
  const [selectedEventType, setSelectedEventType] = useState<EventType | null>(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);

  const { coach, user } = useAuth();
  const { toast } = useToast();

  useRealtimeMatches();

  const { data: myTeams } = useCoachTeams(coach?.id || '');
  const { data: liveMatches, isLoading: loadingLive } = useMatches('live');
  const { data: upcomingMatches, isLoading: loadingUpcoming } = useMatches('scheduled');
  
  const updateMatch = useUpdateMatch();
  const createEvent = useCreateMatchEvent();

  const teamIds = myTeams?.map(t => t.id) || [];
  const myLiveMatches = liveMatches?.filter(m => teamIds.includes(m.home_team_id) || teamIds.includes(m.away_team_id)) || [];
  const myUpcomingMatches = upcomingMatches?.filter(m => teamIds.includes(m.home_team_id) || teamIds.includes(m.away_team_id)) || [];

  const { data: selectedMatch, refetch: refetchMatch } = useMatch(selectedMatchId || '');
  const { data: matchEvents } = useMatchEvents(selectedMatchId || '');
  const { data: homePlayers } = useTeamPlayers(selectedMatch?.home_team_id || '');
  const { data: awayPlayers } = useTeamPlayers(selectedMatch?.away_team_id || '');

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isRunning && selectedMatch?.status === 'live') {
      interval = setInterval(() => {
        setCurrentMinute(prev => {
          const newMinute = prev + 1;
          // Update match every minute
          if (newMinute % 1 === 0) {
            updateMatch.mutate({ id: selectedMatchId!, current_minute: newMinute });
          }
          return newMinute;
        });
      }, 60000); // 1 minute interval
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, selectedMatch?.status, selectedMatchId]);

  // Sync current minute from match data
  useEffect(() => {
    if (selectedMatch) {
      setCurrentMinute(selectedMatch.current_minute || 0);
      setIsRunning(selectedMatch.status === 'live');
    }
  }, [selectedMatch]);

  const handleStartMatch = async (matchId: string) => {
    try {
      await updateMatch.mutateAsync({ id: matchId, status: 'live', current_minute: 1 });
      setSelectedMatchId(matchId);
      setIsRunning(true);
      setCurrentMinute(1);
      toast({ title: 'Match started!' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handlePauseResume = () => {
    setIsRunning(!isRunning);
    toast({ title: isRunning ? 'Timer paused' : 'Timer resumed' });
  };

  const handleEndMatch = async () => {
    if (!selectedMatchId) return;
    try {
      await updateMatch.mutateAsync({ id: selectedMatchId, status: 'finished' });
      setIsRunning(false);
      setSelectedMatchId(null);
      toast({ title: 'Match ended!' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleAddEvent = async () => {
    if (!selectedMatchId || !selectedTeam || !selectedEventType) return;

    const teamId = selectedTeam === 'home' ? selectedMatch!.home_team_id : selectedMatch!.away_team_id;

    try {
      await createEvent.mutateAsync({
        match_id: selectedMatchId,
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
      refetchMatch();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleScoreChange = async (team: 'home' | 'away', change: number) => {
    if (!selectedMatch) return;
    
    const currentScore = team === 'home' ? (selectedMatch.home_score || 0) : (selectedMatch.away_score || 0);
    const newScore = Math.max(0, currentScore + change);
    
    try {
      await updateMatch.mutateAsync({
        id: selectedMatch.id,
        [team === 'home' ? 'home_score' : 'away_score']: newScore
      });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const openEventDialog = (team: 'home' | 'away') => {
    setSelectedTeam(team);
    setEventDialogOpen(true);
  };

  if (loadingLive || loadingUpcoming) {
    return (
      <DashboardLayout>
        <LoadingSpinner size="lg" className="py-12" />
      </DashboardLayout>
    );
  }

  // If a match is selected, show the control panel
  if (selectedMatchId && selectedMatch) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header with Timer */}
          <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl p-6 border">
            <div className="flex items-center justify-between mb-4">
              <Button variant="ghost" onClick={() => setSelectedMatchId(null)}>
                ← Back to matches
              </Button>
              <Badge variant={isRunning ? 'destructive' : 'secondary'} className="animate-pulse">
                {isRunning ? 'LIVE' : 'PAUSED'}
              </Badge>
            </div>

            {/* Timer Display */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-3 bg-background rounded-full px-8 py-4 shadow-lg border">
                <Timer className="h-6 w-6 text-primary" />
                <span className="font-mono text-4xl font-bold">{currentMinute}'</span>
              </div>
            </div>

            {/* Match Score */}
            <div className="grid grid-cols-3 gap-4 items-center">
              {/* Home Team */}
              <div className="text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-primary/20 flex items-center justify-center mb-2">
                  <span className="font-display text-xl">
                    {selectedMatch.home_team?.name?.slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <h3 className="font-bold text-lg truncate">{selectedMatch.home_team?.name}</h3>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <Button 
                    size="icon" 
                    variant="outline" 
                    className="h-8 w-8"
                    onClick={() => handleScoreChange('home', -1)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-4xl font-bold w-12 text-center">{selectedMatch.home_score || 0}</span>
                  <Button 
                    size="icon" 
                    variant="outline" 
                    className="h-8 w-8"
                    onClick={() => handleScoreChange('home', 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button 
                  className="mt-3" 
                  size="sm"
                  onClick={() => openEventDialog('home')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Event
                </Button>
              </div>

              {/* VS / Controls */}
              <div className="flex flex-col items-center gap-4">
                <span className="text-2xl font-bold text-muted-foreground">VS</span>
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
                    variant="destructive"
                    onClick={handleEndMatch}
                  >
                    <Square className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              {/* Away Team */}
              <div className="text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-secondary/20 flex items-center justify-center mb-2">
                  <span className="font-display text-xl">
                    {selectedMatch.away_team?.name?.slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <h3 className="font-bold text-lg truncate">{selectedMatch.away_team?.name}</h3>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <Button 
                    size="icon" 
                    variant="outline" 
                    className="h-8 w-8"
                    onClick={() => handleScoreChange('away', -1)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-4xl font-bold w-12 text-center">{selectedMatch.away_score || 0}</span>
                  <Button 
                    size="icon" 
                    variant="outline" 
                    className="h-8 w-8"
                    onClick={() => handleScoreChange('away', 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Button 
                  className="mt-3" 
                  size="sm"
                  onClick={() => openEventDialog('away')}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Event
                </Button>
              </div>
            </div>
          </div>

          {/* Match Events Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Match Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!matchEvents || matchEvents.length === 0 ? (
                <p className="text-center text-muted-foreground py-6">No events recorded yet</p>
              ) : (
                <div className="space-y-3">
                  {matchEvents.map(event => {
                    const eventConfig = EVENT_TYPES.find(e => e.type === event.event_type);
                    const isHomeTeam = event.team_id === selectedMatch.home_team_id;
                    
                    return (
                      <div 
                        key={event.id} 
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-lg border",
                          isHomeTeam ? "bg-primary/5" : "bg-secondary/5"
                        )}
                      >
                        <Badge className={cn("text-white", eventConfig?.color)}>
                          {event.minute}'
                        </Badge>
                        <div className="flex-1">
                          <span className="font-medium">
                            {event.event_type.replace('_', ' ').toUpperCase()}
                          </span>
                          {event.player && (
                            <span className="text-muted-foreground ml-2">
                              - {event.player.full_name}
                            </span>
                          )}
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {isHomeTeam ? selectedMatch.home_team?.name : selectedMatch.away_team?.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Event Dialog */}
          <Dialog open={eventDialogOpen} onOpenChange={setEventDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  Add Event - {selectedTeam === 'home' ? selectedMatch.home_team?.name : selectedMatch.away_team?.name}
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Event Type *</label>
                  <div className="grid grid-cols-3 gap-2">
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
                    disabled={!selectedEventType || createEvent.isPending}
                  >
                    Add Event
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </DashboardLayout>
    );
  }

  // Match Selection View
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Live Match Control</h1>
          <p className="text-muted-foreground">Manage live match statistics and events in real-time</p>
        </div>

        <Tabs defaultValue="live" className="space-y-6">
          <TabsList>
            <TabsTrigger value="live" className="relative">
              Live Matches
              {myLiveMatches.length > 0 && (
                <span className="ml-2 w-2 h-2 bg-destructive rounded-full animate-pulse" />
              )}
            </TabsTrigger>
            <TabsTrigger value="upcoming">Start a Match</TabsTrigger>
          </TabsList>

          <TabsContent value="live" className="space-y-4">
            {myLiveMatches.length === 0 ? (
              <EmptyState
                icon={<Trophy className="h-8 w-8 text-muted-foreground" />}
                title="No Live Matches"
                description="Start a scheduled match to begin tracking."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myLiveMatches.map(match => (
                  <Card 
                    key={match.id} 
                    className="cursor-pointer hover:shadow-lg transition-shadow border-destructive/30"
                    onClick={() => setSelectedMatchId(match.id)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <Badge variant="destructive" className="animate-pulse">LIVE</Badge>
                        <span className="text-sm text-muted-foreground">{match.current_minute}'</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="text-center flex-1">
                          <p className="font-bold">{match.home_team?.name}</p>
                          <p className="text-3xl font-bold mt-2">{match.home_score || 0}</p>
                        </div>
                        <span className="text-xl text-muted-foreground">-</span>
                        <div className="text-center flex-1">
                          <p className="font-bold">{match.away_team?.name}</p>
                          <p className="text-3xl font-bold mt-2">{match.away_score || 0}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="upcoming" className="space-y-4">
            {myUpcomingMatches.length === 0 ? (
              <EmptyState
                icon={<Trophy className="h-8 w-8 text-muted-foreground" />}
                title="No Scheduled Matches"
                description="Request a match with another team first."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myUpcomingMatches.map(match => (
                  <Card key={match.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <Badge variant="secondary">Scheduled</Badge>
                        <span className="text-sm text-muted-foreground">
                          {new Date(match.match_date).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-center flex-1">
                          <p className="font-bold">{match.home_team?.name}</p>
                        </div>
                        <span className="text-muted-foreground">vs</span>
                        <div className="text-center flex-1">
                          <p className="font-bold">{match.away_team?.name}</p>
                        </div>
                      </div>
                      <Button 
                        className="w-full"
                        onClick={() => handleStartMatch(match.id)}
                        disabled={updateMatch.isPending}
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Start Match
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default LiveMatchControl;
