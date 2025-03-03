-- Function to process embedding jobs
create or replace function util.process_embedding_jobs()
returns void
language plpgsql
as $$
declare
  batch_size int = 10;
  job_count int = 0;
  job_id text;
  job_payload jsonb;
  jobs jsonb[] = array[]::jsonb[];
begin
  -- Process up to batch_size jobs
  for job_id, job_payload in
    select id, message from pgmq.read('embedding_jobs', batch_size)
  loop
    jobs = array_append(jobs, job_payload);
    job_count = job_count + 1;
  end loop;

  -- If there are jobs to process, invoke the Edge Function
  if job_count > 0 then
    perform util.invoke_edge_function(
      name => 'embed',
      body => jsonb_build_object('jobs', jobs)
    );
  end if;
end;
$$;

-- Schedule the job to run every 10 seconds
select cron.schedule(
  'process-embedding-jobs',
  '*/10 * * * * *',
  'select util.process_embedding_jobs()'
); 