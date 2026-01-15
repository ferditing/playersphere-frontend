-- Backup Email Verification Table
-- Stores verification tokens for backup emails with 7-day expiry
CREATE TABLE public.backup_email_verifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  email_slot INTEGER NOT NULL CHECK (email_slot IN (1, 2)),
  verification_token UUID NOT NULL DEFAULT gen_random_uuid(),
  is_verified BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + INTERVAL '7 days'),
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(team_id, email_slot)
);

-- Enable RLS
ALTER TABLE public.backup_email_verifications ENABLE ROW LEVEL SECURITY;

-- Coaches can view verifications for their teams
CREATE POLICY "Coaches can view backup verifications for their teams" 
ON public.backup_email_verifications
FOR SELECT USING (
  team_id IN (
    SELECT id FROM teams WHERE coach_id IN (
      SELECT id FROM coaches WHERE user_id = auth.uid()
    )
  )
);

-- Coaches can create verification requests for their teams
CREATE POLICY "Coaches can create backup verifications" 
ON public.backup_email_verifications
FOR INSERT WITH CHECK (
  team_id IN (
    SELECT id FROM teams WHERE coach_id IN (
      SELECT id FROM coaches WHERE user_id = auth.uid()
    )
  )
);

-- Anyone can verify (with token) - for email verification links
CREATE POLICY "Anyone can verify with valid token" 
ON public.backup_email_verifications
FOR UPDATE USING (true);

-- Add team_type column to teams table
ALTER TABLE public.teams ADD COLUMN IF NOT EXISTS team_type TEXT;

-- Indexes for performance
CREATE INDEX idx_backup_verifications_team ON public.backup_email_verifications(team_id);
CREATE INDEX idx_backup_verifications_token ON public.backup_email_verifications(verification_token);
CREATE INDEX idx_backup_verifications_expires ON public.backup_email_verifications(expires_at);

-- Enable realtime for verification updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.backup_email_verifications;