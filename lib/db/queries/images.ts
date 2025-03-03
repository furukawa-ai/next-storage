import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "../drizzle";
import { images } from "../schema";

export async function getImagesForProject(projectId: number) {
  return db
    .select()
    .from(images)
    .where(and(eq(images.projectId, projectId), isNull(images.deletedAt)))
    .orderBy(desc(images.createdAt));
}

export async function getImageById(imageId: number) {
  return db
    .select()
    .from(images)
    .where(and(eq(images.id, imageId), isNull(images.deletedAt)))
    .then((res) => res[0] || null);
}

export async function createImage(
  projectId: number,
  imageData: {
    name: string;
    key: string;
    size?: number;
    mimeType?: string;
    embedding?: number[];
  }
) {
  return db
    .insert(images)
    .values({
      projectId,
      ...imageData,
    })
    .returning()
    .then((res) => res[0]);
}

export async function updateImage(
  imageId: number,
  imageData: {
    name?: string;
    key?: string;
    size?: number;
    mimeType?: string;
  }
) {
  return db
    .update(images)
    .set({
      ...imageData,
      updatedAt: new Date(),
    })
    .where(and(eq(images.id, imageId), isNull(images.deletedAt)))
    .returning()
    .then((res) => res[0]);
}

export async function deleteImage(imageId: number) {
  return db
    .update(images)
    .set({
      deletedAt: new Date(),
    })
    .where(eq(images.id, imageId))
    .returning()
    .then((res) => res[0]);
}
