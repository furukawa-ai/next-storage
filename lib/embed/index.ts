import { and, cosineDistance, desc, eq, gt, sql } from "drizzle-orm";
import { VoyageAIClient } from "voyageai";
import { db } from "../db/drizzle";
import { images, labels } from "../db/schema";

const voyageClient = new VoyageAIClient({ apiKey: process.env.VOYAGE_API_KEY });
const MODEL_NAME = "voyage-multimodal-3";
const SIMILARITY_THRESHOLD = 0.001;
const RESULTS_LIMIT = 6;

/**
 * Generates an embedding vector from text input
 */
export async function generateEmbeddingFromText(
  input: string
): Promise<number[]> {
  const { data } = await voyageClient.multimodalEmbed({
    inputs: [{ content: [{ type: "text", text: input }] }],
    model: MODEL_NAME,
  });

  if (!data || !data[0].embedding) {
    throw new Error("No data returned from VoyageAI");
  }

  return data[0].embedding;
}

/**
 * Generates an embedding vector from an image buffer
 */
export async function generateEmbeddingFromBuffer(
  input: Buffer
): Promise<number[]> {
  const { data } = await voyageClient.multimodalEmbed({
    inputs: [
      {
        content: [
          {
            type: "image_base64",
            imageBase64: `data:image/jpeg;base64,${input.toString("base64")}`,
          },
        ],
      },
    ],
    model: MODEL_NAME,
  });

  if (!data || !data[0].embedding) {
    throw new Error("No data returned from VoyageAI");
  }

  return data[0].embedding;
}

/**
 * Finds similar images based on embedding similarity
 */
async function findSimilarImages(embedding: number[], projectId: number) {
  const similarity = sql<number>`1 - (${cosineDistance(
    images.embedding,
    embedding
  )})`;

  return db
    .select({
      image: images,
      label: labels,
      similarity,
    })
    .from(images)
    .where(
      and(eq(images.projectId, projectId), gt(similarity, SIMILARITY_THRESHOLD))
    )
    .orderBy(desc(similarity))
    .limit(RESULTS_LIMIT)
    .leftJoin(labels, eq(images.labelId, labels.id))
    .then((res) =>
      res.map((r) => ({
        ...r.image,
        label: r.label,
        similarity: r.similarity,
      }))
    );
}

/**
 * Finds similar images using an image buffer as input
 */
export async function findSimilarImagesFromImageBuffer(
  input: Buffer,
  projectId: number
) {
  const embedding = await generateEmbeddingFromBuffer(input);
  return findSimilarImages(embedding, projectId);
}

/**
 * Finds similar images using a text query as input
 */
export async function findSimilarImagesFromTextQuery(
  query: string,
  projectId: number
) {
  const embedding = await generateEmbeddingFromText(query);
  return findSimilarImages(embedding, projectId);
}

export type SearchResult = Awaited<
  ReturnType<typeof findSimilarImagesFromTextQuery>
>[number];
