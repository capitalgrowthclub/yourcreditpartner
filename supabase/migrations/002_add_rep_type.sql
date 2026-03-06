-- ============================================================
-- Migration 002: Add rep_type to profiles
-- ============================================================

-- Add rep_type column (defaults to high_ticket_sales for existing reps)
ALTER TABLE profiles
  ADD COLUMN rep_type TEXT NOT NULL DEFAULT 'high_ticket_sales'
  CHECK (rep_type IN ('high_ticket_sales', 'loan_officer'));

-- Update the handle_new_user trigger to include rep_type from user_metadata
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, first_name, last_name, email, phone, rep_type)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'sales_rep'),
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    NEW.email,
    NEW.raw_user_meta_data->>'phone',
    COALESCE(NEW.raw_user_meta_data->>'rep_type', 'high_ticket_sales')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
