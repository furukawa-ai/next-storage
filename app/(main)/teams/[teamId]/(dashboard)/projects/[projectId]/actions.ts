"use server";

import { getImageById } from "@/lib/db/queries/images";
import { getUser } from "@/lib/db/queries/users";
import { findSimilarImagesFromTextQuery } from "@/lib/embed";
import { deleteImageWithFile } from "@/lib/s3";
import { revalidatePath } from "next/cache";

// Define the search result type
type SearchResult = {
  id: number;
  key: string;
  similarity: number;
};

/**
 * Delete an image from the project
 */
export async function deleteProjectImage(
  imageId: string,
  projectId: string,
  teamId: string
) {
  try {
    const user = await getUser();
    if (!user) {
      throw new Error("Unauthorized");
    }

    if (!imageId) {
      throw new Error("Image ID is required");
    }

    // Get the image to get the key
    const image = await getImageById(parseInt(imageId));
    if (!image) {
      throw new Error("Image not found");
    }

    // Delete the image and its file
    await deleteImageWithFile(parseInt(imageId), image.key);

    // Revalidate the project page to show updated images
    revalidatePath(`/teams/${teamId}/projects/${projectId}`);

    return { success: true };
  } catch (error) {
    console.error("Error deleting image:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to delete image"
    );
  }
}

/**
 * Search for similar images using a text query
 */
export async function searchImagesWithText(
  query: string,
  projectId: string
): Promise<SearchResult[]> {
  try {
    if (!query.trim()) {
      return [];
    }

    const results = await findSimilarImagesFromTextQuery(
      query,
      parseInt(projectId)
    );

    return results;
  } catch (error) {
    console.error("Error searching images:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to search images"
    );
  }
}
