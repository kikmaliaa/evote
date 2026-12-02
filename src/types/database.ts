export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      candidates: {
        Row: {
          category: string | null;
          created_at: string;
          description: string | null;
          event_id: string;
          id: string;
          is_active: boolean;
          name: string;
          number: number;
          origin: string | null;
          photo_url: string | null;
          slug: string;
          updated_at: string;
          vote_count: number;
        };
        ComputedFields: never;
        Insert: {
          category?: string | null;
          created_at?: string;
          description?: string | null;
          event_id: string;
          id?: string;
          is_active?: boolean;
          name: string;
          number?: number;
          origin?: string | null;
          photo_url?: string | null;
          slug: string;
          updated_at?: string;
          vote_count?: number;
        };
        Update: {
          category?: string | null;
          created_at?: string;
          description?: string | null;
          event_id?: string;
          id?: string;
          is_active?: boolean;
          name?: string;
          number?: number;
          origin?: string | null;
          photo_url?: string | null;
          slug?: string;
          updated_at?: string;
          vote_count?: number;
        };
        Relationships: [
          {
            foreignKeyName: "candidates_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
        ];
      };
      events: {
        Row: {
          banner_url: string | null;
          created_at: string;
          description: string | null;
          end_at: string;
          id: string;
          location: string | null;
          name: string;
          slug: string;
          start_at: string;
          status: Database["public"]["Enums"]["event_status"];
          tagline: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          banner_url?: string | null;
          created_at?: string;
          description?: string | null;
          end_at: string;
          id?: string;
          location?: string | null;
          name: string;
          slug: string;
          start_at: string;
          status?: Database["public"]["Enums"]["event_status"];
          tagline?: string | null;
          updated_at?: string;
        };
        Update: {
          banner_url?: string | null;
          created_at?: string;
          description?: string | null;
          end_at?: string;
          id?: string;
          location?: string | null;
          name?: string;
          slug?: string;
          start_at?: string;
          status?: Database["public"]["Enums"]["event_status"];
          tagline?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string;
          product_name: string;
          product_type: Database["public"]["Enums"]["product_type"];
          qty: number;
          unit_price: number;
          votes_granted: number;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          order_id: string;
          product_id: string;
          product_name: string;
          product_type: Database["public"]["Enums"]["product_type"];
          qty: number;
          unit_price: number;
          votes_granted: number;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string;
          product_name?: string;
          product_type?: Database["public"]["Enums"]["product_type"];
          qty?: number;
          unit_price?: number;
          votes_granted?: number;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          code: string;
          created_at: string;
          event_id: string;
          id: string;
          paid_at: string | null;
          payment_provider: string;
          payment_ref: string | null;
          status: Database["public"]["Enums"]["order_status"];
          total: number;
          total_votes: number;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          created_at?: string;
          event_id: string;
          id?: string;
          paid_at?: string | null;
          payment_provider?: string;
          payment_ref?: string | null;
          status?: Database["public"]["Enums"]["order_status"];
          total: number;
          total_votes?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          code?: string;
          created_at?: string;
          event_id?: string;
          id?: string;
          paid_at?: string | null;
          payment_provider?: string;
          payment_ref?: string | null;
          status?: Database["public"]["Enums"]["order_status"];
          total?: number;
          total_votes?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orders_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          bonus_votes: number;
          created_at: string;
          description: string | null;
          event_id: string;
          id: string;
          image_url: string | null;
          is_active: boolean;
          name: string;
          price: number;
          sort_order: number;
          stock: number | null;
          type: Database["public"]["Enums"]["product_type"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          bonus_votes: number;
          created_at?: string;
          description?: string | null;
          event_id: string;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          name: string;
          price: number;
          sort_order?: number;
          stock?: number | null;
          type: Database["public"]["Enums"]["product_type"];
          updated_at?: string;
        };
        Update: {
          bonus_votes?: number;
          created_at?: string;
          description?: string | null;
          event_id?: string;
          id?: string;
          image_url?: string | null;
          is_active?: boolean;
          name?: string;
          price?: number;
          sort_order?: number;
          stock?: number | null;
          type?: Database["public"]["Enums"]["product_type"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string;
          id: string;
          role: Database["public"]["Enums"]["user_role"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          full_name?: string;
          id: string;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          full_name?: string;
          id?: string;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Relationships: [];
      };
      vote_wallets: {
        Row: {
          balance: number;
          event_id: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          balance?: number;
          event_id: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          balance?: number;
          event_id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "vote_wallets_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
        ];
      };
      votes: {
        Row: {
          amount: number;
          candidate_id: string;
          created_at: string;
          event_id: string;
          id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          candidate_id: string;
          created_at?: string;
          event_id: string;
          id?: string;
          user_id: string;
        };
        Update: {
          amount?: number;
          candidate_id?: string;
          created_at?: string;
          event_id?: string;
          id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "votes_candidate_id_fkey";
            columns: ["candidate_id"];
            isOneToOne: false;
            referencedRelation: "candidates";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "votes_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
        ];
      };
      wallet_ledger: {
        Row: {
          created_at: string;
          delta: number;
          event_id: string;
          id: string;
          note: string | null;
          order_id: string | null;
          reason: Database["public"]["Enums"]["ledger_reason"];
          user_id: string;
          vote_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          delta: number;
          event_id: string;
          id?: string;
          note?: string | null;
          order_id?: string | null;
          reason: Database["public"]["Enums"]["ledger_reason"];
          user_id: string;
          vote_id?: string | null;
        };
        Update: {
          created_at?: string;
          delta?: number;
          event_id?: string;
          id?: string;
          note?: string | null;
          order_id?: string | null;
          reason?: Database["public"]["Enums"]["ledger_reason"];
          user_id?: string;
          vote_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "wallet_ledger_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "events";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "wallet_ledger_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "wallet_ledger_vote_id_fkey";
            columns: ["vote_id"];
            isOneToOne: false;
            referencedRelation: "votes";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      admin_event_stats: {
        Args: { p_event_id: string };
        Returns: {
          paid_orders: number;
          pending_orders: number;
          revenue: number;
          voters: number;
          votes_cast: number;
        }[];
      };
      cancel_my_order: {
        Args: { p_order_id: string };
        Returns: {
          code: string;
          created_at: string;
          event_id: string;
          id: string;
          paid_at: string | null;
          payment_provider: string;
          payment_ref: string | null;
          status: Database["public"]["Enums"]["order_status"];
          total: number;
          total_votes: number;
          updated_at: string;
          user_id: string;
        };
        SetofOptions: {
          from: "*";
          to: "orders";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      cast_vote: {
        Args: { p_amount: number; p_candidate_id: string };
        Returns: {
          candidate_vote_count: number;
          new_balance: number;
          vote_id: string;
        }[];
      };
      create_order: {
        Args: { p_event_id: string; p_items: Json };
        Returns: {
          code: string;
          created_at: string;
          event_id: string;
          id: string;
          paid_at: string | null;
          payment_provider: string;
          payment_ref: string | null;
          status: Database["public"]["Enums"]["order_status"];
          total: number;
          total_votes: number;
          updated_at: string;
          user_id: string;
        };
        SetofOptions: {
          from: "*";
          to: "orders";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      expire_stale_orders: { Args: Record<PropertyKey, never>; Returns: number };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      is_event_voting_open: { Args: { p_event_id: string }; Returns: boolean };
      mark_order_failed: {
        Args: { p_order_id: string; p_status?: Database["public"]["Enums"]["order_status"] };
        Returns: undefined;
      };
      mark_order_paid: { Args: { p_order_id: string; p_payment_ref?: string }; Returns: boolean };
    };
    Enums: {
      event_status: "draft" | "open" | "closed";
      ledger_reason: "purchase" | "vote" | "adjustment";
      order_status: "pending" | "paid" | "failed" | "expired" | "cancelled";
      product_type: "product" | "ballot";
      user_role: "user" | "admin";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    keyof (DefaultSchema["Tables"] & DefaultSchema["Views"]) | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      event_status: ["draft", "open", "closed"],
      ledger_reason: ["purchase", "vote", "adjustment"],
      order_status: ["pending", "paid", "failed", "expired", "cancelled"],
      product_type: ["product", "ballot"],
      user_role: ["user", "admin"],
    },
  },
} as const;
