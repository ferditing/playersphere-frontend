export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      backup_email_verifications: {
        Row: {
          created_at: string
          email: string
          email_slot: number
          expires_at: string
          id: string
          is_verified: boolean
          team_id: string
          verification_token: string
          verified_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          email_slot: number
          expires_at?: string
          id?: string
          is_verified?: boolean
          team_id: string
          verification_token?: string
          verified_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          email_slot?: number
          expires_at?: string
          id?: string
          is_verified?: boolean
          team_id?: string
          verification_token?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "backup_email_verifications_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      coaches: {
        Row: {
          city: string | null
          country: string
          created_at: string
          full_name: string
          id: string
          phone: string
          region: string | null
          updated_at: string
          user_id: string
          whatsapp_number: string | null
        }
        Insert: {
          city?: string | null
          country?: string
          created_at?: string
          full_name: string
          id?: string
          phone: string
          region?: string | null
          updated_at?: string
          user_id: string
          whatsapp_number?: string | null
        }
        Update: {
          city?: string | null
          country?: string
          created_at?: string
          full_name?: string
          id?: string
          phone?: string
          region?: string | null
          updated_at?: string
          user_id?: string
          whatsapp_number?: string | null
        }
        Relationships: []
      }
      deletion_requests: {
        Row: {
          approval_token_1: string | null
          approval_token_2: string | null
          approval_token_3: string | null
          approved_by_email_1: boolean | null
          approved_by_email_2: boolean | null
          approved_by_email_3: boolean | null
          created_at: string
          expires_at: string
          id: string
          reason: string | null
          requested_by: string
          status: string
          target_id: string
          target_type: string
          team_id: string
        }
        Insert: {
          approval_token_1?: string | null
          approval_token_2?: string | null
          approval_token_3?: string | null
          approved_by_email_1?: boolean | null
          approved_by_email_2?: boolean | null
          approved_by_email_3?: boolean | null
          created_at?: string
          expires_at?: string
          id?: string
          reason?: string | null
          requested_by: string
          status?: string
          target_id: string
          target_type: string
          team_id: string
        }
        Update: {
          approval_token_1?: string | null
          approval_token_2?: string | null
          approval_token_3?: string | null
          approved_by_email_1?: boolean | null
          approved_by_email_2?: boolean | null
          approved_by_email_3?: boolean | null
          created_at?: string
          expires_at?: string
          id?: string
          reason?: string | null
          requested_by?: string
          status?: string
          target_id?: string
          target_type?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deletion_requests_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deletion_requests_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      leagues: {
        Row: {
          city: string | null
          country: string
          created_at: string
          created_by: string | null
          end_date: string | null
          id: string
          name: string
          region: string | null
          season: string
          start_date: string | null
          updated_at: string
        }
        Insert: {
          city?: string | null
          country?: string
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          id?: string
          name: string
          region?: string | null
          season?: string
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          city?: string | null
          country?: string
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          id?: string
          name?: string
          region?: string | null
          season?: string
          start_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "leagues_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      match_events: {
        Row: {
          additional_info: Json | null
          created_at: string
          event_type: Database["public"]["Enums"]["event_type"]
          id: string
          match_id: string
          minute: number
          player_id: string | null
          team_id: string
        }
        Insert: {
          additional_info?: Json | null
          created_at?: string
          event_type: Database["public"]["Enums"]["event_type"]
          id?: string
          match_id: string
          minute: number
          player_id?: string | null
          team_id: string
        }
        Update: {
          additional_info?: Json | null
          created_at?: string
          event_type?: Database["public"]["Enums"]["event_type"]
          id?: string
          match_id?: string
          minute?: number
          player_id?: string | null
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_events_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_events_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_events_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      match_interests: {
        Row: {
          created_at: string
          id: string
          message: string | null
          proposed_date: string
          proposed_venue: string | null
          requesting_coach_id: string
          requesting_team_id: string
          responded_at: string | null
          status: Database["public"]["Enums"]["match_interest_status"]
          target_team_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          proposed_date: string
          proposed_venue?: string | null
          requesting_coach_id: string
          requesting_team_id: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["match_interest_status"]
          target_team_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          proposed_date?: string
          proposed_venue?: string | null
          requesting_coach_id?: string
          requesting_team_id?: string
          responded_at?: string | null
          status?: Database["public"]["Enums"]["match_interest_status"]
          target_team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "match_interests_requesting_coach_id_fkey"
            columns: ["requesting_coach_id"]
            isOneToOne: false
            referencedRelation: "coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_interests_requesting_team_id_fkey"
            columns: ["requesting_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "match_interests_target_team_id_fkey"
            columns: ["target_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          away_score: number | null
          away_team_id: string
          city: string | null
          competition: string | null
          country: string
          created_at: string
          created_by: string | null
          current_minute: number | null
          first_half_extra_time: number | null
          full_time_notified: boolean | null
          half_time_notified: boolean | null
          home_score: number | null
          home_team_id: string
          id: string
          injury_stoppages: Json | null
          is_auto_timer: boolean | null
          match_date: string
          region: string | null
          second_half_extra_time: number | null
          status: Database["public"]["Enums"]["match_status"]
          updated_at: string
          venue: string | null
          weather_conditions: string | null
        }
        Insert: {
          away_score?: number | null
          away_team_id: string
          city?: string | null
          competition?: string | null
          country?: string
          created_at?: string
          created_by?: string | null
          current_minute?: number | null
          first_half_extra_time?: number | null
          full_time_notified?: boolean | null
          half_time_notified?: boolean | null
          home_score?: number | null
          home_team_id: string
          id?: string
          injury_stoppages?: Json | null
          is_auto_timer?: boolean | null
          match_date: string
          region?: string | null
          second_half_extra_time?: number | null
          status?: Database["public"]["Enums"]["match_status"]
          updated_at?: string
          venue?: string | null
          weather_conditions?: string | null
        }
        Update: {
          away_score?: number | null
          away_team_id?: string
          city?: string | null
          competition?: string | null
          country?: string
          created_at?: string
          created_by?: string | null
          current_minute?: number | null
          first_half_extra_time?: number | null
          full_time_notified?: boolean | null
          half_time_notified?: boolean | null
          home_score?: number | null
          home_team_id?: string
          id?: string
          injury_stoppages?: Json | null
          is_auto_timer?: boolean | null
          match_date?: string
          region?: string | null
          second_half_extra_time?: number | null
          status?: Database["public"]["Enums"]["match_status"]
          updated_at?: string
          venue?: string | null
          weather_conditions?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "matches_away_team_id_fkey"
            columns: ["away_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matches_home_team_id_fkey"
            columns: ["home_team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          created_at: string
          id: string
          is_read: boolean | null
          recipient_id: string
          sender_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          recipient_id: string
          sender_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_read?: boolean | null
          recipient_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "coaches"
            referencedColumns: ["id"]
          },
        ]
      }
      player_stats: {
        Row: {
          assists: number | null
          goals: number | null
          id: string
          matches_played: number | null
          minutes_played: number | null
          player_id: string
          red_cards: number | null
          season: string
          shots_off_target: number | null
          shots_on_target: number | null
          updated_at: string
          yellow_cards: number | null
        }
        Insert: {
          assists?: number | null
          goals?: number | null
          id?: string
          matches_played?: number | null
          minutes_played?: number | null
          player_id: string
          red_cards?: number | null
          season?: string
          shots_off_target?: number | null
          shots_on_target?: number | null
          updated_at?: string
          yellow_cards?: number | null
        }
        Update: {
          assists?: number | null
          goals?: number | null
          id?: string
          matches_played?: number | null
          minutes_played?: number | null
          player_id?: string
          red_cards?: number | null
          season?: string
          shots_off_target?: number | null
          shots_on_target?: number | null
          updated_at?: string
          yellow_cards?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "player_stats_player_id_fkey"
            columns: ["player_id"]
            isOneToOne: false
            referencedRelation: "players"
            referencedColumns: ["id"]
          },
        ]
      }
      players: {
        Row: {
          city: string | null
          country: string
          created_at: string
          date_of_birth: string
          full_name: string
          height_cm: number | null
          id: string
          is_active: boolean | null
          jersey_number: number | null
          photo_url: string | null
          position: string
          preferred_foot: string | null
          region: string | null
          team_id: string | null
          updated_at: string
          weight_kg: number | null
        }
        Insert: {
          city?: string | null
          country?: string
          created_at?: string
          date_of_birth: string
          full_name: string
          height_cm?: number | null
          id?: string
          is_active?: boolean | null
          jersey_number?: number | null
          photo_url?: string | null
          position: string
          preferred_foot?: string | null
          region?: string | null
          team_id?: string | null
          updated_at?: string
          weight_kg?: number | null
        }
        Update: {
          city?: string | null
          country?: string
          created_at?: string
          date_of_birth?: string
          full_name?: string
          height_cm?: number | null
          id?: string
          is_active?: boolean | null
          jersey_number?: number | null
          photo_url?: string | null
          position?: string
          preferred_foot?: string | null
          region?: string | null
          team_id?: string | null
          updated_at?: string
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "players_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_stats: {
        Row: {
          clean_sheets: number | null
          draws: number | null
          goals_against: number | null
          goals_for: number | null
          id: string
          losses: number | null
          matches_played: number | null
          season: string
          team_id: string
          updated_at: string
          wins: number | null
        }
        Insert: {
          clean_sheets?: number | null
          draws?: number | null
          goals_against?: number | null
          goals_for?: number | null
          id?: string
          losses?: number | null
          matches_played?: number | null
          season?: string
          team_id: string
          updated_at?: string
          wins?: number | null
        }
        Update: {
          clean_sheets?: number | null
          draws?: number | null
          goals_against?: number | null
          goals_for?: number | null
          id?: string
          losses?: number | null
          matches_played?: number | null
          season?: string
          team_id?: string
          updated_at?: string
          wins?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "team_stats_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          area: string | null
          backup_email_1: string | null
          backup_email_2: string | null
          backup_email_3: string | null
          city: string | null
          coach_id: string
          country: string
          created_at: string
          founded_year: number | null
          id: string
          league_id: string | null
          logo_url: string | null
          min_players_required: number | null
          name: string
          region: string | null
          team_type: string | null
          updated_at: string
        }
        Insert: {
          area?: string | null
          backup_email_1?: string | null
          backup_email_2?: string | null
          backup_email_3?: string | null
          city?: string | null
          coach_id: string
          country?: string
          created_at?: string
          founded_year?: number | null
          id?: string
          league_id?: string | null
          logo_url?: string | null
          min_players_required?: number | null
          name: string
          region?: string | null
          team_type?: string | null
          updated_at?: string
        }
        Update: {
          area?: string | null
          backup_email_1?: string | null
          backup_email_2?: string | null
          backup_email_3?: string | null
          city?: string | null
          coach_id?: string
          country?: string
          created_at?: string
          founded_year?: number | null
          id?: string
          league_id?: string | null
          logo_url?: string | null
          min_players_required?: number | null
          name?: string
          region?: string | null
          team_type?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "teams_coach_id_fkey"
            columns: ["coach_id"]
            isOneToOne: false
            referencedRelation: "coaches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teams_league_id_fkey"
            columns: ["league_id"]
            isOneToOne: false
            referencedRelation: "leagues"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      event_type:
        | "goal"
        | "own_goal"
        | "yellow_card"
        | "red_card"
        | "substitution"
        | "shot_on_target"
        | "shot_off_target"
        | "foul"
        | "corner"
        | "save"
        | "assist"
      match_interest_status: "pending" | "accepted" | "declined"
      match_status: "scheduled" | "live" | "finished" | "cancelled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      event_type: [
        "goal",
        "own_goal",
        "yellow_card",
        "red_card",
        "substitution",
        "shot_on_target",
        "shot_off_target",
        "foul",
        "corner",
        "save",
        "assist",
      ],
      match_interest_status: ["pending", "accepted", "declined"],
      match_status: ["scheduled", "live", "finished", "cancelled"],
    },
  },
} as const
