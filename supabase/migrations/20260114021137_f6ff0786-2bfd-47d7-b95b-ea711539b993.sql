-- Ensure RLS + policies for coaches so newly signed-up coaches can insert their own row
ALTER TABLE public.coaches ENABLE ROW LEVEL SECURITY;

-- Drop old policies if they exist (safe re-run)
DROP POLICY IF EXISTS "Coaches can view own row" ON public.coaches;
DROP POLICY IF EXISTS "Coaches can insert own row" ON public.coaches;
DROP POLICY IF EXISTS "Coaches can update own row" ON public.coaches;
DROP POLICY IF EXISTS "Coaches can delete own row" ON public.coaches;

-- Select
CREATE POLICY "Coaches can view own row"
ON public.coaches
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Insert
CREATE POLICY "Coaches can insert own row"
ON public.coaches
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Update
CREATE POLICY "Coaches can update own row"
ON public.coaches
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Delete
CREATE POLICY "Coaches can delete own row"
ON public.coaches
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
