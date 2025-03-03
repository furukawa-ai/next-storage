-- Add the project URL to the vault for local Supabase stack
select
  vault.create_secret('project_url', 'http://api.supabase.internal:8000');
