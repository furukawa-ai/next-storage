"use server";

import {
  findSimilarImagesFromTextQuery,
  type SearchResults,
} from "@/lib/embed";

export async function searchImagesWithText(
  query: string,
  projectId: string
): Promise<SearchResults> {
  if (!query.trim()) return [];

  const results = await findSimilarImagesFromTextQuery(
    query,
    parseInt(projectId)
  );

  return results;
}
