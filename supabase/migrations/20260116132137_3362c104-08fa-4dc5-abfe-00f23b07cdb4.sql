
-- Add backup_email_3 to teams table
ALTER TABLE public.teams ADD COLUMN IF NOT EXISTS backup_email_3 TEXT;

-- Add league_id to teams for league-based filtering
ALTER TABLE public.teams ADD COLUMN IF NOT EXISTS league_id UUID;

-- Add minimum players required to teams
ALTER TABLE public.teams ADD COLUMN IF NOT EXISTS min_players_required INTEGER DEFAULT 11;

-- Match time tracking fields
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS first_half_extra_time INTEGER DEFAULT 0;
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS second_half_extra_time INTEGER DEFAULT 0;
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS injury_stoppages JSONB DEFAULT '[]';
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS weather_conditions TEXT;
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS half_time_notified BOOLEAN DEFAULT false;
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS full_time_notified BOOLEAN DEFAULT false;
ALTER TABLE public.matches ADD COLUMN IF NOT EXISTS is_auto_timer BOOLEAN DEFAULT false;

-- Create leagues table for organizing teams
CREATE TABLE IF NOT EXISTS public.leagues (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'Kenya',
  region TEXT,
  city TEXT,
  season TEXT NOT NULL DEFAULT '2024',
  start_date DATE,
  end_date DATE,
  created_by UUID REFERENCES public.coaches(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on leagues
ALTER TABLE public.leagues ENABLE ROW LEVEL SECURITY;

-- Leagues policies
CREATE POLICY "Public read leagues" ON public.leagues
  FOR SELECT USING (true);

CREATE POLICY "Coaches can create leagues" ON public.leagues
  FOR INSERT WITH CHECK (
    created_by IN (SELECT id FROM coaches WHERE user_id = auth.uid())
  );

CREATE POLICY "Coaches can update their leagues" ON public.leagues
  FOR UPDATE USING (
    created_by IN (SELECT id FROM coaches WHERE user_id = auth.uid())
  );

-- Add foreign key constraint for league_id after creating leagues table
ALTER TABLE public.teams 
ADD CONSTRAINT teams_league_id_fkey 
FOREIGN KEY (league_id) REFERENCES public.leagues(id) ON DELETE SET NULL;

-- Update backup_email_verifications to support 3 emails
ALTER TABLE public.backup_email_verifications 
DROP CONSTRAINT IF EXISTS backup_email_verifications_email_slot_check;

ALTER TABLE public.backup_email_verifications 
ADD CONSTRAINT backup_email_verifications_email_slot_check 
CHECK (email_slot IN (1, 2, 3));

-- Create deletion approval requests table
CREATE TABLE IF NOT EXISTS public.deletion_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  requested_by UUID NOT NULL REFERENCES public.coaches(id),
  target_type TEXT NOT NULL CHECK (target_type IN ('team', 'player', 'match')),
  target_id UUID NOT NULL,
  reason TEXT,
  approved_by_email_1 BOOLEAN DEFAULT false,
  approved_by_email_2 BOOLEAN DEFAULT false,
  approved_by_email_3 BOOLEAN DEFAULT false,
  approval_token_1 UUID DEFAULT gen_random_uuid(),
  approval_token_2 UUID DEFAULT gen_random_uuid(),
  approval_token_3 UUID DEFAULT gen_random_uuid(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + INTERVAL '7 days'),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'expired')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on deletion_requests
ALTER TABLE public.deletion_requests ENABLE ROW LEVEL SECURITY;

-- Deletion requests policies
CREATE POLICY "Coaches can view their deletion requests" ON public.deletion_requests
  FOR SELECT USING (
    team_id IN (
      SELECT id FROM teams WHERE coach_id IN (
        SELECT id FROM coaches WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Coaches can create deletion requests" ON public.deletion_requests
  FOR INSERT WITH CHECK (
    requested_by IN (SELECT id FROM coaches WHERE user_id = auth.uid())
  );

CREATE POLICY "Update deletion requests with valid token" ON public.deletion_requests
  FOR UPDATE USING (
    team_id IN (
      SELECT id FROM teams WHERE coach_id IN (
        SELECT id FROM coaches WHERE user_id = auth.uid()
      )
    )
  );

-- Add indexes for new tables
CREATE INDEX IF NOT EXISTS idx_leagues_country_region ON public.leagues(country, region);
CREATE INDEX IF NOT EXISTS idx_leagues_season ON public.leagues(season);
CREATE INDEX IF NOT EXISTS idx_teams_league_id ON public.teams(league_id);
CREATE INDEX IF NOT EXISTS idx_deletion_requests_team_id ON public.deletion_requests(team_id);
CREATE INDEX IF NOT EXISTS idx_deletion_requests_status ON public.deletion_requests(status);

-- Add trigger for leagues updated_at
CREATE TRIGGER update_leagues_updated_at
  BEFORE UPDATE ON public.leagues
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for deletion_requests
ALTER PUBLICATION supabase_realtime ADD TABLE public.deletion_requests;
