// Ditulis manual mengikuti format `supabase gen types typescript`.
// Setelah proyek Supabase terhubung, timpa dengan: npm run db:types

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Timestamps = { created_at: string; updated_at: string };

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: { id: string; display_name: string | null; month_start_day: number } & Timestamps;
        Insert: { id: string; display_name?: string | null; month_start_day?: number } & Partial<Timestamps>;
        Update: { display_name?: string | null; month_start_day?: number } & Partial<Timestamps>;
        Relationships: [];
      };
      wallets: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          type: Database["public"]["Enums"]["wallet_type"];
          initial_balance: number;
          icon: string | null;
          color: string | null;
          is_archived: boolean;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          type?: Database["public"]["Enums"]["wallet_type"];
          initial_balance?: number;
          icon?: string | null;
          color?: string | null;
          is_archived?: boolean;
        } & Partial<Timestamps>;
        Update: Partial<Database["public"]["Tables"]["wallets"]["Insert"]>;
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          kind: Database["public"]["Enums"]["category_kind"];
          icon: string | null;
          color: string | null;
          is_archived: boolean;
          is_system: boolean;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          kind: Database["public"]["Enums"]["category_kind"];
          icon?: string | null;
          color?: string | null;
          is_archived?: boolean;
          is_system?: boolean;
        } & Partial<Timestamps>;
        Update: Partial<Database["public"]["Tables"]["categories"]["Insert"]>;
        Relationships: [];
      };
      transactions: {
        Row: {
          id: string;
          user_id: string;
          type: Database["public"]["Enums"]["tx_type"];
          amount: number;
          wallet_id: string;
          to_wallet_id: string | null;
          category_id: string | null;
          occurred_at: string;
          note: string | null;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          type: Database["public"]["Enums"]["tx_type"];
          amount: number;
          wallet_id: string;
          to_wallet_id?: string | null;
          category_id?: string | null;
          occurred_at?: string;
          note?: string | null;
        } & Partial<Timestamps>;
        Update: Partial<Database["public"]["Tables"]["transactions"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "transactions_wallet_id_user_id_fkey";
            columns: ["wallet_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "wallets";
            referencedColumns: ["id", "user_id"];
          },
          {
            foreignKeyName: "transactions_to_wallet_id_user_id_fkey";
            columns: ["to_wallet_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "wallets";
            referencedColumns: ["id", "user_id"];
          },
          {
            foreignKeyName: "transactions_category_id_user_id_fkey";
            columns: ["category_id", "user_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id", "user_id"];
          },
        ];
      };
      budgets: {
        Row: {
          id: string;
          user_id: string;
          category_id: string;
          category_kind: Database["public"]["Enums"]["category_kind"];
          period: string;
          amount: number;
        } & Timestamps;
        Insert: {
          id?: string;
          user_id: string;
          category_id: string;
          category_kind?: Database["public"]["Enums"]["category_kind"];
          period: string;
          amount: number;
        } & Partial<Timestamps>;
        Update: Partial<Database["public"]["Tables"]["budgets"]["Insert"]>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      get_wallet_balances: {
        Args: Record<PropertyKey, never>;
        Returns: {
          wallet_id: string;
          name: string;
          type: Database["public"]["Enums"]["wallet_type"];
          icon: string | null;
          color: string | null;
          is_archived: boolean;
          balance: number;
        }[];
      };
      get_monthly_summary: {
        Args: { p_start: string; p_end: string };
        Returns: Json;
      };
      today_jakarta: { Args: Record<PropertyKey, never>; Returns: string };
    };
    Enums: {
      tx_type: "income" | "expense" | "transfer";
      category_kind: "income" | "expense";
      wallet_type: "cash" | "bank" | "ewallet";
    };
    CompositeTypes: { [_ in never]: never };
  };
};

type PublicSchema = Database["public"];
export type Tables<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"];
export type TablesInsert<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Update"];
export type Enums<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T];

/** Bentuk JSON dari get_monthly_summary */
export type MonthlySummary = {
  income: number;
  expense: number;
  net: number;
  byCategory: { categoryId: string; name: string; icon: string | null; color: string | null; total: number }[];
  daily: { date: string; income: number; expense: number }[];
};
