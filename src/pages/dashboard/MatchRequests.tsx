import { format } from 'date-fns';
import { Check, X, Calendar, MapPin, MessageSquare } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import EmptyState from '@/components/shared/EmptyState';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { usePendingInterests, useMatchInterests, useRespondToInterest } from '@/hooks/useMatchInterests';

const MatchRequestsPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: pendingInterests, isLoading: loadingPending } = usePendingInterests(user?.id || '');
  const { data: allInterests, isLoading: loadingAll } = useMatchInterests(user?.id || '');
  const respondToInterest = useRespondToInterest();

  const handleRespond = async (id: string, status: 'accepted' | 'declined') => {
    try {
      await respondToInterest.mutateAsync({ id, status });
      toast({ 
        title: status === 'accepted' ? 'Match Accepted!' : 'Match Declined',
        description: status === 'accepted' 
          ? 'The match has been scheduled and will appear in your upcoming matches.' 
          : 'The match request has been declined.'
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const isLoading = loadingPending || loadingAll;

  // Filter sent requests (where user is requesting coach)
  const sentRequests = allInterests?.filter(i => i.requesting_coach?.user_id === user?.id) || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Match Requests</h1>
          <p className="text-muted-foreground">Manage incoming and outgoing match requests</p>
        </div>

        {isLoading ? (
          <LoadingSpinner size="lg" className="py-12" />
        ) : (
          <div className="space-y-8">
            {/* Pending Requests */}
            <section>
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                Incoming Requests
                {pendingInterests && pendingInterests.length > 0 && (
                  <span className="bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded-full">
                    {pendingInterests.length} pending
                  </span>
                )}
              </h2>

              {!pendingInterests || pendingInterests.length === 0 ? (
                <EmptyState
                  icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
                  title="No Pending Requests"
                  description="You don't have any incoming match requests at the moment."
                />
              ) : (
                <div className="space-y-4">
                  {pendingInterests.map(interest => (
                    <div 
                      key={interest.id} 
                      className="bg-card rounded-lg border p-6 hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="font-display text-sm text-primary">
                                {interest.requesting_team?.name?.slice(0, 2).toUpperCase()}
                              </span>
                            </div>
                            <div>
                              <p className="font-bold">{interest.requesting_team?.name}</p>
                              <p className="text-sm text-muted-foreground">
                                wants to play vs <span className="font-medium">{interest.target_team?.name}</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              <span>{format(new Date(interest.proposed_date), 'PPP p')}</span>
                            </div>
                            {interest.proposed_venue && (
                              <div className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                <span>{interest.proposed_venue}</span>
                              </div>
                            )}
                          </div>

                          {interest.message && (
                            <div className="flex items-start gap-2 mt-2 p-3 bg-secondary/50 rounded-lg">
                              <MessageSquare className="h-4 w-4 mt-0.5" />
                              <p className="text-sm">{interest.message}</p>
                            </div>
                          )}

                          <p className="text-xs text-muted-foreground">
                            From: {interest.requesting_coach?.full_name}
                          </p>
                        </div>

                        <div className="flex gap-2">
                          <Button 
                            variant="outline"
                            onClick={() => handleRespond(interest.id, 'declined')}
                            disabled={respondToInterest.isPending}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Decline
                          </Button>
                          <Button 
                            onClick={() => handleRespond(interest.id, 'accepted')}
                            disabled={respondToInterest.isPending}
                          >
                            <Check className="h-4 w-4 mr-1" />
                            Accept
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Sent Requests */}
            <section>
              <h2 className="text-lg font-bold mb-4">Sent Requests</h2>

              {sentRequests.length === 0 ? (
                <EmptyState
                  icon={<Calendar className="h-8 w-8 text-muted-foreground" />}
                  title="No Sent Requests"
                  description="You haven't sent any match requests yet."
                />
              ) : (
                <div className="space-y-4">
                  {sentRequests.map(interest => (
                    <div 
                      key={interest.id} 
                      className="bg-card rounded-lg border p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">
                            {interest.requesting_team?.name} vs {interest.target_team?.name}
                          </p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                            <span>{format(new Date(interest.proposed_date), 'PPP')}</span>
                            {interest.proposed_venue && <span>{interest.proposed_venue}</span>}
                          </div>
                        </div>
                        <span className={`
                          px-3 py-1 rounded-full text-xs font-medium
                          ${interest.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : ''}
                          ${interest.status === 'accepted' ? 'bg-green-100 text-green-800' : ''}
                          ${interest.status === 'declined' ? 'bg-red-100 text-red-800' : ''}
                        `}>
                          {interest.status.charAt(0).toUpperCase() + interest.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MatchRequestsPage;
