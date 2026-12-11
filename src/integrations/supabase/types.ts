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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      match_players: {
        Row: {
          avatar_id: number
          board: NonNullable<Json>
          created_at: string
          display_name: string
          hp: number
          is_bot: boolean
          level: number
          lp_delta: number | null
          match_id: string
          placement: number | null
          rank_index: number | null
          slot: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_id?: number
          board?: NonNullable<Json>
          created_at?: string
          display_name: string
          hp?: number
          is_bot?: boolean
          level?: number
          lp_delta?: number | null
          match_id: string
          placement?: number | null
          rank_index?: number | null
          slot: number
          user_id?: string | null
        }
        Update: {
          avatar_id?: number
          board?: NonNullable<Json>
          created_at?: string
          display_name?: string
          hp?: number
          is_bot?: boolean
          level?: number
          lp_delta?: number | null
          match_id?: string
          placement?: number | null
          rank_index?: number | null
          slot?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "match_players_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      matches: {
        Row: {
          created_at: string
          id: string
          mode: string
          seed: number
          starts_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mode?: string
          seed: number
          starts_at: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          mode?: string
          seed?: number
          starts_at?: string
          status?: string
        }
        Relationships: []
      }
      matchmaking_tickets: {
        Row: {
          id: string
          last_seen_at: string
          match_id: string | null
          mode: string
          queued_at: string
          rank_index: number
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          last_seen_at?: string
          match_id?: string | null
          mode?: string
          queued_at?: string
          rank_index?: number
          status?: string
          user_id: string
        }
        Update: {
          id?: string
          last_seen_at?: string
          match_id?: string | null
          mode?: string
          queued_at?: string
          rank_index?: number
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "matchmaking_tickets_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      mission_clears: {
        Row: {
          mission_id: string
          star: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          mission_id: string
          star: number
          updated_at?: string
          user_id: string
        }
        Update: {
          mission_id?: string
          star?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      player_ranks: {
        Row: {
          lp: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          lp?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          lp?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_id: number
          created_at: string
          display_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          avatar_id?: number
          created_at?: string
          display_name?: string
          id: string
        }
        Update: {
          avatar_id?: number
          created_at?: string
          display_name?: string
          id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      expire_stale_matches: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      form_normal_matches: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      form_ranked_matches: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      is_match_player: { Args: { _match_id: string }; Returns: boolean }
      join_matchmaking: { Args: { p_mode?: string }; Returns: Json }
      leave_matchmaking: { Args: Record<PropertyKey, never>; Returns: Json }
      matchmaking_state: { Args: Record<PropertyKey, never>; Returns: Json }
      rank_index_for_lp: { Args: { p_lp: number }; Returns: number }
      refresh_matchmaking: { Args: Record<PropertyKey, never>; Returns: Json }
      report_ranked_result: {
        Args: { p_match_id: string; p_placement: number }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
