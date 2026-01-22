import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { Plus, Calendar, Send, MapPin } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import MatchCard from '@/components/shared/MatchCard';
import EmptyState from '@/components/shared/EmptyState';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useCoachTeams, usePublicTeams } from '@/hooks/useTeams';
import { useMatches, useUpdateMatch, useStartMatch, useFinishMatch } from '@/hooks/useMatches';
import { useCreateMatchInterest } from '@/hooks/useMatchInterests';

const matchInterestSchema = z.object({
  requesting_team_id: z.string().min(1, 'Select your team'),
  target_team_id: z.string().min(1, 'Select opponent team'),
  proposed_date: z.string().min(1, 'Select a date'),
  proposed_venue: z.string().optional(),
  message: z.string().optional(),
});

type MatchInterestForm = z.infer<typeof matchInterestSchema>;

const MatchesPage = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: myTeams } = useCoachTeams(user?.id || '');
  const { data: allTeams } = usePublicTeams();
  const { data: liveMatches, isLoading: loadingLive } = useMatches({ status: 'live' });
  const { data: upcomingMatches, isLoading: loadingUpcoming } = useMatches({ status: 'scheduled' });
  const { data: pastMatches, isLoading: loadingPast } = useMatches({ status: 'finished' });
  
  const createInterest = useCreateMatchInterest();
  const updateMatch = useUpdateMatch();
  const finishMatch = useFinishMatch();
  const startMatch = useStartMatch();

  const teamIds = myTeams?.map(t => t.id) || [];
  const myLiveMatches = liveMatches?.filter(m => teamIds.includes(m.home_team_id) || teamIds.includes(m.away_team_id)) || [];
  const myUpcomingMatches = upcomingMatches?.filter(m => teamIds.includes(m.home_team_id) || teamIds.includes(m.away_team_id)) || [];
  const myPastMatches = pastMatches?.filter(m => teamIds.includes(m.home_team_id) || teamIds.includes(m.away_team_id)) || [];

  // Filter out own teams from opponent list
  const opponentTeams = allTeams?.filter(t => !teamIds.includes(t.id)) || [];

  const form = useForm<MatchInterestForm>({
    resolver: zodResolver(matchInterestSchema),
    defaultValues: {
      requesting_team_id: '',
      target_team_id: '',
      proposed_date: '',
      proposed_venue: '',
      message: '',
    },
  });

  const onSubmit = async (data: MatchInterestForm) => {
    try {
      await createInterest.mutateAsync({
        requesting_coach_id: user!.id,
        requesting_team_id: data.requesting_team_id,
        target_team_id: data.target_team_id,
        proposed_date: new Date(data.proposed_date).toISOString(),
        proposed_venue: data.proposed_venue,
        message: data.message,
      });
      toast({ 
        title: 'Match Request Sent!',
        description: 'The opponent coach will be notified.'
      });
      setDialogOpen(false);
      form.reset();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleStartMatch = async (matchId: string) => {
    try {
      await startMatch.mutateAsync(matchId);
      toast({ title: 'Match started!' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleEndMatch = async (matchId: string) => {
    try {
      await finishMatch.mutateAsync(matchId);
      toast({ title: 'Match ended!' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const isLoading = loadingLive || loadingUpcoming || loadingPast;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Matches</h1>
            <p className="text-muted-foreground">View and manage your team matches</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={!myTeams?.length}>
                <Send className="h-4 w-4 mr-2" />
                Request Match
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request a Match</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="requesting_team_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Team *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select your team" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {myTeams?.map(team => (
                              <SelectItem key={team.id} value={team.id}>{team.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="target_team_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Opponent Team *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select opponent" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {opponentTeams.map(team => (
                              <SelectItem key={team.id} value={team.id}>
                                {team.name} ({team.city}, {team.region})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="proposed_date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Proposed Date *</FormLabel>
                          <FormControl>
                            <Input type="datetime-local" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="proposed_venue"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Venue</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Nyayo Stadium" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Message (Optional)</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Add a message for the opponent coach..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-2 justify-end pt-4">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createInterest.isPending}>
                      Send Request
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <LoadingSpinner size="lg" className="py-12" />
        ) : (
          <Tabs defaultValue="live" className="space-y-6">
            <TabsList>
              <TabsTrigger value="live" className="relative">
                Live
                {myLiveMatches.length > 0 && (
                  <span className="ml-2 w-2 h-2 bg-destructive rounded-full animate-pulse" />
                )}
              </TabsTrigger>
              <TabsTrigger value="upcoming">Upcoming ({myUpcomingMatches.length})</TabsTrigger>
              <TabsTrigger value="past">Past ({myPastMatches.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="live" className="space-y-4">
              {myLiveMatches.length === 0 ? (
                <EmptyState
                  icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
                  title="No Live Matches"
                  description="You don't have any live matches right now."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myLiveMatches.map(match => (
                    <div key={match.id} className="space-y-2">
                      <MatchCard match={match} />
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => handleEndMatch(match.id)}
                      >
                        End Match
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="upcoming" className="space-y-4">
              {myUpcomingMatches.length === 0 ? (
                <EmptyState
                  icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
                  title="No Upcoming Matches"
                  description="Request a match with another team to get started."
                  action={{
                    label: 'Request Match',
                    onClick: () => setDialogOpen(true)
                  }}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myUpcomingMatches.map(match => (
                    <div key={match.id} className="space-y-2">
                      <MatchCard match={match} />
                      <Button 
                        className="w-full"
                        onClick={() => handleStartMatch(match.id)}
                      >
                        Start Match
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="past" className="space-y-4">
              {myPastMatches.length === 0 ? (
                <EmptyState
                  icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
                  title="No Past Matches"
                  description="Completed matches will appear here."
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {myPastMatches.map(match => (
                    <MatchCard key={match.id} match={match} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MatchesPage;
