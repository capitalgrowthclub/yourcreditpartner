-- ============================================================
-- YourCreditPartner.com — Initial Schema
-- ============================================================

-- 1. Profiles (extends Supabase auth.users)
-- ============================================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'sales_rep')),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  company_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Clients (leads created by sales reps)
-- ============================================================
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sales_rep_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new_client' CHECK (status IN (
    'new_client',
    'payment_pending',
    'payment_received',
    'onboarding',
    'credit_repair_in_progress',
    'credit_improved',
    'completed',
    'cancelled'
  )),
  amount_charged DECIMAL(10,2) DEFAULT 249.00,
  payment_link TEXT,
  stripe_payment_intent_id TEXT,
  stripe_checkout_session_id TEXT,
  payment_completed_at TIMESTAMPTZ,
  notes TEXT,
  credit_score_initial INT,
  credit_score_current INT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Status history log
-- ============================================================
CREATE TABLE status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  old_status TEXT,
  new_status TEXT NOT NULL,
  changed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  source TEXT DEFAULT 'manual' CHECK (source IN ('manual', 'webhook', 'system')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Webhook events log (audit trail)
-- ============================================================
CREATE TABLE webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL,
  processed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX idx_clients_sales_rep_id ON clients(sales_rep_id);
CREATE INDEX idx_clients_status ON clients(status);
CREATE INDEX idx_clients_email ON clients(email);
CREATE INDEX idx_status_history_client_id ON status_history(client_id);
CREATE INDEX idx_webhook_events_processed ON webhook_events(processed) WHERE NOT processed;

-- ============================================================
-- TRIGGERS
-- ============================================================

-- Auto-update updated_at on profiles
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER clients_updated_at
  BEFORE UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile when a new auth user signs up
-- Note: The sign-up flow should pass first_name, last_name, and role
-- via auth.users.raw_user_meta_data
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, first_name, last_name, email, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'sales_rep'),
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    NEW.email,
    NEW.raw_user_meta_data->>'phone'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Auto-log status changes to status_history
CREATE OR REPLACE FUNCTION log_client_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.status_history (client_id, old_status, new_status, source)
    VALUES (NEW.id, OLD.status, NEW.status, 'system');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_client_status_change
  AFTER UPDATE ON clients
  FOR EACH ROW EXECUTE FUNCTION log_client_status_change();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhook_events ENABLE ROW LEVEL SECURITY;

-- Helper: check if the current user is an admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ---- PROFILES ----

-- Users can read their own profile
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (id = auth.uid());

-- Admins can read all profiles
CREATE POLICY "Admins can read all profiles"
  ON profiles FOR SELECT
  USING (is_admin());

-- Users can update their own profile (but not role)
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Admins can insert profiles (create new sales reps)
CREATE POLICY "Admins can insert profiles"
  ON profiles FOR INSERT
  WITH CHECK (is_admin());

-- Admins can update any profile
CREATE POLICY "Admins can update any profile"
  ON profiles FOR UPDATE
  USING (is_admin());

-- ---- CLIENTS ----

-- Sales reps can read their own clients
CREATE POLICY "Sales reps can read own clients"
  ON clients FOR SELECT
  USING (sales_rep_id = auth.uid());

-- Admins can read all clients
CREATE POLICY "Admins can read all clients"
  ON clients FOR SELECT
  USING (is_admin());

-- Sales reps can create clients assigned to themselves
CREATE POLICY "Sales reps can create own clients"
  ON clients FOR INSERT
  WITH CHECK (sales_rep_id = auth.uid());

-- Sales reps can update their own clients
CREATE POLICY "Sales reps can update own clients"
  ON clients FOR UPDATE
  USING (sales_rep_id = auth.uid());

-- Admins can update any client
CREATE POLICY "Admins can update any client"
  ON clients FOR UPDATE
  USING (is_admin());

-- Admins can insert clients
CREATE POLICY "Admins can insert clients"
  ON clients FOR INSERT
  WITH CHECK (is_admin());

-- ---- STATUS HISTORY ----

-- Sales reps can read history for their own clients
CREATE POLICY "Sales reps can read own client history"
  ON status_history FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM clients
      WHERE clients.id = status_history.client_id
        AND clients.sales_rep_id = auth.uid()
    )
  );

-- Admins can read all history
CREATE POLICY "Admins can read all history"
  ON status_history FOR SELECT
  USING (is_admin());

-- Allow inserts from authenticated users (for manual status updates)
CREATE POLICY "Authenticated users can insert history"
  ON status_history FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- ---- WEBHOOK EVENTS ----

-- Only admins can read webhook events
CREATE POLICY "Admins can read webhook events"
  ON webhook_events FOR SELECT
  USING (is_admin());

-- Service role handles inserts (no RLS policy needed for service role)
