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
      application_documents: {
        Row: {
          created_at: string
          file_name: string
          file_size: number
          id: string
          mime_type: string
          object_path: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name: string
          file_size: number
          id?: string
          mime_type?: string
          object_path: string
          owner_id?: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_size?: number
          id?: string
          mime_type?: string
          object_path?: string
          owner_id?: string
        }
        Relationships: []
      }
      companies: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_published: boolean
          is_verified_partner: boolean
          location: string | null
          name: string
          sector: string | null
          slug: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          is_verified_partner?: boolean
          location?: string | null
          name: string
          sector?: string | null
          slug: string
          website_url?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_published?: boolean
          is_verified_partner?: boolean
          location?: string | null
          name?: string
          sector?: string | null
          slug?: string
          website_url?: string | null
        }
        Relationships: []
      }
      jobs: {
        Row: {
          accessibility_features: string[] | null
          category: string | null
          closes_at: string | null
          company_id: string
          created_at: string
          description: string | null
          disability_types: string[] | null
          id: string
          location: string | null
          published_at: string | null
          requirements: string | null
          salary: string | null
          slug: string
          source_checked_at: string | null
          source_name: string
          source_url: string
          source_url_key: string
          status: Database["public"]["Enums"]["job_status"]
          title: string
          work_type: string | null
        }
        ComputedFields: never
        Insert: {
          accessibility_features?: string[] | null
          category?: string | null
          closes_at?: string | null
          company_id: string
          created_at?: string
          description?: string | null
          disability_types?: string[] | null
          id?: string
          location?: string | null
          published_at?: string | null
          requirements?: string | null
          salary?: string | null
          slug: string
          source_checked_at?: string | null
          source_name: string
          source_url: string
          source_url_key?: never
          status?: Database["public"]["Enums"]["job_status"]
          title: string
          work_type?: string | null
        }
        Update: {
          accessibility_features?: string[] | null
          category?: string | null
          closes_at?: string | null
          company_id?: string
          created_at?: string
          description?: string | null
          disability_types?: string[] | null
          id?: string
          location?: string | null
          published_at?: string | null
          requirements?: string | null
          salary?: string | null
          slug?: string
          source_checked_at?: string | null
          source_name?: string
          source_url?: string
          source_url_key?: never
          status?: Database["public"]["Enums"]["job_status"]
          title?: string
          work_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "jobs_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_jobs: {
        Row: {
          created_at: string
          job_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          job_id: string
          user_id?: string
        }
        Update: {
          created_at?: string
          job_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_jobs_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "active_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saved_jobs_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      site_photos: {
        Row: {
          alt_text: string
          created_at: string
          id: string
          is_published: boolean
          object_path: string
          placement: string
        }
        ComputedFields: never
        Insert: {
          alt_text: string
          created_at?: string
          id?: string
          is_published?: boolean
          object_path: string
          placement: string
        }
        Update: {
          alt_text?: string
          created_at?: string
          id?: string
          is_published?: boolean
          object_path?: string
          placement?: string
        }
        Relationships: []
      }
    }
    Views: {
      active_jobs: {
        Row: {
          accessibility_features: string[] | null
          category: string | null
          closes_at: string | null
          company_name: string | null
          company_slug: string | null
          disability_types: string[] | null
          id: string | null
          location: string | null
          published_at: string | null
          slug: string | null
          title: string | null
          work_type: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      catalog_filter_options: {
        Args: { catalog: string }
        Returns: {
          filter_name: string
          filter_value: string
        }[]
      }
      existing_job_source_keys: {
        Args: { keys: string[] }
        Returns: {
          source_url_key: string
        }[]
      }
      is_setara_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      search_active_jobs: {
        Args: {
          filter_accessibility?: string
          filter_category?: string
          filter_company?: string
          filter_disability?: string
          filter_location?: string
          filter_work_type?: string
          keyword?: string
        }
        Returns: {
          accessibility_features: string[] | null
          category: string | null
          closes_at: string | null
          company_name: string | null
          company_slug: string | null
          disability_types: string[] | null
          id: string | null
          location: string | null
          published_at: string | null
          slug: string | null
          title: string | null
          work_type: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "active_jobs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      search_published_companies: {
        Args: {
          filter_location?: string
          filter_sector?: string
          keyword?: string
        }
        Returns: {
          created_at: string
          description: string | null
          id: string
          is_published: boolean
          is_verified_partner: boolean
          location: string | null
          name: string
          sector: string | null
          slug: string
          website_url: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "companies"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      set_site_photo_visibility: {
        Args: { make_public: boolean; photo_id: string }
        Returns: boolean
      }
    }
    Enums: {
      job_status: "draft" | "published" | "closed" | "archived"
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
    Enums: {
      job_status: ["draft", "published", "closed", "archived"],
    },
  },
} as const
