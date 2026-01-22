import { useState, useEffect } from 'react';
import LiveMatchControl from './dashboard/LiveMatchControl';
import { Play, Calendar, Plus, Minus, Pause, Square, Trophy, Timer, Target, AlertTriangle, ArrowRightLeft, Flag, Hand, Shield, Trash2, Send } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useCoachTeams } from '@/hooks/useTeams';
import { useMatches, useMatch, useUpdateMatch, useStartMatch, useMatchEvents, useCreateMatchEvent, useDeleteMatchEvent, useFinishMatch } from '@/hooks/useMatches';
import { useTeamPlayers } from '@/hooks/usePlayers';
import { cn } from '@/lib/utils';
import type { EventType } from '@/types';

const EVENT_TYPES: { type: EventType; label: string; icon: any; color: string }[] = [
  { type: 'goal', label: 'Goal', icon: Target, color: 'bg-green-500' },
  { type: 'penalty_goal', label: 'Penalty Goal', icon: Target, color: 'bg-blue-500' },
  { type: 'own_goal', label: 'Own Goal', icon: Target, color: 'bg-red-500' },
  { type: 'yellow_card', label: 'Yellow', icon: AlertTriangle, color: 'bg-yellow-500' },
  { type: 'red_card', label: 'Red', icon: AlertTriangle, color: 'bg-red-600' },
  { type: 'substitution', label: 'Sub', icon: ArrowRightLeft, color: 'bg-blue-500' },
];

const Dashboard = () => {
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [currentMinute, setCurrentMinute] = useState(0);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState<'home' | 'away' | null>(null);
  const [selectedEventType, setSelectedEventType] = useState<EventType | null>(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);

  const { user } = useAuth();
  const { toast } = useToast();

  const { data: myTeams, isLoading: loadingTeams } = useCoachTeams(user?.id || '');
  const { data: liveMatches, isLoading: loadingLive } = useMatches({ status: 'live' });
  const { data: upcomingMatches, isLoading: loadingUpcoming } = useMatches({ status: 'scheduled' });
  
  const startMatch = useStartMatch();
  const updateMatch = useUpdateMatch();
  const createEvent = useCreateMatchEvent();
  const deleteEvent = useDeleteMatchEvent();
  const teamIds = myTeams?.map(t => t.id) || [];
  const myLiveMatches = liveMatches?.filter(m => teamIds.includes(m.home_team_id) || teamIds.includes(m.away_team_id)) || [];
  const myUpcomingMatches = upcomingMatches?.filter(m => teamIds.includes(m.home_team_id) || teamIds.includes(m.away_team_id)) || [];

  const { data: selectedMatch, refetch: refetchMatch } = useMatch(selectedMatchId || '');
  const { data: matchEventsData } = useMatchEvents(selectedMatchId || '');
  const events = matchEventsData?.events || [];
  const { data: homePlayers } = useTeamPlayers(selectedMatch?.home_team_id || '');
  const { data: awayPlayers } = useTeamPlayers(selectedMatch?.away_team_id || '');

  // Timer effect - calculate current minute based on started_at
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (selectedMatch?.status === 'live' && selectedMatch.started_at) {
      const updateTimer = () => {
        const startedAt = new Date(selectedMatch.started_at!);
        const now = new Date();
        const elapsedMinutes = Math.floor((now.getTime() - startedAt.getTime()) / 60000) + 1; // +1 because we start at minute 1
        setCurrentMinute(elapsedMinutes);
      };
      
      // Update immediately
      updateTimer();
      
      // Update every minute
      interval = setInterval(updateTimer, 60000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [selectedMatch?.status, selectedMatch?.started_at]);

  // Sync current minute from match data
  useEffect(() => {
    if (selectedMatch) {
      if (selectedMatch.status === 'live' && selectedMatch.started_at) {
        // For live matches, calculate current minute from started_at
        const startedAt = new Date(selectedMatch.started_at);
        const now = new Date();
        const elapsedMinutes = Math.floor((now.getTime() - startedAt.getTime()) / 60000) + 1;
        setCurrentMinute(elapsedMinutes);
      } else {
        // For non-live matches, use stored value
        setCurrentMinute(selectedMatch.current_minute || 0);
      }
      setIsRunning(selectedMatch.status === 'live');
    }
  }, [selectedMatch]);

  const handleStartMatch = async (matchId: string) => {
    try {
      await startMatch.mutateAsync(matchId);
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

  const finishMatch = useFinishMatch();

  const handleEndMatch = async () => {
    if (!selectedMatchId) return;
    try {
      await finishMatch.mutateAsync(selectedMatchId);
      // Let React Query invalidation and `useFinishMatch` handle refreshing state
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
        matchId: selectedMatch.id,
        data: { [team === 'home' ? 'home_score' : 'away_score']: newScore }
      });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const openEventDialog = (team: 'home' | 'away') => {
    setSelectedTeam(team);
    setEventDialogOpen(true);
  };

  const incrementMinute = () => {
    const newMinute = currentMinute + 1;
    setCurrentMinute(newMinute);
    if (selectedMatchId) {
      updateMatch.mutate({ matchId: selectedMatchId, data: { current_minute: newMinute } });
    }
  };

  const decrementMinute = () => {
    const newMinute = Math.max(0, currentMinute - 1);
    setCurrentMinute(newMinute);
    if (selectedMatchId) {
      updateMatch.mutate({ matchId: selectedMatchId, data: { current_minute: newMinute } });
    }
  };

  if (loadingLive || loadingUpcoming || loadingTeams) {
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
                <Button size="icon" variant="ghost" onClick={decrementMinute}>
                  <Minus className="h-4 w-4" />
                </Button>
                <Timer className="h-6 w-6 text-primary" />
                <span className="font-mono text-4xl font-bold">{currentMinute}'</span>
                <Button size="icon" variant="ghost" onClick={incrementMinute}>
                  <Plus className="h-4 w-4" />
                </Button>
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

          {/* Quick Event Buttons */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground font-medium">{selectedMatch.home_team?.name}</p>
                  <div className="flex flex-wrap gap-2">
                    {EVENT_TYPES.slice(0, 6).map(eventType => (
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
                  <p className="text-xs text-muted-foreground font-medium">{selectedMatch.away_team?.name}</p>
                  <div className="flex flex-wrap gap-2">
                    {EVENT_TYPES.slice(0, 6).map(eventType => (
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

          {/* Match Events Timeline */}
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
                    refetchMatch();
                    toast({ title: 'Updates synced!', description: 'Match data synced to all viewers' });
                  }}
                >
                  <Send className="h-4 w-4 mr-2" />
                  Sync Updates
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!events || events.length === 0 ? (
                <p className="text-center text-muted-foreground py-6">No events recorded yet</p>
              ) : (
                <div className="space-y-3">
                  {events.map(event => {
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
                        <span className="text-sm text-muted-foreground hidden sm:block">
                          {isHomeTeam ? selectedMatch.home_team?.name : selectedMatch.away_team?.name}
                        </span>
                        <Button 
                          size="icon" 
                          variant="ghost" 
                          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={async () => {
                            try {
                              await deleteEvent.mutateAsync(event.id);
                              toast({ title: 'Event deleted', description: 'The event has been removed' });
                              refetchMatch();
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
                    disabled={!selectedEventType}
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

  // Match selection view
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg border p-4 sm:p-6">
          <h1 className="text-xl sm:text-2xl font-bold">
            Welcome, {user?.full_name?.split(' ')[0] || 'Coach'}! 👋
          </h1>
          <p className="text-muted-foreground mt-1">Manage your live matches and update statistics in real-time.</p>
        </div>

        {/* Live Matches */}
        {myLiveMatches.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="w-3 h-3 bg-destructive rounded-full animate-pulse" />
                Live Matches
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {myLiveMatches.map(match => (
                <div 
                  key={match.id} 
                  className="flex items-center justify-between p-4 bg-destructive/5 rounded-lg border border-destructive/20 cursor-pointer hover:bg-destructive/10 transition-colors"
                  onClick={() => setSelectedMatchId(match.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <p className="font-bold">{match.home_team?.name}</p>
                      <p className="text-2xl font-bold">{match.home_score || 0}</p>
                    </div>
                    <span className="text-muted-foreground">vs</span>
                    <div className="text-center">
                      <p className="font-bold">{match.away_team?.name}</p>
                      <p className="text-2xl font-bold">{match.away_score || 0}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="destructive" className="animate-pulse">{match.current_minute || 0}'</Badge>
                    <p className="text-sm text-muted-foreground mt-1">Tap to control</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Upcoming Matches */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Scheduled Matches
            </CardTitle>
          </CardHeader>
          <CardContent>
            {myUpcomingMatches.length === 0 ? (
              <p className="text-center text-muted-foreground py-6">No scheduled matches. Create a match to get started!</p>
            ) : (
              <div className="space-y-3">
                {myUpcomingMatches.map(match => (
                  <div 
                    key={match.id} 
                    className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg border"
                  >
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="font-bold">{match.home_team?.name}</p>
                      </div>
                      <span className="text-muted-foreground">vs</span>
                      <div className="text-center">
                        <p className="font-bold">{match.away_team?.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right text-sm text-muted-foreground">
                        {new Date(match.match_date).toLocaleDateString()}
                      </div>
                      <Button size="sm" onClick={() => handleStartMatch(match.id)}>
                        <Play className="h-4 w-4 mr-1" />
                        Start
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default LiveMatchControl;
