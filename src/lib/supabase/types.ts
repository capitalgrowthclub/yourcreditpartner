export type UserRole = "admin" | "sales_rep";
export type RepType = "high_ticket_sales" | "loan_officer";

export type ClientStatus =
  | "new_client"
  | "payment_pending"
  | "payment_received"
  | "onboarding"
  | "credit_repair_in_progress"
  | "credit_improved"
  | "completed"
  | "cancelled";

export type StatusSource = "manual" | "webhook" | "system";

export interface Database {
  public: {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    Views: {};
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    Functions: {};
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    Enums: {};
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    CompositeTypes: {};
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: UserRole;
          rep_type: RepType;
          first_name: string;
          last_name: string;
          email: string;
          phone: string | null;
          company_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role: UserRole;
          first_name: string;
          last_name: string;
          email: string;
          rep_type?: RepType;
          phone?: string | null;
          company_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          role?: UserRole;
          rep_type?: RepType;
          first_name?: string;
          last_name?: string;
          email?: string;
          phone?: string | null;
          company_name?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      clients: {
        Row: {
          id: string;
          sales_rep_id: string;
          first_name: string;
          last_name: string;
          email: string;
          phone: string;
          status: ClientStatus;
          amount_charged: number;
          payment_link: string | null;
          stripe_payment_intent_id: string | null;
          stripe_checkout_session_id: string | null;
          payment_completed_at: string | null;
          completed_at: string | null;
          notes: string | null;
          credit_score_initial: number | null;
          credit_score_current: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          sales_rep_id: string;
          first_name: string;
          last_name: string;
          email: string;
          phone: string;
          status?: ClientStatus;
          amount_charged?: number;
          payment_link?: string | null;
          stripe_payment_intent_id?: string | null;
          stripe_checkout_session_id?: string | null;
          payment_completed_at?: string | null;
          completed_at?: string | null;
          notes?: string | null;
          credit_score_initial?: number | null;
          credit_score_current?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          sales_rep_id?: string;
          first_name?: string;
          last_name?: string;
          email?: string;
          phone?: string;
          status?: ClientStatus;
          amount_charged?: number;
          payment_link?: string | null;
          stripe_payment_intent_id?: string | null;
          stripe_checkout_session_id?: string | null;
          payment_completed_at?: string | null;
          completed_at?: string | null;
          notes?: string | null;
          credit_score_initial?: number | null;
          credit_score_current?: number | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      status_history: {
        Row: {
          id: string;
          client_id: string;
          old_status: string | null;
          new_status: string;
          changed_by: string | null;
          source: StatusSource;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          old_status?: string | null;
          new_status: string;
          changed_by?: string | null;
          source?: StatusSource;
          notes?: string | null;
          created_at?: string;
        };
        Update: {
          client_id?: string;
          old_status?: string | null;
          new_status?: string;
          changed_by?: string | null;
          source?: StatusSource;
          notes?: string | null;
        };
        Relationships: [];
      };
      webhook_events: {
        Row: {
          id: string;
          event_type: string;
          payload: Record<string, unknown>;
          processed: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_type: string;
          payload: Record<string, unknown>;
          processed?: boolean;
          created_at?: string;
        };
        Update: {
          event_type?: string;
          payload?: Record<string, unknown>;
          processed?: boolean;
        };
        Relationships: [];
      };
    };
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Client = Database["public"]["Tables"]["clients"]["Row"];
export type StatusHistoryEntry =
  Database["public"]["Tables"]["status_history"]["Row"];
