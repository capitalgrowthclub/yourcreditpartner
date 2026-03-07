-- ============================================================
-- Migration 004: Expanded schema for full lifecycle tracking
-- ============================================================

-- --------------------------------------------------------
-- 1. Add integration tracking columns to clients
-- --------------------------------------------------------
ALTER TABLE clients
  ADD COLUMN customer_profile_id UUID REFERENCES profiles(id),
  ADD COLUMN ghl_contact_id TEXT,
  ADD COLUMN ghl_synced_at TIMESTAMPTZ,
  ADD COLUMN credonit_invite_sent_at TIMESTAMPTZ,
  ADD COLUMN credonit_signup_completed_at TIMESTAMPTZ,
  ADD COLUMN array_customer_id TEXT,
  ADD COLUMN array_first_pull_at TIMESTAMPTZ,
  ADD COLUMN array_last_pull_at TIMESTAMPTZ,
  ADD COLUMN disputefox_client_id TEXT,
  ADD COLUMN disputefox_synced_at TIMESTAMPTZ,
  ADD COLUMN trial_start_date DATE,
  ADD COLUMN trial_end_date DATE,
  ADD COLUMN subscription_status TEXT NOT NULL DEFAULT 'none'
    CHECK (subscription_status IN ('none', 'trial', 'active', 'past_due', 'canceled'));

-- Rename stripe-specific payment columns to be processor-agnostic
ALTER TABLE clients RENAME COLUMN stripe_payment_intent_id TO payment_intent_id;
ALTER TABLE clients RENAME COLUMN stripe_checkout_session_id TO checkout_session_id;

-- Drop the old status CHECK constraint and expand allowed values
ALTER TABLE clients DROP CONSTRAINT IF EXISTS clients_status_check;
ALTER TABLE clients ADD CONSTRAINT clients_status_check
  CHECK (status IN (
    'new_client',
    'payment_pending',
    'payment_received',
    'onboarding',
    'credonit_invited',
    'credonit_signup_complete',
    'identity_verified',
    'first_pull_complete',
    'credit_repair_in_progress',
    'credit_improved',
    'completed',
    'cancelled'
  ));

-- Update profiles role CHECK to allow 'customer'
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE profiles ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('admin', 'sales_rep', 'customer'));

-- --------------------------------------------------------
-- 2. Credit reports table
-- --------------------------------------------------------
CREATE TABLE credit_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  array_report_id TEXT,
  pull_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  report_type TEXT NOT NULL DEFAULT 'initial'
    CHECK (report_type IN ('initial', 'monthly_refresh', 'alert_triggered')),
  score_equifax INT,
  score_experian INT,
  score_transunion INT,
  report_data JSONB,
  summary JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_credit_reports_client ON credit_reports(client_id);
CREATE INDEX idx_credit_reports_pull_date ON credit_reports(pull_date);

-- --------------------------------------------------------
-- 3. Credit items table (tradelines, inquiries, derogatories)
-- --------------------------------------------------------
CREATE TABLE credit_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  credit_report_id UUID NOT NULL REFERENCES credit_reports(id) ON DELETE CASCADE,
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL
    CHECK (item_type IN ('tradeline', 'inquiry', 'derogatory', 'public_record')),
  creditor_name TEXT,
  account_number_masked TEXT,
  bureau TEXT
    CHECK (bureau IN ('equifax', 'experian', 'transunion', 'all')),
  status TEXT,
  balance DECIMAL(12,2),
  credit_limit DECIMAL(12,2),
  date_opened DATE,
  date_reported DATE,
  is_negative BOOLEAN NOT NULL DEFAULT FALSE,
  dispute_status TEXT NOT NULL DEFAULT 'none'
    CHECK (dispute_status IN ('none', 'pending', 'in_progress', 'resolved', 'deleted')),
  raw_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_credit_items_client ON credit_items(client_id);
CREATE INDEX idx_credit_items_report ON credit_items(credit_report_id);
CREATE INDEX idx_credit_items_negative ON credit_items(client_id) WHERE is_negative = TRUE;

-- --------------------------------------------------------
-- 4. Credit alerts table
-- --------------------------------------------------------
CREATE TABLE credit_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL
    CHECK (alert_type IN ('new_inquiry', 'score_change', 'new_account', 'delinquency', 'collection', 'public_record', 'account_update', 'other')),
  title TEXT NOT NULL,
  description TEXT,
  bureau TEXT,
  severity TEXT NOT NULL DEFAULT 'info'
    CHECK (severity IN ('info', 'warning', 'critical')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  alert_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_credit_alerts_client ON credit_alerts(client_id);
CREATE INDEX idx_credit_alerts_unread ON credit_alerts(client_id) WHERE is_read = FALSE;

-- --------------------------------------------------------
-- 5. Disputes table
-- --------------------------------------------------------
CREATE TABLE disputes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  credit_item_id UUID REFERENCES credit_items(id),
  disputefox_dispute_id TEXT,
  bureau TEXT,
  creditor_name TEXT,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued', 'sent', 'in_review', 'resolved', 'deleted', 'failed')),
  result TEXT
    CHECK (result IN ('removed', 'updated', 'verified') OR result IS NULL),
  sent_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_disputes_client ON disputes(client_id);

-- --------------------------------------------------------
-- 6. Integration sync log
-- --------------------------------------------------------
CREATE TABLE integration_sync_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  integration TEXT NOT NULL
    CHECK (integration IN ('ghl', 'array', 'disputefox', 'payment')),
  action TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('success', 'failed', 'pending', 'retrying')),
  request_payload JSONB,
  response_payload JSONB,
  error_message TEXT,
  attempt_count INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sync_log_client ON integration_sync_log(client_id);
CREATE INDEX idx_sync_log_failed ON integration_sync_log(status) WHERE status = 'failed';

-- --------------------------------------------------------
-- 7. Subscriptions table
-- --------------------------------------------------------
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  processor_subscription_id TEXT UNIQUE,
  processor_customer_id TEXT,
  plan_amount INT NOT NULL DEFAULT 4700,
  status TEXT NOT NULL DEFAULT 'trialing'
    CHECK (status IN ('trialing', 'active', 'past_due', 'canceled', 'unpaid')),
  trial_start TIMESTAMPTZ,
  trial_end TIMESTAMPTZ,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  canceled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_client ON subscriptions(client_id);

-- --------------------------------------------------------
-- 8. RLS policies for new tables
-- --------------------------------------------------------

-- Credit reports: customers see own, admins see all
ALTER TABLE credit_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can view own credit reports"
  ON credit_reports FOR SELECT
  USING (
    client_id IN (
      SELECT id FROM clients WHERE customer_profile_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all credit reports"
  ON credit_reports FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Sales reps can view their clients credit reports"
  ON credit_reports FOR SELECT
  USING (
    client_id IN (
      SELECT id FROM clients WHERE sales_rep_id = auth.uid()
    )
  );

-- Credit items: same pattern
ALTER TABLE credit_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can view own credit items"
  ON credit_items FOR SELECT
  USING (
    client_id IN (
      SELECT id FROM clients WHERE customer_profile_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all credit items"
  ON credit_items FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Credit alerts: customers see own, admins see all
ALTER TABLE credit_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can view own alerts"
  ON credit_alerts FOR SELECT
  USING (
    client_id IN (
      SELECT id FROM clients WHERE customer_profile_id = auth.uid()
    )
  );

CREATE POLICY "Customers can update own alerts"
  ON credit_alerts FOR UPDATE
  USING (
    client_id IN (
      SELECT id FROM clients WHERE customer_profile_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all alerts"
  ON credit_alerts FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Disputes: customers see own (simplified), admins see all
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can view own disputes"
  ON disputes FOR SELECT
  USING (
    client_id IN (
      SELECT id FROM clients WHERE customer_profile_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all disputes"
  ON disputes FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Subscriptions: customers see own, admins see all
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can view own subscription"
  ON subscriptions FOR SELECT
  USING (
    client_id IN (
      SELECT id FROM clients WHERE customer_profile_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all subscriptions"
  ON subscriptions FOR ALL
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Integration sync log: admins only
ALTER TABLE integration_sync_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view sync logs"
  ON integration_sync_log FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  );
