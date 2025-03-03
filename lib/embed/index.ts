import { and, cosineDistance, desc, eq, gt, sql } from "drizzle-orm";
import { VoyageAIClient } from "voyageai";
import { db } from "../db/drizzle";
import { images } from "../db/schema";

const voyageClient = new VoyageAIClient({ apiKey: process.env.VOYAGE_API_KEY });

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
    model: "voyage-multimodal-3",
  });
  if (!data || !data[0].embedding) {
    throw new Error("No data returned from VoyageAI");
  }
  return data[0].embedding;
}

export async function findSimilarImagesFromBuffer(
  input: Buffer,
  projectId: number
) {
  const embedding = await generateEmbeddingFromBuffer(input);
  const similarity = sql<number>`1 - (${cosineDistance(
    images.embedding,
    embedding
  )})`;

  const similarImages = await db
    .select({
      id: images.id,
      key: images.key,
      similarity,
    })
    .from(images)
    .where(and(eq(images.projectId, projectId), gt(similarity, 0.5)))
    .orderBy(desc(similarity))
    .limit(6);
  return similarImages;
}
