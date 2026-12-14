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
      blog_articles: {
        Row: {
          category: string | null
          content: string
          created_at: string
          excerpt: string | null
          id: string
          is_active: boolean | null
          meta_description: string | null
          published_at: string | null
          reading_time: number | null
          slug: string
          tags: string[] | null
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          content: string
          created_at?: string
          excerpt?: string | null
          id?: string
          is_active?: boolean | null
          meta_description?: string | null
          published_at?: string | null
          reading_time?: number | null
          slug: string
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          content?: string
          created_at?: string
          excerpt?: string | null
          id?: string
          is_active?: boolean | null
          meta_description?: string | null
          published_at?: string | null
          reading_time?: number | null
          slug?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      calculation_logs: {
        Row: {
          calculation_type: string
          created_at: string
          engine_version: string
          id: string
          input_hash: string
          ip_country: string | null
          processing_time_ms: number | null
          result_summary: Json
          validation_errors: Json | null
        }
        Insert: {
          calculation_type?: string
          created_at?: string
          engine_version?: string
          id?: string
          input_hash: string
          ip_country?: string | null
          processing_time_ms?: number | null
          result_summary: Json
          validation_errors?: Json | null
        }
        Update: {
          calculation_type?: string
          created_at?: string
          engine_version?: string
          id?: string
          input_hash?: string
          ip_country?: string | null
          processing_time_ms?: number | null
          result_summary?: Json
          validation_errors?: Json | null
        }
        Relationships: []
      }
      consultation_requests: {
        Row: {
          budget: number | null
          calculation_id: string | null
          client_id: string
          created_at: string
          description: string | null
          id: string
          lawyer_id: string
          status: string
          updated_at: string
          urgency: string | null
        }
        Insert: {
          budget?: number | null
          calculation_id?: string | null
          client_id: string
          created_at?: string
          description?: string | null
          id?: string
          lawyer_id: string
          status?: string
          updated_at?: string
          urgency?: string | null
        }
        Update: {
          budget?: number | null
          calculation_id?: string | null
          client_id?: string
          created_at?: string
          description?: string | null
          id?: string
          lawyer_id?: string
          status?: string
          updated_at?: string
          urgency?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "consultation_requests_calculation_id_fkey"
            columns: ["calculation_id"]
            isOneToOne: false
            referencedRelation: "severance_calculations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "consultation_requests_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      generated_documents: {
        Row: {
          calculation_id: string | null
          created_at: string
          document_content: string | null
          document_name: string
          document_type: string
          file_path: string | null
          id: string
          user_id: string
        }
        Insert: {
          calculation_id?: string | null
          created_at?: string
          document_content?: string | null
          document_name: string
          document_type: string
          file_path?: string | null
          id?: string
          user_id: string
        }
        Update: {
          calculation_id?: string | null
          created_at?: string
          document_content?: string | null
          document_name?: string
          document_type?: string
          file_path?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "generated_documents_calculation_id_fkey"
            columns: ["calculation_id"]
            isOneToOne: false
            referencedRelation: "severance_calculations"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_cases: {
        Row: {
          calculation_id: string | null
          case_number: string | null
          case_type: string
          client_name: string
          court: string | null
          created_at: string
          description: string | null
          filing_date: string | null
          id: string
          next_hearing_date: string | null
          notes: string | null
          priority: string
          status: string
          updated_at: string
          user_id: string
          value_awarded: number | null
          value_estimated: number | null
        }
        Insert: {
          calculation_id?: string | null
          case_number?: string | null
          case_type?: string
          client_name: string
          court?: string | null
          created_at?: string
          description?: string | null
          filing_date?: string | null
          id?: string
          next_hearing_date?: string | null
          notes?: string | null
          priority?: string
          status?: string
          updated_at?: string
          user_id: string
          value_awarded?: number | null
          value_estimated?: number | null
        }
        Update: {
          calculation_id?: string | null
          case_number?: string | null
          case_type?: string
          client_name?: string
          court?: string | null
          created_at?: string
          description?: string | null
          filing_date?: string | null
          id?: string
          next_hearing_date?: string | null
          notes?: string | null
          priority?: string
          status?: string
          updated_at?: string
          user_id?: string
          value_awarded?: number | null
          value_estimated?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_cases_calculation_id_fkey"
            columns: ["calculation_id"]
            isOneToOne: false
            referencedRelation: "severance_calculations"
            referencedColumns: ["id"]
          },
        ]
      }
      lawyer_profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          cases_won: number | null
          city: string | null
          created_at: string
          display_name: string
          fixed_rate: number | null
          hourly_rate: number | null
          id: string
          is_available: boolean | null
          phone: string | null
          rating: number | null
          specialties: string[] | null
          state: string | null
          total_reviews: number | null
          updated_at: string
          user_id: string
          years_experience: number | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          cases_won?: number | null
          city?: string | null
          created_at?: string
          display_name: string
          fixed_rate?: number | null
          hourly_rate?: number | null
          id?: string
          is_available?: boolean | null
          phone?: string | null
          rating?: number | null
          specialties?: string[] | null
          state?: string | null
          total_reviews?: number | null
          updated_at?: string
          user_id: string
          years_experience?: number | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          cases_won?: number | null
          city?: string | null
          created_at?: string
          display_name?: string
          fixed_rate?: number | null
          hourly_rate?: number | null
          id?: string
          is_available?: boolean | null
          phone?: string | null
          rating?: number | null
          specialties?: string[] | null
          state?: string | null
          total_reviews?: number | null
          updated_at?: string
          user_id?: string
          years_experience?: number | null
        }
        Relationships: []
      }
      lawyer_reviews: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          lawyer_id: string
          rating: number
          reviewer_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          lawyer_id: string
          rating: number
          reviewer_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          lawyer_id?: string
          rating?: number
          reviewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lawyer_reviews_lawyer_id_fkey"
            columns: ["lawyer_id"]
            isOneToOne: false
            referencedRelation: "lawyer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      legislative_alerts: {
        Row: {
          category: string | null
          created_at: string
          description: string
          effective_date: string | null
          id: string
          is_active: boolean | null
          published_at: string | null
          severity: string | null
          source: string | null
          title: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          description: string
          effective_date?: string | null
          id?: string
          is_active?: boolean | null
          published_at?: string | null
          severity?: string | null
          source?: string | null
          title: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string
          effective_date?: string | null
          id?: string
          is_active?: boolean | null
          published_at?: string | null
          severity?: string | null
          source?: string | null
          title?: string
        }
        Relationships: []
      }
      petition_templates: {
        Row: {
          category: string | null
          content: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          variables: Json | null
        }
        Insert: {
          category?: string | null
          content: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          variables?: Json | null
        }
        Update: {
          category?: string | null
          content?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          variables?: Json | null
        }
        Relationships: []
      }
      petition_versions: {
        Row: {
          content: string
          created_at: string
          id: string
          petition_id: string
          version_number: number
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          petition_id: string
          version_number?: number
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          petition_id?: string
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "petition_versions_petition_id_fkey"
            columns: ["petition_id"]
            isOneToOne: false
            referencedRelation: "petitions"
            referencedColumns: ["id"]
          },
        ]
      }
      petitions: {
        Row: {
          content: string | null
          created_at: string
          id: string
          petition_type: string | null
          status: string | null
          template_id: string | null
          title: string
          updated_at: string
          user_id: string
          variables: Json | null
        }
        Insert: {
          content?: string | null
          created_at?: string
          id?: string
          petition_type?: string | null
          status?: string | null
          template_id?: string | null
          title: string
          updated_at?: string
          user_id: string
          variables?: Json | null
        }
        Update: {
          content?: string | null
          created_at?: string
          id?: string
          petition_type?: string | null
          status?: string | null
          template_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
          variables?: Json | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      severance_calculations: {
        Row: {
          calculation_type: string
          created_at: string
          id: string
          input_data: Json
          result_data: Json
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          calculation_type?: string
          created_at?: string
          id?: string
          input_data: Json
          result_data: Json
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          calculation_type?: string
          created_at?: string
          id?: string
          input_data?: Json
          result_data?: Json
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      trct_analyses: {
        Row: {
          comparison_result: Json | null
          created_at: string
          extracted_data: Json | null
          file_name: string
          file_path: string
          id: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          comparison_result?: Json | null
          created_at?: string
          extracted_data?: Json | null
          file_name: string
          file_path: string
          id?: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          comparison_result?: Json | null
          created_at?: string
          extracted_data?: Json | null
          file_name?: string
          file_path?: string
          id?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          oab_number: string | null
          oab_state: string | null
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
          user_id: string
          verified: boolean | null
        }
        Insert: {
          created_at?: string
          id?: string
          oab_number?: string | null
          oab_state?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id: string
          verified?: boolean | null
        }
        Update: {
          created_at?: string
          id?: string
          oab_number?: string | null
          oab_state?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
          user_id?: string
          verified?: boolean | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "lawyer" | "user"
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
      app_role: ["admin", "lawyer", "user"],
    },
  },
} as const
