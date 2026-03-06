-- ============================================================
-- Migration 003: Add completed_at to clients
-- ============================================================

-- Add completed_at column (null = still in progress)
ALTER TABLE clients
  ADD COLUMN completed_at TIMESTAMPTZ;

-- Trigger: auto-set completed_at when status changes to 'completed',
-- clear it if status moves away from 'completed'
CREATE OR REPLACE FUNCTION handle_client_completed()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' AND (OLD.status IS DISTINCT FROM 'completed') THEN
    NEW.completed_at := NOW();
  ELSIF OLD.status = 'completed' AND NEW.status != 'completed' THEN
    NEW.completed_at := NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_client_completed
  BEFORE UPDATE ON clients
  FOR EACH ROW
  EXECUTE FUNCTION handle_client_completed();
