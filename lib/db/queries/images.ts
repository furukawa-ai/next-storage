import { deleteFileFromS3 } from "@/lib/s3";
import { desc, eq } from "drizzle-orm";
import { db } from "../drizzle";
import { images, type NewImageType } from "../schema";

export async function getImagesForProject(projectId: number, limit?: number) {
  return db.query.images.findMany({
    where: eq(images.projectId, projectId),
    orderBy: desc(images.createdAt),
    limit,
    with: {
      label: true,
    },
  });
}

export type ImageWithLabel = Awaited<
  ReturnType<typeof getImagesForProject>
>[number];

export async function getImageById(imageId: number) {
  return db
    .select()
    .from(images)
    .where(eq(images.id, imageId))
    .then((res) => res[0] || null);
}

export async function createImage(data: NewImageType) {
  return db
    .insert(images)
    .values(data)
    .returning()
    .then((res) => res[0]);
}

export async function deleteImage(id: number) {
  const deletedImage = await db
    .delete(images)
    .where(eq(images.id, id))
    .returning()
    .then((res) => res[0]);
  await deleteFileFromS3(deletedImage.key);
  return deletedImage;
}

export async function updateImage(id: number, data: Partial<NewImageType>) {
  return db
    .update(images)
    .set(data)
    .where(eq(images.id, id))
    .returning()
    .then((res) => res[0]);
}
