// Database types
export interface Coach {
  id: string;
  user_id: string;
  full_name: string;
  email?: string;
  phone: string;
  whatsapp_number?: string;
  country: string;
  region?: string;
  city?: string;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: string;
  coach_id: string;
  name: string;
  logo_url?: string;
  country: string;
  region?: string;
  city?: string;
  area?: string;
  founded_year?: number;
  backup_email_1?: string;
  backup_email_2?: string;
  created_at: string;
  updated_at: string;
  coach?: Coach;
}

export interface Player {
  id: string;
  team_id?: string;
  full_name: string;
  date_of_birth: string;
  position: string;
  jersey_number?: number;
  photo_url?: string;
  country: string;
  region?: string;
  city?: string;
  height_cm?: number;
  weight_kg?: number;
  preferred_foot?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  team?: Team;
}

export type MatchStatus = 'scheduled' | 'live' | 'finished' | 'cancelled';

export interface Match {
  id: string;
  home_team_id: string;
  away_team_id: string;
  home_score: number;
  away_score: number;
  status: MatchStatus;
  match_date: string;
  venue?: string;
  country: string;
  region?: string;
  city?: string;
  competition?: string;
  current_minute: number;
  started_at?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  home_team?: Team;
  away_team?: Team;
  // New fields for time tracking
  first_half_extra_time?: number;
  second_half_extra_time?: number;
  injury_stoppages?: number[];
  weather_conditions?: string;
  half_time_notified?: boolean;
  full_time_notified?: boolean;
  is_auto_timer?: boolean;
  ended_at?: string;
}

export type EventType = 'goal' | 'penalty_goal' | 'own_goal' | 'yellow_card' | 'red_card' | 'substitution';

export interface MatchEvent {
  id: string;
  match_id: string;
  team_id: string;
  player_id?: string;
  event_type: EventType;
  minute: number;
  additional_info?: Record<string, any>;
  created_at: string;
  player?: Player;
  team?: Team;
}

export type MatchInterestStatus = 'pending' | 'accepted' | 'declined';

export interface MatchInterest {
  id: string;
  requesting_coach_id: string;
  requesting_team_id: string;
  target_team_id: string;
  proposed_date: string;
  proposed_venue?: string;
  message?: string;
  status: MatchInterestStatus;
  responded_at?: string;
  created_at: string;
  requesting_team?: Team;
  target_team?: Team;
  requesting_coach?: Coach;
}

export interface PlayerStats {
  id: string;
  player_id: string;
  season: string;
  matches_played: number;
  goals: number;
  assists: number;
  yellow_cards: number;
  red_cards: number;
  shots_on_target: number;
  shots_off_target: number;
  minutes_played: number;
  updated_at: string;
  player?: Player;
}

export interface TeamStats {
  id: string;
  team_id: string;
  season: string;
  matches_played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  clean_sheets: number;
  updated_at: string;
  team?: Team;
}

export interface LocationFilter {
  county?: string;
  constituency?: string;
  ward?: string;
}
// Auth Types
export interface AuthUser {
  id: string;
  full_name: string;
  email?: string;
  phone: string;
  whatsapp_number?: string;
  country: string;
  region?: string;
  city?: string;
  created_at: string;
  updated_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  full_name: string;
  phone: string;
  whatsapp_number?: string;
  password: string;
  country: string;
  region?: string;
  city?: string;
}

// Filter Types
export interface MatchFilters {
  status?: MatchStatus;
  date?: string;
  team?: string;
  competition?: string;
  region?: string;
  city?: string;
}

export interface PlayerFilters {
  age_group?: string;
  position?: string;
  team?: string;
  region?: string;
  city?: string;
}

export interface TeamFilters {
  region?: string;
  city?: string;
  team_type?: string;
}

export interface StatsFilters {
  season?: string;
  competition?: string;
  team?: string;
  player?: string;
}