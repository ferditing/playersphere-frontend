import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { User, MapPin, Phone, Save, Mail, Shield, CheckCircle, AlertCircle, Lock } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useCoachTeams } from '@/hooks/useTeams';
import { locations } from '@/data/locations';

const profileSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  whatsapp_number: z.string().optional(),
  country: z.string(),
  region: z.string().optional(),
  city: z.string().optional(),
});

const backupEmailSchema = z.object({
  backup_email_1: z.string().email('Invalid email').optional().or(z.literal('')),
  backup_email_2: z.string().email('Invalid email').optional().or(z.literal('')),
  backup_email_3: z.string().email('Invalid email').optional().or(z.literal('')),
});

type ProfileForm = z.infer<typeof profileSchema>;
type BackupEmailForm = z.infer<typeof backupEmailSchema>;

interface BackupEmailVerification {
  id: string;
  email: string;
  email_slot: number;
  is_verified: boolean;
  expires_at: string;
}

const SettingsPage = () => {
  const [loading, setLoading] = useState(false);
  const [savingEmails, setSavingEmails] = useState(false);
  const [verifications, setVerifications] = useState<BackupEmailVerification[]>([]);
  const { coach, refreshCoach } = useAuth();
  const { toast } = useToast();
  const { data: teams } = useCoachTeams(coach?.id || '');
  const primaryTeam = teams?.[0];

  const [selectedCountry, setSelectedCountry] = useState(coach?.country || 'Kenya');
  const [selectedRegion, setSelectedRegion] = useState(coach?.region || '');

  const countries = Object.keys(locations);
  const regions = selectedCountry ? Object.keys(locations[selectedCountry] || {}) : [];
  const counties = selectedRegion ? Object.keys(locations[selectedCountry]?.[selectedRegion] || {}) : [];

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: coach?.full_name || '',
      phone: coach?.phone || '',
      whatsapp_number: coach?.whatsapp_number || '',
      country: coach?.country || 'Kenya',
      region: coach?.region || '',
      city: coach?.city || '',
    },
  });

  const emailForm = useForm<BackupEmailForm>({
    resolver: zodResolver(backupEmailSchema),
    defaultValues: {
      backup_email_1: '',
      backup_email_2: '',
      backup_email_3: '',
    },
  });

  // Fetch team backup emails and verifications
  useEffect(() => {
    const fetchBackupData = async () => {
      if (!primaryTeam) return;

      // Set form values from team
      emailForm.setValue('backup_email_1', primaryTeam.backup_email_1 || '');
      emailForm.setValue('backup_email_2', primaryTeam.backup_email_2 || '');
      emailForm.setValue('backup_email_3', (primaryTeam as any).backup_email_3 || '');

      // Fetch verifications
      const { data } = await supabase
        .from('backup_email_verifications')
        .select('*')
        .eq('team_id', primaryTeam.id);
      
      if (data) {
        setVerifications(data);
      }
    };

    fetchBackupData();
  }, [primaryTeam]);

  const onSubmit = async (data: ProfileForm) => {
    if (!coach) return;

    setLoading(true);
    const { error } = await supabase
      .from('coaches')
      .update(data)
      .eq('id', coach.id);

    setLoading(false);

    if (error) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
      return;
    }

    await refreshCoach();
    toast({ title: 'Profile updated successfully!' });
  };

  const onSaveBackupEmails = async (data: BackupEmailForm) => {
    if (!primaryTeam) {
      toast({ title: 'Error', description: 'No team found. Create a team first.', variant: 'destructive' });
      return;
    }

    setSavingEmails(true);
    
    try {
      // Update team with backup emails
      const { error: updateError } = await supabase
        .from('teams')
        .update({
          backup_email_1: data.backup_email_1 || null,
          backup_email_2: data.backup_email_2 || null,
          backup_email_3: data.backup_email_3 || null,
        })
        .eq('id', primaryTeam.id);

      if (updateError) throw updateError;

      // Create/update verification records for each email
      const emails = [
        { email: data.backup_email_1, slot: 1 },
        { email: data.backup_email_2, slot: 2 },
        { email: data.backup_email_3, slot: 3 },
      ].filter(e => e.email);

      for (const { email, slot } of emails) {
        const existing = verifications.find(v => v.email_slot === slot);
        
        if (!existing || existing.email !== email) {
          // Delete old verification if email changed
          if (existing) {
            await supabase
              .from('backup_email_verifications')
              .delete()
              .eq('id', existing.id);
          }
          
          // Create new verification
          await supabase
            .from('backup_email_verifications')
            .upsert({
              team_id: primaryTeam.id,
              email: email!,
              email_slot: slot,
              is_verified: false,
            }, { onConflict: 'team_id,email_slot' });
        }
      }

      // Refresh verifications
      const { data: newVerifications } = await supabase
        .from('backup_email_verifications')
        .select('*')
        .eq('team_id', primaryTeam.id);
      
      if (newVerifications) {
        setVerifications(newVerifications);
      }

      toast({ title: 'Backup emails saved!', description: 'Verification emails will be sent.' });
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setSavingEmails(false);
    }
  };

  const getVerificationStatus = (slot: number) => {
    const verification = verifications.find(v => v.email_slot === slot);
    if (!verification) return null;
    return verification.is_verified;
  };

  const handleCountryChange = (country: string) => {
    setSelectedCountry(country);
    setSelectedRegion('');
    form.setValue('country', country);
    form.setValue('region', '');
    form.setValue('city', '');
  };

  const handleRegionChange = (region: string) => {
    setSelectedRegion(region);
    form.setValue('region', region);
    form.setValue('city', '');
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Manage your coach profile and security settings</p>
        </div>

        {/* Profile Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Profile Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="full_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="whatsapp_number"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>WhatsApp Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Same as phone if empty" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Separator />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Country</FormLabel>
                        <Select onValueChange={handleCountryChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {countries.map(c => (
                              <SelectItem key={c} value={c}>{c}</SelectItem>
                            ))}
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
                        <FormLabel>Region</FormLabel>
                        <Select onValueChange={handleRegionChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select region" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {regions.map(r => (
                              <SelectItem key={r} value={r}>{r}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>County/City</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select county" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {counties.map(c => (
                              <SelectItem key={c} value={c}>{c}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button type="submit" disabled={loading}>
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Saving...' : 'Save Changes'}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Backup Emails & Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security & Backup Emails
            </CardTitle>
            <CardDescription>
              Add up to 3 backup emails for account recovery and data deletion approval. 
              All backup emails must be verified before they can be used.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...emailForm}>
              <form onSubmit={emailForm.handleSubmit(onSaveBackupEmails)} className="space-y-4">
                {[1, 2, 3].map((slot) => {
                  const fieldName = `backup_email_${slot}` as keyof BackupEmailForm;
                  const isVerified = getVerificationStatus(slot);
                  
                  return (
                    <FormField
                      key={slot}
                      control={emailForm.control}
                      name={fieldName}
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center gap-2">
                            <FormLabel>Backup Email {slot}</FormLabel>
                            {isVerified !== null && (
                              isVerified ? (
                                <Badge variant="default" className="bg-green-500 text-xs">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Verified
                                </Badge>
                              ) : (
                                <Badge variant="secondary" className="text-xs">
                                  <AlertCircle className="h-3 w-3 mr-1" />
                                  Pending
                                </Badge>
                              )
                            )}
                          </div>
                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input 
                                {...field} 
                                type="email" 
                                placeholder={`backup${slot}@example.com`}
                                className="pl-10"
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  );
                })}

                <div className="bg-muted/50 rounded-lg p-4 mt-4">
                  <div className="flex items-start gap-3">
                    <Lock className="h-5 w-5 text-muted-foreground mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-medium text-sm">Deletion Protection</p>
                      <p className="text-sm text-muted-foreground">
                        Any data deletion (teams, players, matches) requires approval from at least 2 verified backup emails. 
                        This protects your data from unauthorized deletions.
                      </p>
                    </div>
                  </div>
                </div>

                <Button type="submit" disabled={savingEmails || !primaryTeam}>
                  <Save className="h-4 w-4 mr-2" />
                  {savingEmails ? 'Saving...' : 'Save Backup Emails'}
                </Button>

                {!primaryTeam && (
                  <p className="text-sm text-muted-foreground">
                    Create a team first to add backup emails.
                  </p>
                )}
              </form>
            </Form>
          </CardContent>
        </Card>

        {/* Account Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Account Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div>
                <p className="font-medium">Two-Factor Authentication</p>
                <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
              </div>
              <Button variant="outline" disabled>
                Coming Soon
              </Button>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div>
                <p className="font-medium">Change Password</p>
                <p className="text-sm text-muted-foreground">Update your account password</p>
              </div>
              <Button variant="outline" disabled>
                Coming Soon
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
