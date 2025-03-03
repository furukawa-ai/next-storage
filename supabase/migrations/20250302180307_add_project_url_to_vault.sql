-- Create a table to store configuration values
CREATE TABLE IF NOT EXISTS util.config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Add the project URL to the config table
INSERT INTO util.config (key, value)
VALUES ('project_url', 'http://api.supabase.internal:8000')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- Grant access to the util schema functions and tables
GRANT USAGE ON SCHEMA util TO authenticated, anon, service_role;
GRANT SELECT ON util.config TO authenticated, anon, service_role; 