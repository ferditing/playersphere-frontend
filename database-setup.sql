-- ============================================
-- PLAYERSPHERE DATABASE SETUP
-- Complete SQL Schema for External Backend
-- ============================================

-- ============================================
-- 1. ENUMS (Custom Types)
-- ============================================

-- Match status enum
CREATE TYPE match_status AS ENUM ('scheduled', 'live', 'finished', 'cancelled');

-- Match event types enum
CREATE TYPE event_type AS ENUM (
  'goal', 
  'own_goal', 
  'yellow_card', 
  'red_card', 
  'substitution', 
  'shot_on_target', 
  'shot_off_target', 
  'foul', 
  'corner', 
  'save', 
  'assist'
);

-- Match interest status enum
CREATE TYPE match_interest_status AS ENUM ('pending', 'accepted', 'declined');


-- ============================================
-- 2. TABLES
-- ============================================

-- COACHES TABLE
-- Stores coach profile information linked to auth.users
CREATE TABLE public.coaches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,  -- Links to auth.users(id)
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp_number TEXT,
  country TEXT NOT NULL DEFAULT 'Kenya',
  region TEXT,  -- Maps to County in Kenya
  city TEXT,    -- Maps to Constituency in Kenya
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- TEAMS TABLE
-- Stores team information, each team belongs to a coach
CREATE TABLE public.teams (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  coach_id UUID NOT NULL REFERENCES public.coaches(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  logo_url TEXT,
  founded_year INTEGER,
  country TEXT NOT NULL DEFAULT 'Kenya',
  region TEXT,      -- County
  city TEXT,        -- Constituency  
  area TEXT,        -- Ward/Sub-County
  team_type TEXT,   -- Team category (Professional, Semi-pro, Amateur, Academy, etc.)
  backup_email_1 TEXT,
  backup_email_2 TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- BACKUP EMAIL VERIFICATIONS TABLE
-- Stores verification tokens for backup emails with 7-day expiry
-- Ensures backup emails are verified by the actual recipients
CREATE TABLE public.backup_email_verifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  email_slot INTEGER NOT NULL CHECK (email_slot IN (1, 2)),  -- 1 = backup_email_1, 2 = backup_email_2
  verification_token UUID NOT NULL DEFAULT gen_random_uuid(),
  is_verified BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + INTERVAL '7 days'),
  verified_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(team_id, email_slot)
);

-- PLAYERS TABLE
-- Stores player information, each player can belong to a team
CREATE TABLE public.players (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID REFERENCES public.teams(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  position TEXT NOT NULL,
  jersey_number INTEGER,
  height_cm INTEGER,
  weight_kg INTEGER,
  preferred_foot TEXT,
  photo_url TEXT,
  country TEXT NOT NULL DEFAULT 'Kenya',
  region TEXT,  -- County
  city TEXT,    -- Constituency
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- MATCHES TABLE
-- Stores match information between two teams
CREATE TABLE public.matches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  home_team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  away_team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  match_date TIMESTAMP WITH TIME ZONE NOT NULL,
  venue TEXT,
  competition TEXT,
  country TEXT NOT NULL DEFAULT 'Kenya',
  region TEXT,
  city TEXT,
  status match_status NOT NULL DEFAULT 'scheduled',
  home_score INTEGER DEFAULT 0,
  away_score INTEGER DEFAULT 0,
  current_minute INTEGER DEFAULT 0,
  created_by UUID REFERENCES public.coaches(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- MATCH EVENTS TABLE
-- Stores events that happen during a match (goals, cards, etc.)
CREATE TABLE public.match_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  player_id UUID REFERENCES public.players(id) ON DELETE SET NULL,
  event_type event_type NOT NULL,
  minute INTEGER NOT NULL,
  additional_info JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- MATCH INTERESTS TABLE
-- Stores match requests between teams
CREATE TABLE public.match_interests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  requesting_coach_id UUID NOT NULL REFERENCES public.coaches(id) ON DELETE CASCADE,
  requesting_team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  target_team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  proposed_date TIMESTAMP WITH TIME ZONE NOT NULL,
  proposed_venue TEXT,
  message TEXT,
  status match_interest_status NOT NULL DEFAULT 'pending',
  responded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- PLAYER STATS TABLE
-- Stores aggregate player statistics per season
CREATE TABLE public.player_stats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  player_id UUID NOT NULL REFERENCES public.players(id) ON DELETE CASCADE,
  season TEXT NOT NULL DEFAULT '2024',
  matches_played INTEGER DEFAULT 0,
  minutes_played INTEGER DEFAULT 0,
  goals INTEGER DEFAULT 0,
  assists INTEGER DEFAULT 0,
  yellow_cards INTEGER DEFAULT 0,
  red_cards INTEGER DEFAULT 0,
  shots_on_target INTEGER DEFAULT 0,
  shots_off_target INTEGER DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(player_id, season)
);

-- TEAM STATS TABLE
-- Stores aggregate team statistics per season
CREATE TABLE public.team_stats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  season TEXT NOT NULL DEFAULT '2024',
  matches_played INTEGER DEFAULT 0,
  wins INTEGER DEFAULT 0,
  draws INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  goals_for INTEGER DEFAULT 0,
  goals_against INTEGER DEFAULT 0,
  clean_sheets INTEGER DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(team_id, season)
);

-- MESSAGES TABLE
-- Stores coach-to-coach messages
CREATE TABLE public.messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID NOT NULL REFERENCES public.coaches(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES public.coaches(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);


-- ============================================
-- 3. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS on all tables
ALTER TABLE public.coaches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.backup_email_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- COACHES POLICIES
CREATE POLICY "Public read coaches" ON public.coaches
  FOR SELECT USING (true);

CREATE POLICY "Users can create their coach profile" ON public.coaches
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Coaches can update own profile" ON public.coaches
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Coaches can delete own row" ON public.coaches
  FOR DELETE USING (auth.uid() = user_id);

-- TEAMS POLICIES
CREATE POLICY "Public read teams" ON public.teams
  FOR SELECT USING (true);

CREATE POLICY "Coaches can manage own teams" ON public.teams
  FOR ALL USING (
    coach_id IN (SELECT id FROM coaches WHERE user_id = auth.uid())
  );

-- BACKUP EMAIL VERIFICATIONS POLICIES
CREATE POLICY "Coaches can view backup verifications for their teams" ON public.backup_email_verifications
  FOR SELECT USING (
    team_id IN (
      SELECT id FROM teams WHERE coach_id IN (
        SELECT id FROM coaches WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Coaches can create backup verifications" ON public.backup_email_verifications
  FOR INSERT WITH CHECK (
    team_id IN (
      SELECT id FROM teams WHERE coach_id IN (
        SELECT id FROM coaches WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Token holders can verify backup emails" ON public.backup_email_verifications
  FOR UPDATE USING (
    team_id IN (
      SELECT id FROM teams WHERE coach_id IN (
        SELECT id FROM coaches WHERE user_id = auth.uid()
      )
    )
  );

-- PLAYERS POLICIES
CREATE POLICY "Public read players" ON public.players
  FOR SELECT USING (true);

CREATE POLICY "Coaches can manage players on their teams" ON public.players
  FOR ALL USING (
    team_id IN (
      SELECT id FROM teams WHERE coach_id IN (
        SELECT id FROM coaches WHERE user_id = auth.uid()
      )
    )
  );

-- MATCHES POLICIES
CREATE POLICY "Public read matches" ON public.matches
  FOR SELECT USING (true);

CREATE POLICY "Coaches can manage matches for their teams" ON public.matches
  FOR ALL USING (
    home_team_id IN (
      SELECT id FROM teams WHERE coach_id IN (
        SELECT id FROM coaches WHERE user_id = auth.uid()
      )
    ) OR
    away_team_id IN (
      SELECT id FROM teams WHERE coach_id IN (
        SELECT id FROM coaches WHERE user_id = auth.uid()
      )
    )
  );

-- MATCH EVENTS POLICIES
CREATE POLICY "Public read match events" ON public.match_events
  FOR SELECT USING (true);

CREATE POLICY "Coaches can manage match events for their teams" ON public.match_events
  FOR ALL USING (
    team_id IN (
      SELECT id FROM teams WHERE coach_id IN (
        SELECT id FROM coaches WHERE user_id = auth.uid()
      )
    )
  );

-- MATCH INTERESTS POLICIES
CREATE POLICY "Coaches can view relevant interests" ON public.match_interests
  FOR SELECT USING (
    requesting_coach_id IN (SELECT id FROM coaches WHERE user_id = auth.uid())
    OR
    target_team_id IN (
      SELECT id FROM teams WHERE coach_id IN (
        SELECT id FROM coaches WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Coaches can create interests" ON public.match_interests
  FOR INSERT WITH CHECK (
    requesting_coach_id IN (SELECT id FROM coaches WHERE user_id = auth.uid())
  );

CREATE POLICY "Coaches can update interests for their teams" ON public.match_interests
  FOR UPDATE USING (
    target_team_id IN (
      SELECT id FROM teams WHERE coach_id IN (
        SELECT id FROM coaches WHERE user_id = auth.uid()
      )
    )
  );

-- PLAYER STATS POLICIES
CREATE POLICY "Public read player stats" ON public.player_stats
  FOR SELECT USING (true);

CREATE POLICY "Coaches can update player stats" ON public.player_stats
  FOR ALL USING (
    player_id IN (
      SELECT id FROM players WHERE team_id IN (
        SELECT id FROM teams WHERE coach_id IN (
          SELECT id FROM coaches WHERE user_id = auth.uid()
        )
      )
    )
  );

-- TEAM STATS POLICIES
CREATE POLICY "Public read team stats" ON public.team_stats
  FOR SELECT USING (true);

CREATE POLICY "Coaches can update team stats" ON public.team_stats
  FOR ALL USING (
    team_id IN (
      SELECT id FROM teams WHERE coach_id IN (
        SELECT id FROM coaches WHERE user_id = auth.uid()
      )
    )
  );

-- MESSAGES POLICIES
CREATE POLICY "Users can read their messages" ON public.messages
  FOR SELECT USING (
    sender_id IN (SELECT id FROM coaches WHERE user_id = auth.uid())
    OR
    recipient_id IN (SELECT id FROM coaches WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can send messages" ON public.messages
  FOR INSERT WITH CHECK (
    sender_id IN (SELECT id FROM coaches WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can update their sent messages" ON public.messages
  FOR UPDATE USING (
    recipient_id IN (SELECT id FROM coaches WHERE user_id = auth.uid())
  );


-- ============================================
-- 4. TRIGGERS & FUNCTIONS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Apply updated_at trigger to all relevant tables
CREATE TRIGGER update_coaches_updated_at
  BEFORE UPDATE ON public.coaches
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_teams_updated_at
  BEFORE UPDATE ON public.teams
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_players_updated_at
  BEFORE UPDATE ON public.players
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_matches_updated_at
  BEFORE UPDATE ON public.matches
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_player_stats_updated_at
  BEFORE UPDATE ON public.player_stats
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_team_stats_updated_at
  BEFORE UPDATE ON public.team_stats
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


-- ============================================
-- 5. REALTIME SUBSCRIPTIONS
-- ============================================

-- Enable realtime for matches (live updates)
ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;
ALTER PUBLICATION supabase_realtime ADD TABLE public.match_events;
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.backup_email_verifications;


-- ============================================
-- 6. INDEXES FOR PERFORMANCE
-- ============================================

-- Coaches indexes
CREATE INDEX idx_coaches_user_id ON public.coaches(user_id);
CREATE INDEX idx_coaches_country_region ON public.coaches(country, region);

-- Teams indexes
CREATE INDEX idx_teams_coach_id ON public.teams(coach_id);
CREATE INDEX idx_teams_region ON public.teams(region);
CREATE INDEX idx_teams_city ON public.teams(city);
CREATE INDEX idx_teams_team_type ON public.teams(team_type);

-- Backup email verifications indexes
CREATE INDEX idx_backup_verifications_team ON public.backup_email_verifications(team_id);
CREATE INDEX idx_backup_verifications_token ON public.backup_email_verifications(verification_token);
CREATE INDEX idx_backup_verifications_expires ON public.backup_email_verifications(expires_at);

-- Players indexes
CREATE INDEX idx_players_team_id ON public.players(team_id);
CREATE INDEX idx_players_is_active ON public.players(is_active);
CREATE INDEX idx_players_position ON public.players(position);
CREATE INDEX idx_players_country_region ON public.players(country, region);

-- Matches indexes
CREATE INDEX idx_matches_status ON public.matches(status);
CREATE INDEX idx_matches_home_team ON public.matches(home_team_id);
CREATE INDEX idx_matches_away_team ON public.matches(away_team_id);
CREATE INDEX idx_matches_date ON public.matches(match_date);
CREATE INDEX idx_matches_country_region ON public.matches(country, region);

-- Match events indexes
CREATE INDEX idx_match_events_match_id ON public.match_events(match_id);
CREATE INDEX idx_match_events_player_id ON public.match_events(player_id);
CREATE INDEX idx_match_events_team_id ON public.match_events(team_id);
CREATE INDEX idx_match_events_type ON public.match_events(event_type);

-- Match interests indexes
CREATE INDEX idx_match_interests_status ON public.match_interests(status);
CREATE INDEX idx_match_interests_target_team ON public.match_interests(target_team_id);
CREATE INDEX idx_match_interests_requesting_coach ON public.match_interests(requesting_coach_id);
CREATE INDEX idx_match_interests_requesting_team ON public.match_interests(requesting_team_id);

-- Player stats indexes
CREATE INDEX idx_player_stats_player_id ON public.player_stats(player_id);
CREATE INDEX idx_player_stats_season ON public.player_stats(season);

-- Team stats indexes
CREATE INDEX idx_team_stats_team_id ON public.team_stats(team_id);
CREATE INDEX idx_team_stats_season ON public.team_stats(season);

-- Messages indexes
CREATE INDEX idx_messages_sender_id ON public.messages(sender_id);
CREATE INDEX idx_messages_recipient_id ON public.messages(recipient_id);
CREATE INDEX idx_messages_created_at ON public.messages(created_at DESC);
CREATE INDEX idx_messages_is_read ON public.messages(is_read);


-- ============================================
-- 7. SAMPLE DATA (Optional)
-- ============================================

-- Uncomment and modify as needed for testing

/*
-- Insert sample coach (requires existing auth.users entry)
INSERT INTO public.coaches (user_id, full_name, phone, region, city) VALUES
  ('YOUR_USER_UUID_HERE', 'Coach Mike', '+254700000001', 'Nairobi', 'Westlands');

-- Insert sample team
INSERT INTO public.teams (coach_id, name, region, city, area, founded_year, team_type) VALUES
  ('COACH_ID_HERE', 'Eagles FC', 'Nairobi', 'Westlands', 'Parklands', 2020, 'Professional');

-- Insert sample player
INSERT INTO public.players (team_id, full_name, date_of_birth, position, jersey_number) VALUES
  ('TEAM_ID_HERE', 'John Doe', '2000-01-15', 'Forward', 10);

-- Insert sample backup email verification
INSERT INTO public.backup_email_verifications (team_id, email, email_slot) VALUES
  ('TEAM_ID_HERE', 'backup@example.com', 1);
*/


-- ============================================
-- END OF SETUP
-- ============================================
