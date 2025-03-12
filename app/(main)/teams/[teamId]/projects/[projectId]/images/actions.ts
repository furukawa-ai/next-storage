"use server";

import { deleteImage } from "@/lib/db/queries/images";
import { getUser } from "@/lib/db/queries/users";
import {
  findSimilarImagesFromTextQuery,
  type SearchResults,
} from "@/lib/embed";
import { revalidatePath } from "next/cache";

export async function deleteImages(
  ids: number[],
  projectId: string,
  teamId: string
) {
  const user = await getUser();
  if (!user) throw new Error("Unauthorized");

  await Promise.all(ids.map(async (id) => await deleteImage(id)));

  revalidatePath(`/teams/${teamId}/projects/${projectId}`);
  return { success: true };
}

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
