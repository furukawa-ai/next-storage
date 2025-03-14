"use server";

import { db } from "@/lib/db/drizzle";
import { projects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
export async function renameProjectForm(formData: FormData) {
  const name = formData.get("name") as string;
  const projectId = formData.get("projectId");
  if (!name || !projectId) {
    throw new Error("Name and projectId are required");
  }
  const [project] = await db
    .update(projects)
    .set({ name })
    .where(eq(projects.id, parseInt(projectId as string)))
    .returning();
  redirect(`/teams/${project.teamId}/projects/${project.id}`);
}
