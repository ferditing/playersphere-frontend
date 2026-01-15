import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Eye, EyeOff, UserPlus, ChevronRight, ChevronLeft, Building, Users, Mail, MapPin, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import AuthLayout from '@/components/layout/AuthLayout';
import { EAST_AFRICA_COUNTRIES, getRegions, getCountiesForRegion } from '@/data/locations';
import { getCountyNames, getConstituencies, getWards } from '@/data/kenyaLocations';
import { cn } from '@/lib/utils';

const signupSchema = z.object({
  // Step 1: Basic Info
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
  full_name: z.string().min(2, 'Full name is required'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  whatsapp_number: z.string().optional(),
  // Location
  country: z.string().default('Kenya'),
  region: z.string().min(1, 'Region is required'),
  county: z.string().min(1, 'County is required'),
  subcounty: z.string().optional(),
  ward: z.string().optional(),
  village: z.string().optional(),
  // Step 2: Team Type
  team_category: z.enum(['school', 'local']),
  // Step 3: Backup Emails
  backup_email_1: z.string().email('Invalid email').optional().or(z.literal('')),
  backup_email_2: z.string().email('Invalid email').optional().or(z.literal('')),
  backup_email_3: z.string().email('Invalid email').optional().or(z.literal('')),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type SignupForm = z.infer<typeof signupSchema>;

const STEPS = [
  { id: 1, title: 'Coach Details', icon: UserPlus },
  { id: 2, title: 'Team Type', icon: Building },
  { id: 3, title: 'Backup Emails', icon: Mail },
];

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const { signUp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const form = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
      full_name: '',
      phone: '',
      whatsapp_number: '',
      country: 'Kenya',
      region: '',
      county: '',
      subcounty: '',
      ward: '',
      village: '',
      team_category: undefined,
      backup_email_1: '',
      backup_email_2: '',
      backup_email_3: '',
    },
  });

  const country = form.watch('country') as typeof EAST_AFRICA_COUNTRIES[number];
  const region = form.watch('region');
  const county = form.watch('county');
  const subcounty = form.watch('subcounty');

  // Get dynamic location options
  const regions = country ? getRegions(country) : [];
  const counties = country === 'Kenya' && region ? getCountiesForRegion('Kenya', region) : (country ? getCountyNames() : []);
  const subcounties = country === 'Kenya' && county ? getConstituencies(county) : [];
  const wards = country === 'Kenya' && county && subcounty ? getWards(county, subcounty) : [];

  const validateStep = async (step: number) => {
    switch (step) {
      case 1:
        return await form.trigger(['email', 'password', 'confirmPassword', 'full_name', 'phone', 'country', 'region', 'county']);
      case 2:
        return await form.trigger(['team_category']);
      case 3:
        return true;
      default:
        return true;
    }
  };

  const handleNext = async () => {
    const isValid = await validateStep(currentStep);
    if (isValid) {
      setCurrentStep(prev => Math.min(prev + 1, 3));
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const onSubmit = async (data: SignupForm) => {
    setLoading(true);
    
    // Combine location into city field for backward compatibility
    const cityParts = [data.subcounty, data.ward, data.village].filter(Boolean);
    const city = cityParts.length > 0 ? cityParts.join(', ') : undefined;

    const { error } = await signUp(data.email, data.password, {
      full_name: data.full_name,
      phone: data.phone,
      whatsapp_number: data.whatsapp_number || data.phone,
      country: data.country,
      region: data.county, // Using county as region for db compatibility
      city,
    });
    setLoading(false);

    if (error) {
      toast({
        title: 'Registration Failed',
        description: error.message,
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Welcome to PlayerSphere!',
      description: 'Your coach account has been created.',
    });
    navigate('/dashboard');
  };

  return (
    <AuthLayout>
      <div className="w-full max-w-lg py-4">
        {/* Mobile Logo */}
        <div className="lg:hidden text-center mb-6">
          <h1 className="font-display text-3xl text-primary font-bold">PlayerSphere</h1>
        </div>

        <div className="bg-card rounded-xl p-6 md:p-8 shadow-card border">
          {/* Step Progress */}
          <div className="flex items-center justify-between mb-8">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300",
                    currentStep >= step.id 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-muted text-muted-foreground"
                  )}>
                    {currentStep > step.id ? (
                      <Check className="h-5 w-5" />
                    ) : (
                      <step.icon className="h-5 w-5" />
                    )}
                  </div>
                  <span className={cn(
                    "text-xs mt-1 hidden sm:block",
                    currentStep >= step.id ? "text-primary font-medium" : "text-muted-foreground"
                  )}>
                    {step.title}
                  </span>
                </div>
                {index < STEPS.length - 1 && (
                  <div className={cn(
                    "w-12 sm:w-20 h-1 mx-2 rounded transition-all duration-300",
                    currentStep > step.id ? "bg-primary" : "bg-muted"
                  )} />
                )}
              </div>
            ))}
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              
              {/* Step 1: Coach Details */}
              {currentStep === 1 && (
                <div className="space-y-4 animate-in fade-in slide-in-from-right-5 duration-300">
                  <div className="text-center mb-4">
                    <h2 className="text-xl font-bold">Coach Information</h2>
                    <p className="text-sm text-muted-foreground">Tell us about yourself</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="full_name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email *</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="coach@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone *</FormLabel>
                          <FormControl>
                            <Input placeholder="+254 7XX XXX XXX" {...field} />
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
                          <FormLabel>WhatsApp</FormLabel>
                          <FormControl>
                            <Input placeholder="Same as phone" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Location Section */}
                  <div className="space-y-3 p-4 bg-muted/50 rounded-lg border">
                    <p className="text-sm font-medium flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-primary" />
                      Your Location
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name="country"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Country *</FormLabel>
                            <Select 
                              onValueChange={(val) => {
                                field.onChange(val);
                                form.setValue('region', '');
                                form.setValue('county', '');
                                form.setValue('subcounty', '');
                                form.setValue('ward', '');
                              }} 
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {EAST_AFRICA_COUNTRIES.map((c) => (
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
                            <FormLabel>Region *</FormLabel>
                            <Select 
                              onValueChange={(val) => {
                                field.onChange(val);
                                form.setValue('county', '');
                                form.setValue('subcounty', '');
                                form.setValue('ward', '');
                              }} 
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="max-h-[250px]">
                                {regions.map((r) => (
                                  <SelectItem key={r} value={r}>{r}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="county"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>County *</FormLabel>
                          <Select 
                            onValueChange={(val) => {
                              field.onChange(val);
                              form.setValue('subcounty', '');
                              form.setValue('ward', '');
                            }} 
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select county" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="max-h-[250px]">
                              {counties.map((c) => (
                                <SelectItem key={c} value={c}>{c}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {country === 'Kenya' && subcounties.length > 0 && (
                      <div className="grid grid-cols-2 gap-3">
                        <FormField
                          control={form.control}
                          name="subcounty"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Sub-County</FormLabel>
                              <Select 
                                onValueChange={(val) => {
                                  field.onChange(val);
                                  form.setValue('ward', '');
                                }} 
                                value={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="max-h-[200px]">
                                  {subcounties.map((s) => (
                                    <SelectItem key={s} value={s}>{s}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {wards.length > 0 && (
                          <FormField
                            control={form.control}
                            name="ward"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Ward</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent className="max-h-[200px]">
                                    {wards.map((w) => (
                                      <SelectItem key={w} value={w}>{w}</SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        )}
                      </div>
                    )}

                    <FormField
                      control={form.control}
                      name="village"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Village/Estate Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter your village or estate name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Password Section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password *</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input 
                                type={showPassword ? 'text' : 'password'} 
                                placeholder="••••••••" 
                                {...field} 
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute right-0 top-0 h-full"
                                onClick={() => setShowPassword(!showPassword)}
                              >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </Button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirm *</FormLabel>
                          <FormControl>
                            <Input 
                              type={showPassword ? 'text' : 'password'} 
                              placeholder="••••••••" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Team Type */}
              {currentStep === 2 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-5 duration-300">
                  <div className="text-center mb-6">
                    <h2 className="text-xl font-bold">Team Category</h2>
                    <p className="text-sm text-muted-foreground">What type of team will you manage?</p>
                  </div>

                  <FormField
                    control={form.control}
                    name="team_category"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <button
                              type="button"
                              onClick={() => field.onChange('school')}
                              className={cn(
                                "p-6 rounded-xl border-2 text-left transition-all duration-200 hover:shadow-md",
                                field.value === 'school'
                                  ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                                  : "border-border hover:border-primary/50"
                              )}
                            >
                              <Building className={cn(
                                "h-10 w-10 mb-4",
                                field.value === 'school' ? "text-primary" : "text-muted-foreground"
                              )} />
                              <h3 className="font-bold text-lg mb-1">School Team</h3>
                              <p className="text-sm text-muted-foreground">
                                Primary, Secondary, or University teams with institutional backing
                              </p>
                            </button>

                            <button
                              type="button"
                              onClick={() => field.onChange('local')}
                              className={cn(
                                "p-6 rounded-xl border-2 text-left transition-all duration-200 hover:shadow-md",
                                field.value === 'local'
                                  ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                                  : "border-border hover:border-primary/50"
                              )}
                            >
                              <Users className={cn(
                                "h-10 w-10 mb-4",
                                field.value === 'local' ? "text-primary" : "text-muted-foreground"
                              )} />
                              <h3 className="font-bold text-lg mb-1">Local Team</h3>
                              <p className="text-sm text-muted-foreground">
                                Community clubs, neighborhood teams, or independent organizations
                              </p>
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}

              {/* Step 3: Backup Emails */}
              {currentStep === 3 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-5 duration-300">
                  <div className="text-center mb-6">
                    <h2 className="text-xl font-bold">Backup Emails</h2>
                    <p className="text-sm text-muted-foreground">
                      Add trusted emails for account recovery (optional but recommended)
                    </p>
                  </div>

                  <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 mb-4">
                    <p className="text-sm text-amber-700 dark:text-amber-400">
                      <strong>Important:</strong> Backup emails will need to be verified within 7 days. 
                      These contacts can help recover your account if needed.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="backup_email_1"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Backup Email 1</FormLabel>
                          <FormControl>
                            <Input 
                              type="email" 
                              placeholder="trusted.contact1@email.com" 
                              {...field} 
                            />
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
                          <FormLabel>Backup Email 2</FormLabel>
                          <FormControl>
                            <Input 
                              type="email" 
                              placeholder="trusted.contact2@email.com" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="backup_email_3"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Backup Email 3</FormLabel>
                          <FormControl>
                            <Input 
                              type="email" 
                              placeholder="trusted.contact3@email.com" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex gap-3 pt-4">
                {currentStep > 1 && (
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={handleBack}
                    className="flex-1"
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Back
                  </Button>
                )}

                {currentStep < 3 ? (
                  <Button 
                    type="button" 
                    onClick={handleNext}
                    className="flex-1"
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                ) : (
                  <Button type="submit" className="flex-1" disabled={loading}>
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <UserPlus className="h-4 w-4 mr-2" />
                        Create Account
                      </>
                    )}
                  </Button>
                )}
              </div>
            </form>
          </Form>

          <div className="mt-6 text-center">
            <p className="text-muted-foreground text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-primary hover:underline font-medium">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
};

export default Signup;
