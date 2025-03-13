"use server";

import { findSimilarImagesFromTextQuery, SearchResult } from "@/lib/embed";

export async function searchImagesWithText(
  query: string,
  projectId: string
): Promise<SearchResult[]> {
  if (!query.trim()) return [];

  const results = await findSimilarImagesFromTextQuery(
    query,
    parseInt(projectId)
  );

  return results;
}
