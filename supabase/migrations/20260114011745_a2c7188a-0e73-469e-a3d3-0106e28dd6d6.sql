-- Create enum types
CREATE TYPE public.match_status AS ENUM ('scheduled', 'live', 'finished', 'cancelled');
CREATE TYPE public.event_type AS ENUM ('goal', 'own_goal', 'yellow_card', 'red_card', 'substitution', 'shot_on_target', 'shot_off_target', 'foul', 'corner', 'save', 'assist');
CREATE TYPE public.match_interest_status AS ENUM ('pending', 'accepted', 'declined');

-- Coaches table (extends auth.users)
CREATE TABLE public.coaches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp_number TEXT,
  country TEXT NOT NULL DEFAULT 'Kenya',
  region TEXT,
  city TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Teams table
CREATE TABLE public.teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id UUID REFERENCES public.coaches(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  logo_url TEXT,
  country TEXT NOT NULL DEFAULT 'Kenya',
  region TEXT,
  city TEXT,
  area TEXT,
  founded_year INTEGER,
  backup_email_1 TEXT,
  backup_email_2 TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Players table
CREATE TABLE public.players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  position TEXT NOT NULL,
  jersey_number INTEGER,
  photo_url TEXT,
  country TEXT NOT NULL DEFAULT 'Kenya',
  region TEXT,
  city TEXT,
  height_cm INTEGER,
  weight_kg INTEGER,
  preferred_foot TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Matches table
CREATE TABLE public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  home_team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL,
  away_team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL,
  home_score INTEGER DEFAULT 0,
  away_score INTEGER DEFAULT 0,
  status match_status NOT NULL DEFAULT 'scheduled',
  match_date TIMESTAMPTZ NOT NULL,
  venue TEXT,
  country TEXT NOT NULL DEFAULT 'Kenya',
  region TEXT,
  city TEXT,
  competition TEXT,
  current_minute INTEGER DEFAULT 0,
  created_by UUID REFERENCES public.coaches(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Match events table (goals, cards, substitutions, etc.)
CREATE TABLE public.match_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID REFERENCES public.matches(id) ON DELETE CASCADE NOT NULL,
  team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL,
  player_id UUID REFERENCES public.players(id) ON DELETE SET NULL,
  event_type event_type NOT NULL,
  minute INTEGER NOT NULL,
  additional_info JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Match interest requests (coach-to-coach)
CREATE TABLE public.match_interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requesting_coach_id UUID REFERENCES public.coaches(id) ON DELETE CASCADE NOT NULL,
  requesting_team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL,
  target_team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL,
  proposed_date TIMESTAMPTZ NOT NULL,
  proposed_venue TEXT,
  message TEXT,
  status match_interest_status NOT NULL DEFAULT 'pending',
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Player statistics (aggregated)
CREATE TABLE public.player_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID REFERENCES public.players(id) ON DELETE CASCADE NOT NULL,
  season TEXT NOT NULL DEFAULT '2024',
  matches_played INTEGER DEFAULT 0,
  goals INTEGER DEFAULT 0,
  assists INTEGER DEFAULT 0,
  yellow_cards INTEGER DEFAULT 0,
  red_cards INTEGER DEFAULT 0,
  shots_on_target INTEGER DEFAULT 0,
  shots_off_target INTEGER DEFAULT 0,
  minutes_played INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(player_id, season)
);

-- Team statistics (aggregated)
CREATE TABLE public.team_stats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_id UUID REFERENCES public.teams(id) ON DELETE CASCADE NOT NULL,
  season TEXT NOT NULL DEFAULT '2024',
  matches_played INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  draws INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  goals_for INTEGER DEFAULT 0,
  goals_against INTEGER DEFAULT 0,
  clean_sheets INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(team_id, season)
);

-- Enable RLS
ALTER TABLE public.coaches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_stats ENABLE ROW LEVEL SECURITY;

-- Coaches policies
CREATE POLICY "Public read coaches" ON public.coaches FOR SELECT USING (true);
CREATE POLICY "Coaches can update own profile" ON public.coaches FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can create their coach profile" ON public.coaches FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Teams policies
CREATE POLICY "Public read teams" ON public.teams FOR SELECT USING (true);
CREATE POLICY "Coaches can manage own teams" ON public.teams FOR ALL USING (
  coach_id IN (SELECT id FROM public.coaches WHERE user_id = auth.uid())
);

-- Players policies
CREATE POLICY "Public read players" ON public.players FOR SELECT USING (true);
CREATE POLICY "Coaches can manage players on their teams" ON public.players FOR ALL USING (
  team_id IN (SELECT id FROM public.teams WHERE coach_id IN (SELECT id FROM public.coaches WHERE user_id = auth.uid()))
);

-- Matches policies
CREATE POLICY "Public read matches" ON public.matches FOR SELECT USING (true);
CREATE POLICY "Coaches can manage matches for their teams" ON public.matches FOR ALL USING (
  home_team_id IN (SELECT id FROM public.teams WHERE coach_id IN (SELECT id FROM public.coaches WHERE user_id = auth.uid()))
  OR away_team_id IN (SELECT id FROM public.teams WHERE coach_id IN (SELECT id FROM public.coaches WHERE user_id = auth.uid()))
);

-- Match events policies
CREATE POLICY "Public read match events" ON public.match_events FOR SELECT USING (true);
CREATE POLICY "Coaches can manage match events for their teams" ON public.match_events FOR ALL USING (
  team_id IN (SELECT id FROM public.teams WHERE coach_id IN (SELECT id FROM public.coaches WHERE user_id = auth.uid()))
);

-- Match interests policies
CREATE POLICY "Coaches can view relevant interests" ON public.match_interests FOR SELECT USING (
  requesting_coach_id IN (SELECT id FROM public.coaches WHERE user_id = auth.uid())
  OR target_team_id IN (SELECT id FROM public.teams WHERE coach_id IN (SELECT id FROM public.coaches WHERE user_id = auth.uid()))
);
CREATE POLICY "Coaches can create interests" ON public.match_interests FOR INSERT WITH CHECK (
  requesting_coach_id IN (SELECT id FROM public.coaches WHERE user_id = auth.uid())
);
CREATE POLICY "Coaches can update interests for their teams" ON public.match_interests FOR UPDATE USING (
  target_team_id IN (SELECT id FROM public.teams WHERE coach_id IN (SELECT id FROM public.coaches WHERE user_id = auth.uid()))
);

-- Stats policies (public read)
CREATE POLICY "Public read player stats" ON public.player_stats FOR SELECT USING (true);
CREATE POLICY "Coaches can update player stats" ON public.player_stats FOR ALL USING (
  player_id IN (SELECT id FROM public.players WHERE team_id IN (SELECT id FROM public.teams WHERE coach_id IN (SELECT id FROM public.coaches WHERE user_id = auth.uid())))
);

CREATE POLICY "Public read team stats" ON public.team_stats FOR SELECT USING (true);
CREATE POLICY "Coaches can update team stats" ON public.team_stats FOR ALL USING (
  team_id IN (SELECT id FROM public.teams WHERE coach_id IN (SELECT id FROM public.coaches WHERE user_id = auth.uid()))
);

-- Enable realtime for matches
ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;
ALTER PUBLICATION supabase_realtime ADD TABLE public.match_events;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers
CREATE TRIGGER update_coaches_updated_at BEFORE UPDATE ON public.coaches FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON public.teams FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_players_updated_at BEFORE UPDATE ON public.players FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON public.matches FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();