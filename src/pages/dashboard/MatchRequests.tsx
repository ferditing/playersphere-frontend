import { format } from 'date-fns';
import { useState } from 'react';
import { Check, X, Calendar, MapPin, MessageSquare } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import EmptyState from '@/components/shared/EmptyState';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { usePendingInterests, useMatchInterests, useRespondToInterest, useUpdateMatchInterest } from '@/hooks/useMatchInterests';

const MatchRequestsPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: pendingInterests, isLoading: loadingPending } = usePendingInterests(user?.id || '');
  const { data: allInterests, isLoading: loadingAll } = useMatchInterests(user?.id || '');
  const respondToInterest = useRespondToInterest();
  const updateInterest = useUpdateMatchInterest();

  const [editingInterest, setEditingInterest] = useState<null | any>(null);
  const [editDate, setEditDate] = useState('');

  const handleRespond = async (id: string, status: 'accepted' | 'declined') => {
    try {
      await respondToInterest.mutateAsync({ id, status });
      toast({ 
        title: status === 'accepted' ? 'Match Accepted!' : 'Match Declined',
        description: status === 'accepted' 
          ? 'The match has been scheduled.' 
          : 'Request declined.'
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
  const sentRequests = allInterests?.filter(i => i.requesting_coach_id === user?.id) || [];
  const incomingRequests = pendingInterests?.filter(i => i.requesting_coach_id !== user?.id) || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {isLoading ? (
          <LoadingSpinner size="lg" className="py-12" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Incoming Requests */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold flex items-center gap-2">
                  Incoming
                  {incomingRequests && incomingRequests.length > 0 && (
                    <span className="bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded-full">
                      {pendingInterests.length}
                    </span>
                  )}
                </h2>
              </div>

              {!incomingRequests || incomingRequests.length === 0 ? (
                <div className="bg-card rounded-lg border p-6 text-center">
                  <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No pending requests</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingInterests.map(interest => (
                    <div 
                      key={interest.id} 
                      className="bg-card rounded-lg border p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="font-display text-xs text-primary">
                            {interest.requesting_team?.name?.slice(0, 2).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{interest.requesting_team?.name}</p>
                          <p className="text-xs text-muted-foreground">
                            vs {interest.target_team?.name}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-3">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{format(new Date(interest.proposed_date), 'MMM d, h:mm a')}</span>
                        </div>
                        {interest.proposed_venue && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            <span>{interest.proposed_venue}</span>
                          </div>
                        )}
                      </div>

                      {interest.message && (
                        <div className="flex items-start gap-2 mb-3 p-2 bg-muted/50 rounded text-xs">
                          <MessageSquare className="h-3 w-3 mt-0.5 flex-shrink-0" />
                          <p className="line-clamp-2">{interest.message}</p>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <Button 
                          size="sm"
                          variant="outline"
                          className="flex-1 h-9"
                          onClick={() => handleRespond(interest.id, 'declined')}
                          disabled={respondToInterest.isPending}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Decline
                        </Button>
                        <Button 
                          size="sm"
                          className="flex-1 h-9"
                          onClick={() => handleRespond(interest.id, 'accepted')}
                          disabled={respondToInterest.isPending}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Accept
                        </Button>
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        <Button size="sm" variant="outline" onClick={() => {
                          setEditingInterest(interest);
                          const d = new Date(interest.proposed_date);
                          const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,16);
                          setEditDate(local);
                        }}>
                          Edit Date
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Sent Requests */}
            <section className="space-y-4">
              <h2 className="font-bold">Sent Requests</h2>

              {sentRequests.length === 0 ? (
                <div className="bg-card rounded-lg border p-6 text-center">
                  <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No sent requests</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {sentRequests.map(interest => (
                    <div 
                      key={interest.id} 
                      className="bg-card rounded-lg border p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">
                            {interest.requesting_team?.name} vs {interest.target_team?.name}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                            <span>{format(new Date(interest.proposed_date), 'MMM d')}</span>
                            {interest.proposed_venue && <span>• {interest.proposed_venue}</span>}
                          </div>
                        </div>
                        <span className={`
                          px-2 py-1 rounded-full text-xs font-medium flex-shrink-0
                          ${interest.status === 'pending' ? 'bg-yellow-500/20 text-yellow-700' : ''}
                          ${interest.status === 'accepted' ? 'bg-green-500/20 text-green-700' : ''}
                          ${interest.status === 'declined' ? 'bg-red-500/20 text-red-700' : ''}
                        `}>
                          {interest.status.charAt(0).toUpperCase() + interest.status.slice(1)}
                        </span>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => {
                            setEditingInterest(interest);
                            // convert ISO date to datetime-local value
                            const d = new Date(interest.proposed_date);
                            const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,16);
                            setEditDate(local);
                          }}>
                            Edit Date
                          </Button>
                        </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
      {/* Edit Date Dialog */}
      {editingInterest && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-overlay absolute inset-0" onClick={() => setEditingInterest(null)} />
          <div className="bg-card rounded-lg p-6 z-10 w-full max-w-md">
            <h3 className="font-bold mb-3">Edit Proposed Date</h3>
            <div className="space-y-3">
              <label className="text-sm">New Date</label>
              <input
                type="datetime-local"
                className="w-full border rounded px-3 py-2"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
              />

              <div className="flex justify-end gap-2 pt-3">
                <Button variant="outline" onClick={() => setEditingInterest(null)}>Cancel</Button>
                <Button onClick={async () => {
                  if (!editingInterest) return;
                  try {
                    // Convert datetime-local back to ISO
                    const iso = new Date(editDate).toISOString();
                    await updateInterest.mutateAsync({ id: editingInterest.id, data: { proposed_date: iso } });
                    setEditingInterest(null);
                    setEditDate('');
                    toast({ title: 'Date updated' });
                  } catch (err: any) {
                    toast({ title: 'Error', description: err.message, variant: 'destructive' });
                  }
                }}>
                  Save
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default MatchRequestsPage;


// now sent request is working but
//  the challemge is i sent a request 
// and i see it in the sent request and 
// incoming request of the same coach like is 
// that not suppose to be on the receiving coach
//  only whou should be able to accept or decline request?
