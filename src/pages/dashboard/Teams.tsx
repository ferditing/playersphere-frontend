import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus, Trophy, Pencil, Trash2, MapPin } from 'lucide-react';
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

const KENYA_REGIONS = [
  'Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Machakos', 
  'Kiambu', 'Nyeri', 'Kakamega', 'Meru', 'Thika', 'Malindi'
];

const teamSchema = z.object({
  name: z.string().min(2, 'Team name is required'),
  country: z.string().default('Kenya'),
  region: z.string().optional(),
  city: z.string().optional(),
  area: z.string().optional(),
  founded_year: z.number().optional(),
  backup_email_1: z.string().email().optional().or(z.literal('')),
  backup_email_2: z.string().email().optional().or(z.literal('')),
});

type TeamForm = z.infer<typeof teamSchema>;

const TeamsPage = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<string | null>(null);
  const { coach } = useAuth();
  const { toast } = useToast();

  const { data: teams, isLoading } = useCoachTeams(coach?.id || '');
  const createTeam = useCreateTeam();
  const updateTeam = useUpdateTeam();
  const deleteTeam = useDeleteTeam();

  const form = useForm<TeamForm>({
    resolver: zodResolver(teamSchema),
    defaultValues: {
      name: '',
      country: 'Kenya',
      region: '',
      city: '',
      area: '',
      backup_email_1: '',
      backup_email_2: '',
    },
  });

  const onSubmit = async (data: TeamForm) => {
    try {
      if (editingTeam) {
        await updateTeam.mutateAsync({ id: editingTeam, ...data });
        toast({ title: 'Team updated successfully!' });
      } else {
        await createTeam.mutateAsync({
          name: data.name,
          country: data.country,
          region: data.region,
          city: data.city,
          area: data.area,
          coach_id: coach!.id,
          founded_year: data.founded_year || undefined,
          backup_email_1: data.backup_email_1 || undefined,
          backup_email_2: data.backup_email_2 || undefined,
        });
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
      country: team.country,
      region: team.region || '',
      city: team.city || '',
      area: team.area || '',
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
          <div>
            <h1 className="text-2xl font-bold">My Teams</h1>
            <p className="text-muted-foreground">Manage your football teams</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { setEditingTeam(null); form.reset(); }}>
                <Plus className="h-4 w-4 mr-2" />
                Add Team
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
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

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Country</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select country" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Kenya">Kenya</SelectItem>
                              <SelectItem value="Uganda">Uganda</SelectItem>
                              <SelectItem value="Tanzania">Tanzania</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="region"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Region/County</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select region" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {KENYA_REGIONS.map(r => (
                                <SelectItem key={r} value={r}>{r}</SelectItem>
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
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City/Town</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Nairobi" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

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
                  </div>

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
              <div key={team.id} className="bg-card rounded-lg border p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="font-display text-2xl text-primary">
                      {team.name.slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => handleEdit(team)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(team.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
                <h3 className="font-bold text-lg mb-1">{team.name}</h3>
                <div className="flex items-center gap-1 text-sm text-muted-foreground mb-4">
                  <MapPin className="h-3 w-3" />
                  <span>{team.city || team.region}, {team.country}</span>
                </div>
                {team.founded_year && (
                  <p className="text-xs text-muted-foreground">Est. {team.founded_year}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TeamsPage;
