import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "../drizzle";
import { projects } from "../schema";

// Project-related queries
export async function getProjectsForTeam(teamId: number) {
  return await db
    .select()
    .from(projects)
    .where(and(eq(projects.teamId, teamId), isNull(projects.deletedAt)))
    .orderBy(desc(projects.updatedAt));
}

export async function getProjectById(projectId: number) {
  const result = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), isNull(projects.deletedAt)))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function createProject(
  teamId: number,
  projectData: {
    name: string;
    description?: string;
    status?: string;
  }
) {
  const result = await db
    .insert(projects)
    .values({
      teamId,
      name: projectData.name,
      description: projectData.description,
      status: projectData.status || "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    })
    .returning();

  return result[0];
}

export async function updateProject(
  projectId: number,
  projectData: {
    name?: string;
    description?: string;
    status?: string;
  }
) {
  const result = await db
    .update(projects)
    .set({
      ...projectData,
      updatedAt: new Date(),
    })
    .where(and(eq(projects.id, projectId), isNull(projects.deletedAt)))
    .returning();

  return result[0];
}

export async function deleteProject(projectId: number) {
  await db
    .update(projects)
    .set({
      deletedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(projects.id, projectId));
}
