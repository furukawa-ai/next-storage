"use server";

import { getImageById, getUser } from "@/lib/db/queries";
import { deleteImageWithFile } from "@/lib/s3";
import { revalidatePath } from "next/cache";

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
    revalidatePath(`/${teamId}/${projectId}`);

    return { success: true };
  } catch (error) {
    console.error("Error deleting image:", error);
    throw new Error(
      error instanceof Error ? error.message : "Failed to delete image"
    );
  }
}
