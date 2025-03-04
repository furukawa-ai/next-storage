import { desc, eq } from "drizzle-orm";
import { db } from "../drizzle";
import { labels } from "../schema";

export async function getLabelsForProject(projectId: number) {
  return db
    .select()
    .from(labels)
    .where(eq(labels.projectId, projectId))
    .orderBy(desc(labels.name));
}

export async function getLabelById(labelId: number) {
  return db
    .select()
    .from(labels)
    .where(eq(labels.id, labelId))
    .then((res) => res[0] || null);
}

export async function createLabel(
  projectId: number,
  labelData: {
    name: string;
    color: string;
  }
) {
  return db
    .insert(labels)
    .values({
      projectId,
      ...labelData,
    })
    .returning()
    .then((res) => res[0]);
}

export async function updateLabel(
  labelId: number,
  labelData: {
    name?: string;
    color?: string;
  }
) {
  return db
    .update(labels)
    .set({ ...labelData })
    .where(eq(labels.id, labelId))
    .returning()
    .then((res) => res[0]);
}

export async function deleteLabel(labelId: number) {
  return db.delete(labels).where(eq(labels.id, labelId));
}
