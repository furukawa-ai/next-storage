-- Drop the existing index first
DROP INDEX IF EXISTS "embeddingIndex";

-- Recreate the column with the correct dimensions
ALTER TABLE "images" DROP COLUMN IF EXISTS "embedding";
ALTER TABLE "images" ADD COLUMN "embedding" vector(1024);

-- Recreate the index
CREATE INDEX "embeddingIndex" ON "images" USING hnsw ("embedding" vector_cosine_ops); 