-- Create a table for documents with an embedding column
create table documents (
  id serial primary key,
  title text not null,
  content text not null,
  embedding vector(1536) -- OpenAI embeddings are 1536 dimensions
);

-- Function to generate input for embedding
create or replace function embedding_input(record documents)
returns text
language plpgsql
as $$
begin
  -- Concatenate title and content for embedding
  return record.title || ' ' || record.content;
end;
$$;

-- Trigger to enqueue embedding jobs on insert
create trigger embed_documents_on_insert
  after insert
  on documents
  for each row
  execute function util.queue_embeddings('embedding_input', 'embedding');

-- Trigger to enqueue embedding jobs on update
create trigger embed_documents_on_update
  after update of title, content -- must match the columns in embedding_input()
  on documents
  for each row
  execute function util.queue_embeddings('embedding_input', 'embedding');

-- Trigger to clear the embedding column on update
create trigger clear_document_embedding_on_update
  before update of title, content -- must match the columns in embedding_input()
  on documents
  for each row
  execute function util.clear_column('embedding'); 