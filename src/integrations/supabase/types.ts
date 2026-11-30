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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      campaigns: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
        }
        Relationships: []
      }
      outfit_submissions: {
        Row: {
          bottom_image_url: string | null
          bottom_image_urls: string[]
          brand: Database["public"]["Enums"]["brand_type"] | null
          created_at: string
          full_outfit_image_urls: string[]
          id: string
          notes: string | null
          published_at: string | null
          published_product_id: string | null
          reviewed: boolean
          source_url: string | null
          top_image_url: string | null
          top_image_urls: string[]
        }
        Insert: {
          bottom_image_url?: string | null
          bottom_image_urls?: string[]
          brand?: Database["public"]["Enums"]["brand_type"] | null
          created_at?: string
          full_outfit_image_urls?: string[]
          id?: string
          notes?: string | null
          published_at?: string | null
          published_product_id?: string | null
          reviewed?: boolean
          source_url?: string | null
          top_image_url?: string | null
          top_image_urls?: string[]
        }
        Update: {
          bottom_image_url?: string | null
          bottom_image_urls?: string[]
          brand?: Database["public"]["Enums"]["brand_type"] | null
          created_at?: string
          full_outfit_image_urls?: string[]
          id?: string
          notes?: string | null
          published_at?: string | null
          published_product_id?: string | null
          reviewed?: boolean
          source_url?: string | null
          top_image_url?: string | null
          top_image_urls?: string[]
        }
        Relationships: []
      }
      product_images: {
        Row: {
          created_at: string
          display_order: number
          id: string
          image_url: string
          product_id: string
        }
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          image_url: string
          product_id: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string
          product_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand: Database["public"]["Enums"]["brand_type"] | null
          campaign_id: string | null
          caption: string | null
          category: Database["public"]["Enums"]["product_category"]
          created_at: string
          deleted_at: string | null
          display_order: number
          id: string
          image_url: string
          is_active: boolean
          name: string | null
          on_sale: boolean
          show_in_brand: boolean
          show_in_latest: boolean
          show_in_section: boolean
          visibility: Database["public"]["Enums"]["product_visibility"]
        }
        Insert: {
          brand?: Database["public"]["Enums"]["brand_type"] | null
          campaign_id?: string | null
          caption?: string | null
          category?: Database["public"]["Enums"]["product_category"]
          created_at?: string
          deleted_at?: string | null
          display_order?: number
          id?: string
          image_url: string
          is_active?: boolean
          name?: string | null
          on_sale?: boolean
          show_in_brand?: boolean
          show_in_latest?: boolean
          show_in_section?: boolean
          visibility?: Database["public"]["Enums"]["product_visibility"]
        }
        Update: {
          brand?: Database["public"]["Enums"]["brand_type"] | null
          campaign_id?: string | null
          caption?: string | null
          category?: Database["public"]["Enums"]["product_category"]
          created_at?: string
          deleted_at?: string | null
          display_order?: number
          id?: string
          image_url?: string
          is_active?: boolean
          name?: string | null
          on_sale?: boolean
          show_in_brand?: boolean
          show_in_latest?: boolean
          show_in_section?: boolean
          visibility?: Database["public"]["Enums"]["product_visibility"]
        }
        Relationships: [
          {
            foreignKeyName: "products_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          display_name: string
          id: string
          username: string
        }
        Insert: {
          display_name: string
          id: string
          username: string
        }
        Update: {
          display_name?: string
          id?: string
          username?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_all_product_orders: { Args: never; Returns: undefined }
      purge_expired_deleted_products: { Args: never; Returns: number }
      reorder_products: {
        Args: { _ids: string[]; _orders: number[] }
        Returns: number
      }
      restore_products: { Args: { _ids: string[] }; Returns: number }
      set_products_sale: {
        Args: { _ids: string[]; _on_sale: boolean }
        Returns: number
      }
      soft_delete_products: { Args: { _ids: string[] }; Returns: number }
    }
    Enums: {
      app_role: "admin" | "submissions_reader"
      brand_type:
        | "MOOR"
        | "SaintTropez"
        | "DiLei"
        | "Mela"
        | "Pecatto"
        | "Dixie"
        | "Replay"
        | "RueMadam"
        | "JOTT"
        | "LolaCasademunt"
        | "Vicolo"
        | "RiveGauche"
        | "Colette"
      product_category:
        | "ropa"
        | "bolsos"
        | "plumiferos"
        | "camisetas"
        | "jeans"
        | "outfits"
      product_visibility: "all" | "brand_only" | "latest_only"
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
      app_role: ["admin", "submissions_reader"],
      brand_type: [
        "MOOR",
        "SaintTropez",
        "DiLei",
        "Mela",
        "Pecatto",
        "Dixie",
        "Replay",
        "RueMadam",
        "JOTT",
        "LolaCasademunt",
        "Vicolo",
        "RiveGauche",
        "Colette",
      ],
      product_category: [
        "ropa",
        "bolsos",
        "plumiferos",
        "camisetas",
        "jeans",
        "outfits",
      ],
      product_visibility: ["all", "brand_only", "latest_only"],
    },
  },
} as const
