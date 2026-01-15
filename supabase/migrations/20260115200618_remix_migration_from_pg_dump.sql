CREATE EXTENSION IF NOT EXISTS "pg_graphql";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "plpgsql";
CREATE EXTENSION IF NOT EXISTS "supabase_vault";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";
BEGIN;

--
-- PostgreSQL database dump
--


-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.1

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--



--
-- Name: event_type; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.event_type AS ENUM (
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


--
-- Name: match_interest_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.match_interest_status AS ENUM (
    'pending',
    'accepted',
    'declined'
);


--
-- Name: match_status; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.match_status AS ENUM (
    'scheduled',
    'live',
    'finished',
    'cancelled'
);


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;


SET default_table_access_method = heap;

--
-- Name: coaches; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.coaches (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    full_name text NOT NULL,
    phone text NOT NULL,
    whatsapp_number text,
    country text DEFAULT 'Kenya'::text NOT NULL,
    region text,
    city text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: match_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.match_events (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    match_id uuid NOT NULL,
    team_id uuid NOT NULL,
    player_id uuid,
    event_type public.event_type NOT NULL,
    minute integer NOT NULL,
    additional_info jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: match_interests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.match_interests (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    requesting_coach_id uuid NOT NULL,
    requesting_team_id uuid NOT NULL,
    target_team_id uuid NOT NULL,
    proposed_date timestamp with time zone NOT NULL,
    proposed_venue text,
    message text,
    status public.match_interest_status DEFAULT 'pending'::public.match_interest_status NOT NULL,
    responded_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: matches; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.matches (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    home_team_id uuid NOT NULL,
    away_team_id uuid NOT NULL,
    home_score integer DEFAULT 0,
    away_score integer DEFAULT 0,
    status public.match_status DEFAULT 'scheduled'::public.match_status NOT NULL,
    match_date timestamp with time zone NOT NULL,
    venue text,
    country text DEFAULT 'Kenya'::text NOT NULL,
    region text,
    city text,
    competition text,
    current_minute integer DEFAULT 0,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.messages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    sender_id uuid NOT NULL,
    recipient_id uuid NOT NULL,
    content text NOT NULL,
    is_read boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: player_stats; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.player_stats (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    player_id uuid NOT NULL,
    season text DEFAULT '2024'::text NOT NULL,
    matches_played integer DEFAULT 0,
    goals integer DEFAULT 0,
    assists integer DEFAULT 0,
    yellow_cards integer DEFAULT 0,
    red_cards integer DEFAULT 0,
    shots_on_target integer DEFAULT 0,
    shots_off_target integer DEFAULT 0,
    minutes_played integer DEFAULT 0,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: players; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.players (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    team_id uuid,
    full_name text NOT NULL,
    date_of_birth date NOT NULL,
    "position" text NOT NULL,
    jersey_number integer,
    photo_url text,
    country text DEFAULT 'Kenya'::text NOT NULL,
    region text,
    city text,
    height_cm integer,
    weight_kg integer,
    preferred_foot text,
    is_active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: team_stats; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.team_stats (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    team_id uuid NOT NULL,
    season text DEFAULT '2024'::text NOT NULL,
    matches_played integer DEFAULT 0,
    wins integer DEFAULT 0,
    draws integer DEFAULT 0,
    losses integer DEFAULT 0,
    goals_for integer DEFAULT 0,
    goals_against integer DEFAULT 0,
    clean_sheets integer DEFAULT 0,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: teams; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.teams (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    coach_id uuid NOT NULL,
    name text NOT NULL,
    logo_url text,
    country text DEFAULT 'Kenya'::text NOT NULL,
    region text,
    city text,
    area text,
    founded_year integer,
    backup_email_1 text,
    backup_email_2 text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: coaches coaches_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coaches
    ADD CONSTRAINT coaches_pkey PRIMARY KEY (id);


--
-- Name: coaches coaches_user_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coaches
    ADD CONSTRAINT coaches_user_id_key UNIQUE (user_id);


--
-- Name: match_events match_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_events
    ADD CONSTRAINT match_events_pkey PRIMARY KEY (id);


--
-- Name: match_interests match_interests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_interests
    ADD CONSTRAINT match_interests_pkey PRIMARY KEY (id);


--
-- Name: matches matches_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.matches
    ADD CONSTRAINT matches_pkey PRIMARY KEY (id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id);


--
-- Name: player_stats player_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.player_stats
    ADD CONSTRAINT player_stats_pkey PRIMARY KEY (id);


--
-- Name: player_stats player_stats_player_id_season_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.player_stats
    ADD CONSTRAINT player_stats_player_id_season_key UNIQUE (player_id, season);


--
-- Name: players players_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.players
    ADD CONSTRAINT players_pkey PRIMARY KEY (id);


--
-- Name: team_stats team_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_stats
    ADD CONSTRAINT team_stats_pkey PRIMARY KEY (id);


--
-- Name: team_stats team_stats_team_id_season_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_stats
    ADD CONSTRAINT team_stats_team_id_season_key UNIQUE (team_id, season);


--
-- Name: teams teams_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.teams
    ADD CONSTRAINT teams_pkey PRIMARY KEY (id);


--
-- Name: idx_messages_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_messages_created_at ON public.messages USING btree (created_at DESC);


--
-- Name: idx_messages_recipient_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_messages_recipient_id ON public.messages USING btree (recipient_id);


--
-- Name: idx_messages_sender_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_messages_sender_id ON public.messages USING btree (sender_id);


--
-- Name: coaches update_coaches_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_coaches_updated_at BEFORE UPDATE ON public.coaches FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: matches update_matches_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_matches_updated_at BEFORE UPDATE ON public.matches FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: players update_players_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_players_updated_at BEFORE UPDATE ON public.players FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: teams update_teams_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON public.teams FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: coaches coaches_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.coaches
    ADD CONSTRAINT coaches_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: match_events match_events_match_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_events
    ADD CONSTRAINT match_events_match_id_fkey FOREIGN KEY (match_id) REFERENCES public.matches(id) ON DELETE CASCADE;


--
-- Name: match_events match_events_player_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_events
    ADD CONSTRAINT match_events_player_id_fkey FOREIGN KEY (player_id) REFERENCES public.players(id) ON DELETE SET NULL;


--
-- Name: match_events match_events_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_events
    ADD CONSTRAINT match_events_team_id_fkey FOREIGN KEY (team_id) REFERENCES public.teams(id) ON DELETE CASCADE;


--
-- Name: match_interests match_interests_requesting_coach_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_interests
    ADD CONSTRAINT match_interests_requesting_coach_id_fkey FOREIGN KEY (requesting_coach_id) REFERENCES public.coaches(id) ON DELETE CASCADE;


--
-- Name: match_interests match_interests_requesting_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_interests
    ADD CONSTRAINT match_interests_requesting_team_id_fkey FOREIGN KEY (requesting_team_id) REFERENCES public.teams(id) ON DELETE CASCADE;


--
-- Name: match_interests match_interests_target_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_interests
    ADD CONSTRAINT match_interests_target_team_id_fkey FOREIGN KEY (target_team_id) REFERENCES public.teams(id) ON DELETE CASCADE;


--
-- Name: matches matches_away_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.matches
    ADD CONSTRAINT matches_away_team_id_fkey FOREIGN KEY (away_team_id) REFERENCES public.teams(id) ON DELETE CASCADE;


--
-- Name: matches matches_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.matches
    ADD CONSTRAINT matches_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.coaches(id) ON DELETE SET NULL;


--
-- Name: matches matches_home_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.matches
    ADD CONSTRAINT matches_home_team_id_fkey FOREIGN KEY (home_team_id) REFERENCES public.teams(id) ON DELETE CASCADE;


--
-- Name: messages messages_recipient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_recipient_id_fkey FOREIGN KEY (recipient_id) REFERENCES public.coaches(id) ON DELETE CASCADE;


--
-- Name: messages messages_sender_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.messages
    ADD CONSTRAINT messages_sender_id_fkey FOREIGN KEY (sender_id) REFERENCES public.coaches(id) ON DELETE CASCADE;


--
-- Name: player_stats player_stats_player_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.player_stats
    ADD CONSTRAINT player_stats_player_id_fkey FOREIGN KEY (player_id) REFERENCES public.players(id) ON DELETE CASCADE;


--
-- Name: players players_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.players
    ADD CONSTRAINT players_team_id_fkey FOREIGN KEY (team_id) REFERENCES public.teams(id) ON DELETE SET NULL;


--
-- Name: team_stats team_stats_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_stats
    ADD CONSTRAINT team_stats_team_id_fkey FOREIGN KEY (team_id) REFERENCES public.teams(id) ON DELETE CASCADE;


--
-- Name: teams teams_coach_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.teams
    ADD CONSTRAINT teams_coach_id_fkey FOREIGN KEY (coach_id) REFERENCES public.coaches(id) ON DELETE CASCADE;


--
-- Name: match_interests Coaches can create interests; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Coaches can create interests" ON public.match_interests FOR INSERT WITH CHECK ((requesting_coach_id IN ( SELECT coaches.id
   FROM public.coaches
  WHERE (coaches.user_id = auth.uid()))));


--
-- Name: coaches Coaches can delete own row; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Coaches can delete own row" ON public.coaches FOR DELETE TO authenticated USING ((auth.uid() = user_id));


--
-- Name: coaches Coaches can insert own row; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Coaches can insert own row" ON public.coaches FOR INSERT TO authenticated WITH CHECK ((auth.uid() = user_id));


--
-- Name: match_events Coaches can manage match events for their teams; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Coaches can manage match events for their teams" ON public.match_events USING ((team_id IN ( SELECT teams.id
   FROM public.teams
  WHERE (teams.coach_id IN ( SELECT coaches.id
           FROM public.coaches
          WHERE (coaches.user_id = auth.uid()))))));


--
-- Name: matches Coaches can manage matches for their teams; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Coaches can manage matches for their teams" ON public.matches USING (((home_team_id IN ( SELECT teams.id
   FROM public.teams
  WHERE (teams.coach_id IN ( SELECT coaches.id
           FROM public.coaches
          WHERE (coaches.user_id = auth.uid()))))) OR (away_team_id IN ( SELECT teams.id
   FROM public.teams
  WHERE (teams.coach_id IN ( SELECT coaches.id
           FROM public.coaches
          WHERE (coaches.user_id = auth.uid())))))));


--
-- Name: teams Coaches can manage own teams; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Coaches can manage own teams" ON public.teams USING ((coach_id IN ( SELECT coaches.id
   FROM public.coaches
  WHERE (coaches.user_id = auth.uid()))));


--
-- Name: players Coaches can manage players on their teams; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Coaches can manage players on their teams" ON public.players USING ((team_id IN ( SELECT teams.id
   FROM public.teams
  WHERE (teams.coach_id IN ( SELECT coaches.id
           FROM public.coaches
          WHERE (coaches.user_id = auth.uid()))))));


--
-- Name: match_interests Coaches can update interests for their teams; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Coaches can update interests for their teams" ON public.match_interests FOR UPDATE USING ((target_team_id IN ( SELECT teams.id
   FROM public.teams
  WHERE (teams.coach_id IN ( SELECT coaches.id
           FROM public.coaches
          WHERE (coaches.user_id = auth.uid()))))));


--
-- Name: coaches Coaches can update own profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Coaches can update own profile" ON public.coaches FOR UPDATE USING ((auth.uid() = user_id));


--
-- Name: coaches Coaches can update own row; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Coaches can update own row" ON public.coaches FOR UPDATE TO authenticated USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));


--
-- Name: player_stats Coaches can update player stats; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Coaches can update player stats" ON public.player_stats USING ((player_id IN ( SELECT players.id
   FROM public.players
  WHERE (players.team_id IN ( SELECT teams.id
           FROM public.teams
          WHERE (teams.coach_id IN ( SELECT coaches.id
                   FROM public.coaches
                  WHERE (coaches.user_id = auth.uid()))))))));


--
-- Name: team_stats Coaches can update team stats; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Coaches can update team stats" ON public.team_stats USING ((team_id IN ( SELECT teams.id
   FROM public.teams
  WHERE (teams.coach_id IN ( SELECT coaches.id
           FROM public.coaches
          WHERE (coaches.user_id = auth.uid()))))));


--
-- Name: coaches Coaches can view own row; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Coaches can view own row" ON public.coaches FOR SELECT TO authenticated USING ((auth.uid() = user_id));


--
-- Name: match_interests Coaches can view relevant interests; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Coaches can view relevant interests" ON public.match_interests FOR SELECT USING (((requesting_coach_id IN ( SELECT coaches.id
   FROM public.coaches
  WHERE (coaches.user_id = auth.uid()))) OR (target_team_id IN ( SELECT teams.id
   FROM public.teams
  WHERE (teams.coach_id IN ( SELECT coaches.id
           FROM public.coaches
          WHERE (coaches.user_id = auth.uid())))))));


--
-- Name: coaches Public read coaches; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Public read coaches" ON public.coaches FOR SELECT USING (true);


--
-- Name: match_events Public read match events; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Public read match events" ON public.match_events FOR SELECT USING (true);


--
-- Name: matches Public read matches; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Public read matches" ON public.matches FOR SELECT USING (true);


--
-- Name: player_stats Public read player stats; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Public read player stats" ON public.player_stats FOR SELECT USING (true);


--
-- Name: players Public read players; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Public read players" ON public.players FOR SELECT USING (true);


--
-- Name: team_stats Public read team stats; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Public read team stats" ON public.team_stats FOR SELECT USING (true);


--
-- Name: teams Public read teams; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Public read teams" ON public.teams FOR SELECT USING (true);


--
-- Name: coaches Users can create their coach profile; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can create their coach profile" ON public.coaches FOR INSERT WITH CHECK ((auth.uid() = user_id));


--
-- Name: messages Users can mark messages as read; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can mark messages as read" ON public.messages FOR UPDATE USING ((recipient_id IN ( SELECT coaches.id
   FROM public.coaches
  WHERE (coaches.user_id = auth.uid()))));


--
-- Name: messages Users can read their messages; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can read their messages" ON public.messages FOR SELECT USING (((sender_id IN ( SELECT coaches.id
   FROM public.coaches
  WHERE (coaches.user_id = auth.uid()))) OR (recipient_id IN ( SELECT coaches.id
   FROM public.coaches
  WHERE (coaches.user_id = auth.uid())))));


--
-- Name: messages Users can send messages; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can send messages" ON public.messages FOR INSERT WITH CHECK ((sender_id IN ( SELECT coaches.id
   FROM public.coaches
  WHERE (coaches.user_id = auth.uid()))));


--
-- Name: coaches; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.coaches ENABLE ROW LEVEL SECURITY;

--
-- Name: match_events; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.match_events ENABLE ROW LEVEL SECURITY;

--
-- Name: match_interests; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.match_interests ENABLE ROW LEVEL SECURITY;

--
-- Name: matches; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

--
-- Name: messages; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

--
-- Name: player_stats; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.player_stats ENABLE ROW LEVEL SECURITY;

--
-- Name: players; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;

--
-- Name: team_stats; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.team_stats ENABLE ROW LEVEL SECURITY;

--
-- Name: teams; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--




COMMIT;