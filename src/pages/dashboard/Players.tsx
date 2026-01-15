import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus, Users, Pencil, Trash2, MapPin } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import EmptyState from '@/components/shared/EmptyState';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useCoachTeams } from '@/hooks/useTeams';
import { useTeamPlayers, useCreatePlayer, useUpdatePlayer, useDeletePlayer } from '@/hooks/usePlayers';
import { getCountyNames, getConstituencies, getWards } from '@/data/kenyaLocations';

const POSITIONS = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'CF', 'ST'];

const playerSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  date_of_birth: z.string().min(1, 'Date of birth is required'),
  position: z.string().min(1, 'Position is required'),
  jersey_number: z.number().min(1).max(99).optional(),
  county: z.string().optional(),
  constituency: z.string().optional(),
  height_cm: z.number().optional(),
  weight_kg: z.number().optional(),
  preferred_foot: z.string().optional(),
});

type PlayerForm = z.infer<typeof playerSchema>;

const PlayersPage = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<string | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<string>('');
  const { coach } = useAuth();
  const { toast } = useToast();

  const { data: teams, isLoading: loadingTeams } = useCoachTeams(coach?.id || '');
  const { data: players, isLoading: loadingPlayers } = useTeamPlayers(selectedTeam);
  const createPlayer = useCreatePlayer();
  const updatePlayer = useUpdatePlayer();
  const deletePlayer = useDeletePlayer();

  const form = useForm<PlayerForm>({
    resolver: zodResolver(playerSchema),
    defaultValues: {
      full_name: '',
      date_of_birth: '',
      position: '',
      county: '',
      constituency: '',
      preferred_foot: 'Right',
    },
  });

  const selectedCounty = form.watch('county');
  const constituencies = selectedCounty ? getConstituencies(selectedCounty) : [];

  // Get selected team info to show its location/age category
  const selectedTeamInfo = teams?.find(t => t.id === selectedTeam);

  const onSubmit = async (data: PlayerForm) => {
    if (!selectedTeam) {
      toast({ title: 'Please select a team first', variant: 'destructive' });
      return;
    }

    try {
      const playerData = {
        full_name: data.full_name,
        date_of_birth: data.date_of_birth,
        position: data.position,
        jersey_number: data.jersey_number,
        country: 'Kenya',
        region: data.county || undefined,
        city: data.constituency || undefined,
        height_cm: data.height_cm,
        weight_kg: data.weight_kg,
        preferred_foot: data.preferred_foot,
        team_id: selectedTeam,
      };

      if (editingPlayer) {
        await updatePlayer.mutateAsync({ id: editingPlayer, ...playerData });
        toast({ title: 'Player updated successfully!' });
      } else {
        await createPlayer.mutateAsync(playerData);
        toast({ title: 'Player added successfully!' });
      }
      setDialogOpen(false);
      setEditingPlayer(null);
      form.reset();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (player: any) => {
    setEditingPlayer(player.id);
    form.reset({
      full_name: player.full_name,
      date_of_birth: player.date_of_birth,
      position: player.position,
      jersey_number: player.jersey_number,
      county: player.region || '',
      constituency: player.city || '',
      height_cm: player.height_cm,
      weight_kg: player.weight_kg,
      preferred_foot: player.preferred_foot || 'Right',
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to remove this player?')) {
      try {
        await deletePlayer.mutateAsync(id);
        toast({ title: 'Player removed successfully!' });
      } catch (error: any) {
        toast({
          title: 'Error',
          description: error.message,
          variant: 'destructive',
        });
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Select value={selectedTeam} onValueChange={setSelectedTeam}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select a team" />
              </SelectTrigger>
              <SelectContent>
                {teams?.map(team => (
                  <SelectItem key={team.id} value={team.id}>{team.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={!selectedTeam} onClick={() => { setEditingPlayer(null); form.reset(); }}>
                <Plus className="h-4 w-4 mr-2" />
                Add Player
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingPlayer ? 'Edit Player' : 'Add New Player'}</DialogTitle>
                {selectedTeamInfo && (
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    Adding to: {selectedTeamInfo.name}
                  </p>
                )}
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="full_name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., John Ochieng" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="date_of_birth"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date of Birth *</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="position"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Position *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select position" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {POSITIONS.map(pos => (
                                <SelectItem key={pos} value={pos}>{pos}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="jersey_number"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Jersey Number</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="e.g., 10" 
                              {...field}
                              onChange={e => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="preferred_foot"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Preferred Foot</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select foot" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Right">Right</SelectItem>
                              <SelectItem value="Left">Left</SelectItem>
                              <SelectItem value="Both">Both</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="height_cm"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Height (cm)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="e.g., 175" 
                              {...field}
                              onChange={e => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="weight_kg"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Weight (kg)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="e.g., 70" 
                              {...field}
                              onChange={e => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Player Origin Location */}
                  <div className="space-y-3 p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm font-medium flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Player Origin (optional)
                    </p>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="county"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>County</FormLabel>
                            <Select 
                              onValueChange={(val) => {
                                field.onChange(val);
                                form.setValue('constituency', '');
                              }} 
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="max-h-[300px]">
                                {getCountyNames().map(county => (
                                  <SelectItem key={county} value={county}>{county}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {selectedCounty && constituencies.length > 0 && (
                        <FormField
                          control={form.control}
                          name="constituency"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Constituency</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="max-h-[300px]">
                                  {constituencies.map(c => (
                                    <SelectItem key={c} value={c}>{c}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-4">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createPlayer.isPending || updatePlayer.isPending}>
                      {editingPlayer ? 'Update Player' : 'Add Player'}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Players List */}
        {loadingTeams ? (
          <LoadingSpinner size="lg" className="py-12" />
        ) : !teams || teams.length === 0 ? (
          <EmptyState
            icon={<Users className="h-8 w-8 text-muted-foreground" />}
            title="No Teams Created"
            description="Create a team first before adding players."
          />
        ) : !selectedTeam ? (
          <EmptyState
            icon={<Users className="h-8 w-8 text-muted-foreground" />}
            title="Select a Team"
            description="Choose a team from the dropdown above to view and manage its players."
          />
        ) : loadingPlayers ? (
          <LoadingSpinner size="lg" className="py-12" />
        ) : !players || players.length === 0 ? (
          <EmptyState
            icon={<Users className="h-8 w-8 text-muted-foreground" />}
            title="No Players Yet"
            description="Add players to your team roster."
            action={{
              label: 'Add First Player',
              onClick: () => setDialogOpen(true)
            }}
          />
        ) : (
          <div className="bg-card rounded-lg border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-secondary">
                  <tr>
                    <th className="text-left p-4 font-semibold">#</th>
                    <th className="text-left p-4 font-semibold">Name</th>
                    <th className="text-center p-4 font-semibold">Pos</th>
                    <th className="text-center p-4 font-semibold">Age</th>
                    <th className="text-left p-4 font-semibold hidden sm:table-cell">Origin</th>
                    <th className="text-right p-4 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {players.map(player => {
                    const age = Math.floor((Date.now() - new Date(player.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000));
                    return (
                      <tr key={player.id} className="border-t hover:bg-secondary/50">
                        <td className="p-4 font-display text-lg">{player.jersey_number || '-'}</td>
                        <td className="p-4 font-medium">{player.full_name}</td>
                        <td className="p-4 text-center">
                          <span className="px-2 py-1 bg-primary/10 rounded text-xs font-medium">
                            {player.position}
                          </span>
                        </td>
                        <td className="p-4 text-center">{age}</td>
                        <td className="p-4 text-sm text-muted-foreground hidden sm:table-cell">
                          {player.city && player.region ? `${player.city}, ${player.region}` : player.region || '-'}
                        </td>
                        <td className="p-4 text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleEdit(player)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(player.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default PlayersPage;
