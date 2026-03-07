export type UserRole = "admin" | "sales_rep" | "customer";
export type RepType = "high_ticket_sales" | "loan_officer";

export type ClientStatus =
  | "new_client"
  | "payment_pending"
  | "payment_received"
  | "onboarding"
  | "credonit_invited"
  | "credonit_signup_complete"
  | "identity_verified"
  | "first_pull_complete"
  | "credit_repair_in_progress"
  | "credit_improved"
  | "completed"
  | "cancelled";

export type SubscriptionStatus = "none" | "trial" | "active" | "past_due" | "canceled";
export type StatusSource = "manual" | "webhook" | "system";
export type ReportType = "initial" | "monthly_refresh" | "alert_triggered";
export type CreditItemType = "tradeline" | "inquiry" | "derogatory" | "public_record";
export type AlertSeverity = "info" | "warning" | "critical";
export type DisputeStatus = "queued" | "sent" | "in_review" | "resolved" | "deleted" | "failed";
export type IntegrationName = "ghl" | "array" | "disputefox" | "payment";
export type SyncStatus = "success" | "failed" | "pending" | "retrying";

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
          customer_profile_id: string | null;
          first_name: string;
          last_name: string;
          email: string;
          phone: string;
          status: ClientStatus;
          amount_charged: number;
          payment_link: string | null;
          payment_intent_id: string | null;
          checkout_session_id: string | null;
          payment_completed_at: string | null;
          completed_at: string | null;
          ghl_contact_id: string | null;
          ghl_synced_at: string | null;
          credonit_invite_sent_at: string | null;
          credonit_signup_completed_at: string | null;
          array_customer_id: string | null;
          array_first_pull_at: string | null;
          array_last_pull_at: string | null;
          disputefox_client_id: string | null;
          disputefox_synced_at: string | null;
          trial_start_date: string | null;
          trial_end_date: string | null;
          subscription_status: SubscriptionStatus;
          notes: string | null;
          credit_score_initial: number | null;
          credit_score_current: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          sales_rep_id: string;
          customer_profile_id?: string | null;
          first_name: string;
          last_name: string;
          email: string;
          phone: string;
          status?: ClientStatus;
          amount_charged?: number;
          payment_link?: string | null;
          payment_intent_id?: string | null;
          checkout_session_id?: string | null;
          payment_completed_at?: string | null;
          completed_at?: string | null;
          ghl_contact_id?: string | null;
          ghl_synced_at?: string | null;
          credonit_invite_sent_at?: string | null;
          credonit_signup_completed_at?: string | null;
          array_customer_id?: string | null;
          array_first_pull_at?: string | null;
          array_last_pull_at?: string | null;
          disputefox_client_id?: string | null;
          disputefox_synced_at?: string | null;
          trial_start_date?: string | null;
          trial_end_date?: string | null;
          subscription_status?: SubscriptionStatus;
          notes?: string | null;
          credit_score_initial?: number | null;
          credit_score_current?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          sales_rep_id?: string;
          customer_profile_id?: string | null;
          first_name?: string;
          last_name?: string;
          email?: string;
          phone?: string;
          status?: ClientStatus;
          amount_charged?: number;
          payment_link?: string | null;
          payment_intent_id?: string | null;
          checkout_session_id?: string | null;
          payment_completed_at?: string | null;
          completed_at?: string | null;
          ghl_contact_id?: string | null;
          ghl_synced_at?: string | null;
          credonit_invite_sent_at?: string | null;
          credonit_signup_completed_at?: string | null;
          array_customer_id?: string | null;
          array_first_pull_at?: string | null;
          array_last_pull_at?: string | null;
          disputefox_client_id?: string | null;
          disputefox_synced_at?: string | null;
          trial_start_date?: string | null;
          trial_end_date?: string | null;
          subscription_status?: SubscriptionStatus;
          notes?: string | null;
          credit_score_initial?: number | null;
          credit_score_current?: number | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      credit_reports: {
        Row: {
          id: string;
          client_id: string;
          array_report_id: string | null;
          pull_date: string;
          report_type: ReportType;
          score_equifax: number | null;
          score_experian: number | null;
          score_transunion: number | null;
          report_data: Record<string, unknown> | null;
          summary: Record<string, unknown> | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          array_report_id?: string | null;
          pull_date?: string;
          report_type?: ReportType;
          score_equifax?: number | null;
          score_experian?: number | null;
          score_transunion?: number | null;
          report_data?: Record<string, unknown> | null;
          summary?: Record<string, unknown> | null;
          created_at?: string;
        };
        Update: {
          client_id?: string;
          array_report_id?: string | null;
          pull_date?: string;
          report_type?: ReportType;
          score_equifax?: number | null;
          score_experian?: number | null;
          score_transunion?: number | null;
          report_data?: Record<string, unknown> | null;
          summary?: Record<string, unknown> | null;
        };
        Relationships: [];
      };
      credit_items: {
        Row: {
          id: string;
          credit_report_id: string;
          client_id: string;
          item_type: CreditItemType;
          creditor_name: string | null;
          account_number_masked: string | null;
          bureau: string | null;
          status: string | null;
          balance: number | null;
          credit_limit: number | null;
          date_opened: string | null;
          date_reported: string | null;
          is_negative: boolean;
          dispute_status: string;
          raw_data: Record<string, unknown> | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          credit_report_id: string;
          client_id: string;
          item_type: CreditItemType;
          creditor_name?: string | null;
          account_number_masked?: string | null;
          bureau?: string | null;
          status?: string | null;
          balance?: number | null;
          credit_limit?: number | null;
          date_opened?: string | null;
          date_reported?: string | null;
          is_negative?: boolean;
          dispute_status?: string;
          raw_data?: Record<string, unknown> | null;
        };
        Update: {
          item_type?: CreditItemType;
          creditor_name?: string | null;
          account_number_masked?: string | null;
          bureau?: string | null;
          status?: string | null;
          balance?: number | null;
          credit_limit?: number | null;
          is_negative?: boolean;
          dispute_status?: string;
          raw_data?: Record<string, unknown> | null;
        };
        Relationships: [];
      };
      credit_alerts: {
        Row: {
          id: string;
          client_id: string;
          alert_type: string;
          title: string;
          description: string | null;
          bureau: string | null;
          severity: AlertSeverity;
          is_read: boolean;
          alert_data: Record<string, unknown> | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          alert_type: string;
          title: string;
          description?: string | null;
          bureau?: string | null;
          severity?: AlertSeverity;
          is_read?: boolean;
          alert_data?: Record<string, unknown> | null;
        };
        Update: {
          alert_type?: string;
          title?: string;
          description?: string | null;
          bureau?: string | null;
          severity?: AlertSeverity;
          is_read?: boolean;
          alert_data?: Record<string, unknown> | null;
        };
        Relationships: [];
      };
      disputes: {
        Row: {
          id: string;
          client_id: string;
          credit_item_id: string | null;
          disputefox_dispute_id: string | null;
          bureau: string | null;
          creditor_name: string | null;
          reason: string | null;
          status: DisputeStatus;
          result: string | null;
          sent_at: string | null;
          resolved_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          credit_item_id?: string | null;
          disputefox_dispute_id?: string | null;
          bureau?: string | null;
          creditor_name?: string | null;
          reason?: string | null;
          status?: DisputeStatus;
          result?: string | null;
          sent_at?: string | null;
          resolved_at?: string | null;
        };
        Update: {
          credit_item_id?: string | null;
          disputefox_dispute_id?: string | null;
          bureau?: string | null;
          creditor_name?: string | null;
          reason?: string | null;
          status?: DisputeStatus;
          result?: string | null;
          sent_at?: string | null;
          resolved_at?: string | null;
        };
        Relationships: [];
      };
      integration_sync_log: {
        Row: {
          id: string;
          client_id: string | null;
          integration: IntegrationName;
          action: string;
          status: SyncStatus;
          request_payload: Record<string, unknown> | null;
          response_payload: Record<string, unknown> | null;
          error_message: string | null;
          attempt_count: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          client_id?: string | null;
          integration: IntegrationName;
          action: string;
          status?: SyncStatus;
          request_payload?: Record<string, unknown> | null;
          response_payload?: Record<string, unknown> | null;
          error_message?: string | null;
          attempt_count?: number;
        };
        Update: {
          integration?: IntegrationName;
          action?: string;
          status?: SyncStatus;
          request_payload?: Record<string, unknown> | null;
          response_payload?: Record<string, unknown> | null;
          error_message?: string | null;
          attempt_count?: number;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          client_id: string;
          processor_subscription_id: string | null;
          processor_customer_id: string | null;
          plan_amount: number;
          status: string;
          trial_start: string | null;
          trial_end: string | null;
          current_period_start: string | null;
          current_period_end: string | null;
          canceled_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          processor_subscription_id?: string | null;
          processor_customer_id?: string | null;
          plan_amount?: number;
          status?: string;
          trial_start?: string | null;
          trial_end?: string | null;
          current_period_start?: string | null;
          current_period_end?: string | null;
          canceled_at?: string | null;
        };
        Update: {
          processor_subscription_id?: string | null;
          processor_customer_id?: string | null;
          plan_amount?: number;
          status?: string;
          trial_start?: string | null;
          trial_end?: string | null;
          current_period_start?: string | null;
          current_period_end?: string | null;
          canceled_at?: string | null;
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
export type CreditReport = Database["public"]["Tables"]["credit_reports"]["Row"];
export type CreditItem = Database["public"]["Tables"]["credit_items"]["Row"];
export type CreditAlert = Database["public"]["Tables"]["credit_alerts"]["Row"];
export type Dispute = Database["public"]["Tables"]["disputes"]["Row"];
export type IntegrationSyncLog = Database["public"]["Tables"]["integration_sync_log"]["Row"];
export type Subscription = Database["public"]["Tables"]["subscriptions"]["Row"];
export type StatusHistoryEntry = Database["public"]["Tables"]["status_history"]["Row"];
