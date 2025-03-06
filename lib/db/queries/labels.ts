import { desc, eq } from "drizzle-orm";
import { db } from "../drizzle";
import { labels, NewLabel } from "../schema";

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

export async function upsertLabel(data: NewLabel) {
  return db
    .insert(labels)
    .values(data)
    .onConflictDoUpdate({ target: [labels.id], set: data })
    .returning()
    .then((res) => res[0]);
}

export async function deleteLabel(id: number) {
  return db
    .delete(labels)
    .where(eq(labels.id, id))
    .returning()
    .then((res) => res[0]);
}
