import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus, Trophy, Pencil, Trash2, MapPin, Users } from 'lucide-react';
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
import { useCoachTeams, useCreateTeam, useUpdateTeam, useDeleteTeam } from '@/hooks/useTeams';
import { useTeamPlayers } from '@/hooks/usePlayers';
import { getCountyNames, getConstituencies, getWards } from '@/data/kenyaLocations';

const TEAM_TYPES = [
  { value: 'senior', label: 'Senior Team' },
  { value: 'u21', label: 'Under 21' },
  { value: 'u18', label: 'Under 18' },
  { value: 'u16', label: 'Under 16' },
  { value: 'u14', label: 'Under 14' },
  { value: 'u12', label: 'Under 12' },
  { value: 'women', label: 'Women\'s Team' },
  { value: 'women_u18', label: 'Women Under 18' },
  { value: 'veterans', label: 'Veterans (35+)' },
];

const teamSchema = z.object({
  name: z.string().min(2, 'Team name is required'),
  team_type: z.string().optional(),
  county: z.string().min(1, 'County is required'),
  constituency: z.string().optional(),
  ward: z.string().optional(),
  founded_year: z.number().optional(),
  backup_email_1: z.string().email().optional().or(z.literal('')),
  backup_email_2: z.string().email().optional().or(z.literal('')),
});

type TeamForm = z.infer<typeof teamSchema>;

const TeamsPage = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<string | null>(null);
  const { user: coach } = useAuth();
  const { toast } = useToast();

  const { data: teams, isLoading } = useCoachTeams(coach?.id || '');
  const createTeam = useCreateTeam();
  const updateTeam = useUpdateTeam();
  const deleteTeam = useDeleteTeam();

  const form = useForm<TeamForm>({
    resolver: zodResolver(teamSchema),
    defaultValues: {
      name: '',
      team_type: '',
      county: '',
      constituency: '',
      ward: '',
      backup_email_1: '',
      backup_email_2: '',
    },
  });

  const selectedCounty = form.watch('county');
  const selectedConstituency = form.watch('constituency');
  const constituencies = selectedCounty ? getConstituencies(selectedCounty) : [];
  const wards = selectedCounty && selectedConstituency ? getWards(selectedCounty, selectedConstituency) : [];

  const onSubmit = async (data: TeamForm) => {
    try {
      const teamData = {
        name: data.name,
        country: 'Kenya',
        region: data.county,
        city: data.constituency || undefined,
        area: data.ward || undefined,
        coach_id: coach!.id,
        founded_year: data.founded_year || undefined,
        backup_email_1: data.backup_email_1 || undefined,
        backup_email_2: data.backup_email_2 || undefined,
      };

      if (editingTeam) {
        await updateTeam.mutateAsync({ teamId: editingTeam, data: teamData });
        toast({ title: 'Team updated successfully!' });
      } else {
        await createTeam.mutateAsync(teamData);
        toast({ title: 'Team created successfully!' });
      }
      setDialogOpen(false);
      setEditingTeam(null);
      form.reset();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleEdit = (team: any) => {
    setEditingTeam(team.id);
    form.reset({
      name: team.name,
      team_type: '',
      county: team.region || '',
      constituency: team.city || '',
      ward: team.area || '',
      founded_year: team.founded_year,
      backup_email_1: team.backup_email_1 || '',
      backup_email_2: team.backup_email_2 || '',
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this team?')) {
      try {
        await deleteTeam.mutateAsync(id);
        toast({ title: 'Team deleted successfully!' });
      } catch (error: any) {
        toast({
          title: 'Error',
          description: error.message,
          variant: 'destructive',
        });
      }
    }
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setEditingTeam(null);
    form.reset();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div />
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { setEditingTeam(null); form.reset(); }}>
                <Plus className="h-4 w-4 mr-2" />
                Add Team
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingTeam ? 'Edit Team' : 'Create New Team'}</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Team Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Nairobi United FC" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="team_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Team Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select team type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {TEAM_TYPES.map(type => (
                              <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Location Hierarchy */}
                  <div className="space-y-3 p-3 bg-muted/50 rounded-lg">
                    <p className="text-sm font-medium flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Team Location
                    </p>
                    
                    <FormField
                      control={form.control}
                      name="county"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>County *</FormLabel>
                          <Select 
                            onValueChange={(val) => {
                              field.onChange(val);
                              form.setValue('constituency', '');
                              form.setValue('ward', '');
                            }} 
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select county" />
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
                            <Select 
                              onValueChange={(val) => {
                                field.onChange(val);
                                form.setValue('ward', '');
                              }} 
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select constituency" />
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

                    {selectedConstituency && wards.length > 0 && (
                      <FormField
                        control={form.control}
                        name="ward"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Ward</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select ward" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="max-h-[300px]">
                                {wards.map(ward => (
                                  <SelectItem key={ward} value={ward}>{ward}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </div>

                  <FormField
                    control={form.control}
                    name="founded_year"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Founded Year</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="e.g., 2020" 
                            {...field}
                            onChange={e => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-2">
                    <p className="text-sm font-medium">Backup Emails (for coach transfer)</p>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="backup_email_1"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input type="email" placeholder="Backup email 1" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="backup_email_2"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input type="email" placeholder="Backup email 2" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-4">
                    <Button type="button" variant="outline" onClick={handleDialogClose}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createTeam.isPending || updateTeam.isPending}>
                      {editingTeam ? 'Update Team' : 'Create Team'}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Teams List */}
        {isLoading ? (
          <LoadingSpinner size="lg" className="py-12" />
        ) : !teams || teams.length === 0 ? (
          <EmptyState
            icon={<Trophy className="h-8 w-8 text-muted-foreground" />}
            title="No Teams Yet"
            description="Create your first team to start managing players and scheduling matches."
            action={{
              label: 'Create Team',
              onClick: () => setDialogOpen(true)
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {teams.map(team => (
              <TeamCard 
                key={team.id} 
                team={team} 
                onEdit={handleEdit} 
                onDelete={handleDelete} 
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

// Separate component for team card with player count
const TeamCard = ({ team, onEdit, onDelete }: { team: any; onEdit: (team: any) => void; onDelete: (id: string) => void }) => {
  const { data: players } = useTeamPlayers(team.id);
  const playerCount = players?.length || 0;

  const getLocationDisplay = () => {
    const parts = [];
    if (team.area) parts.push(team.area);
    if (team.city) parts.push(team.city);
    if (team.region) parts.push(team.region);
    return parts.length > 0 ? parts.join(', ') : team.country;
  };

  return (
    <div className="bg-card rounded-lg border p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
          <span className="font-display text-2xl text-primary">
            {team.name.slice(0, 2).toUpperCase()}
          </span>
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={() => onEdit(team)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(team.id)}>
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      </div>
      <h3 className="font-bold text-lg mb-1">{team.name}</h3>
      <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
        <MapPin className="h-3 w-3" />
        <span className="truncate">{getLocationDisplay()}</span>
      </div>
      <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
        <Users className="h-3 w-3" />
        <span>{playerCount} player{playerCount !== 1 ? 's' : ''}</span>
      </div>
      {team.founded_year && (
        <p className="text-xs text-muted-foreground">Est. {team.founded_year}</p>
      )}
    </div>
  );
};

export default TeamsPage;
