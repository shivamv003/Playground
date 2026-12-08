export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      activity_events: {
        Row: {
          created_at: string
          id: string
          kind: string
          request_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          kind: string
          request_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          request_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activity_events_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "connection_requests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      blocks: {
        Row: {
          blocked_id: string
          created_at: string
          owner_id: string
        }
        Insert: {
          blocked_id: string
          created_at?: string
          owner_id: string
        }
        Update: {
          blocked_id?: string
          created_at?: string
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocks_blocked_id_fkey"
            columns: ["blocked_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocks_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      connection_requests: {
        Row: {
          created_at: string
          id: string
          message: string
          problem_id: string
          recipient_id: string
          sender_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          message?: string
          problem_id: string
          recipient_id: string
          sender_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          problem_id?: string
          recipient_id?: string
          sender_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "connection_requests_problem_id_fkey"
            columns: ["problem_id"]
            isOneToOne: false
            referencedRelation: "problems"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connection_requests_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "connection_requests_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_shares: {
        Row: {
          kind: string
          owner_id: string
          recipient_id: string
          request_id: string
          updated_at: string
          value: string
        }
        Insert: {
          kind: string
          owner_id: string
          recipient_id: string
          request_id: string
          updated_at?: string
          value: string
        }
        Update: {
          kind?: string
          owner_id?: string
          recipient_id?: string
          request_id?: string
          updated_at?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_shares_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_shares_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contact_shares_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "connection_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      problem_comments: {
        Row: {
          author_id: string
          body: string | null
          created_at: string
          id: string
          problem_id: string
        }
        Insert: {
          author_id: string
          body?: string | null
          created_at?: string
          id?: string
          problem_id: string
        }
        Update: {
          author_id?: string
          body?: string | null
          created_at?: string
          id?: string
          problem_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "problem_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "problem_comments_problem_id_fkey"
            columns: ["problem_id"]
            isOneToOne: false
            referencedRelation: "problems"
            referencedColumns: ["id"]
          },
        ]
      }
      problem_likes: {
        Row: {
          created_at: string
          problem_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          problem_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          problem_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "problem_likes_problem_id_fkey"
            columns: ["problem_id"]
            isOneToOne: false
            referencedRelation: "problems"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "problem_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      problems: {
        Row: {
          approach: string
          author_id: string
          category_id: string
          collaboration_mode: string
          commitment: string
          compensation: string
          created_at: string
          description: string
          experience: string
          id: string
          motivation: string
          purpose: string
          roles: string
          search_document: unknown
          skill_keys: string[] | null
          skills: string
          status: string
          tags: string
          title: string
          updated_at: string
          cover_version: string | null
        }
        Insert: {
          approach?: string
          author_id: string
          category_id: string
          collaboration_mode?: string
          commitment?: string
          compensation?: string
          created_at?: string
          description: string
          experience?: string
          id?: string
          motivation?: string
          purpose?: string
          roles?: string
          search_document?: unknown
          skill_keys?: string[] | null
          skills?: string
          status?: string
          tags?: string
          title: string
          updated_at?: string
        }
        Update: {
          approach?: string
          author_id?: string
          category_id?: string
          collaboration_mode?: string
          commitment?: string
          compensation?: string
          created_at?: string
          description?: string
          experience?: string
          id?: string
          motivation?: string
          purpose?: string
          roles?: string
          search_document?: unknown
          skill_keys?: string[] | null
          skills?: string
          status?: string
          tags?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "problems_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "problems_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          availability: string
          bio: string
          created_at: string
          display_name: string
          experience: string
          headline: string
          id: string
          interests: string[]
          portfolio_url: string
          preferred_collaboration: string
          search_document: unknown
          skills: string[]
          updated_at: string
          username: string
          avatar_version: string | null
        }
        Insert: {
          availability?: string
          bio?: string
          created_at?: string
          display_name: string
          experience?: string
          headline?: string
          id: string
          interests?: string[]
          portfolio_url?: string
          preferred_collaboration?: string
          search_document?: unknown
          skills?: string[]
          updated_at?: string
          username: string
        }
        Update: {
          availability?: string
          bio?: string
          created_at?: string
          display_name?: string
          experience?: string
          headline?: string
          id?: string
          interests?: string[]
          portfolio_url?: string
          preferred_collaboration?: string
          search_document?: unknown
          skills?: string[]
          updated_at?: string
          username?: string
        }
        Relationships: []
      }
      reports: {
        Row: {
          comment_id: string | null
          created_at: string
          details: string
          id: string
          problem_id: string | null
          reason: string
          reported_user_id: string | null
          reporter_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        Insert: {
          comment_id?: string | null
          created_at?: string
          details?: string
          id?: string
          problem_id?: string | null
          reason: string
          reported_user_id?: string | null
          reporter_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          comment_id?: string | null
          created_at?: string
          details?: string
          id?: string
          problem_id?: string | null
          reason?: string
          reported_user_id?: string | null
          reporter_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_comment_id_fkey"
            columns: ["comment_id"]
            isOneToOne: false
            referencedRelation: "problem_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_problem_id_fkey"
            columns: ["problem_id"]
            isOneToOne: false
            referencedRelation: "problems"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reported_user_id_fkey"
            columns: ["reported_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_problems: {
        Row: {
          created_at: string
          problem_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          problem_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          problem_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_problems_problem_id_fkey"
            columns: ["problem_id"]
            isOneToOne: false
            referencedRelation: "problems"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_problems_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_problem_comment: {
        Args: {
          comment_body: string
          submission_id: string
          target_problem: string
        }
        Returns: undefined
      }
      avatar_version: {
        Args: { "": Database["public"]["Tables"]["profiles"]["Row"] }
        Returns: {
          error: true
        } & "the function public.avatar_version with parameter or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache"
      }
      change_connection_request: {
        Args: { operation: string; target_request: string }
        Returns: undefined
      }
      cover_version: {
        Args: { "": Database["public"]["Tables"]["problems"]["Row"] }
        Returns: {
          error: true
        } & "the function public.cover_version with parameter or with a single unnamed json/jsonb parameter, but no matches were found in the schema cache"
      }
      delete_own_comment: {
        Args: { target_comment: string }
        Returns: undefined
      }
      is_playground_moderator: { Args: never; Returns: boolean }
      my_post_updates: {
        Args: never
        Returns: {
          created_at: string
          kind: string
          problem_id: string
          title: string
        }[]
      }
      problem_engagement: {
        Args: { targets: string[] }
        Returns: {
          can_interact: boolean
          comments: number
          liked: boolean
          likes: number
          problem_id: string
          saved: boolean
        }[]
      }
      recommended_problems: {
        Args: never
        Returns: {
          approach: string
          author_id: string
          category_id: string
          collaboration_mode: string
          commitment: string
          compensation: string
          created_at: string
          description: string
          experience: string
          id: string
          motivation: string
          purpose: string
          roles: string
          search_document: unknown
          skill_keys: string[] | null
          skills: string
          status: string
          tags: string
          title: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "problems"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      review_playground_report: {
        Args: { decision: string; target_report: string }
        Returns: undefined
      }
      revoke_contact: {
        Args: { field_kind: string; target_request: string }
        Returns: undefined
      }
      send_connection_request: {
        Args: { note: string; target_problem: string }
        Returns: string
      }
      set_problem_reaction: {
        Args: { enabled: boolean; reaction: string; target_problem: string }
        Returns: undefined
      }
      set_user_block: {
        Args: { should_block: boolean; target_user: string }
        Returns: undefined
      }
      share_contact: {
        Args: {
          field_kind: string
          field_value: string
          target_request: string
        }
        Returns: undefined
      }
      submit_content_report: {
        Args: {
          report_details: string
          report_reason: string
          target_id: string
          target_kind: string
        }
        Returns: undefined
      }
      submit_playground_report: {
        Args: {
          report_details: string
          report_reason: string
          target_problem: string
          target_user: string
        }
        Returns: undefined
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
    Enums: {},
  },
} as const
