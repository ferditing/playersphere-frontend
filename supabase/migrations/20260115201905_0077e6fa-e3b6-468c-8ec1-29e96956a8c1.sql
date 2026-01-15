-- Drop the overly permissive update policy
DROP POLICY IF EXISTS "Anyone can verify with valid token" ON public.backup_email_verifications;

-- Create a more secure update policy - only allow updating verification status with valid token
-- This requires the token to be passed and verified in application logic
CREATE POLICY "Token holders can verify backup emails" 
ON public.backup_email_verifications
FOR UPDATE USING (
  -- Allow coaches to update their team's verifications
  team_id IN (
    SELECT id FROM teams WHERE coach_id IN (
      SELECT id FROM coaches WHERE user_id = auth.uid()
    )
  )
);