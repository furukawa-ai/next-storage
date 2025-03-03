import { verifyToken } from "@/lib/auth/session";
import { and, desc, eq, isNull } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "./drizzle";
import {
  activityLogs,
  images,
  projects,
  teamMembers,
  teams,
  users,
} from "./schema";

export async function getUser() {
  const sessionCookie = (await cookies()).get("session");
  if (!sessionCookie || !sessionCookie.value) {
    return null;
  }

  const sessionData = await verifyToken(sessionCookie.value);
  if (
    !sessionData ||
    !sessionData.user ||
    typeof sessionData.user.id !== "number"
  ) {
    return null;
  }

  if (new Date(sessionData.expires) < new Date()) {
    return null;
  }

  const user = await db
    .select()
    .from(users)
    .where(and(eq(users.id, sessionData.user.id), isNull(users.deletedAt)))
    .limit(1);

  if (user.length === 0) {
    return null;
  }

  return user[0];
}

export async function getTeamByStripeCustomerId(customerId: string) {
  const result = await db
    .select()
    .from(teams)
    .where(eq(teams.stripeCustomerId, customerId))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function updateTeamSubscription(
  teamId: number,
  subscriptionData: {
    stripeSubscriptionId: string | null;
    stripeProductId: string | null;
    planName: string | null;
    subscriptionStatus: string;
  }
) {
  await db
    .update(teams)
    .set({
      ...subscriptionData,
      updatedAt: new Date(),
    })
    .where(eq(teams.id, teamId));
}

export async function getUserWithTeam(userId: number) {
  const result = await db
    .select({
      user: users,
      teamId: teamMembers.teamId,
    })
    .from(users)
    .leftJoin(teamMembers, eq(users.id, teamMembers.userId))
    .where(eq(users.id, userId))
    .limit(1);

  return result[0];
}

export async function getActivityLogs() {
  const user = await getUser();
  if (!user) {
    throw new Error("User not authenticated");
  }

  return await db
    .select({
      id: activityLogs.id,
      action: activityLogs.action,
      timestamp: activityLogs.timestamp,
      ipAddress: activityLogs.ipAddress,
      userName: users.name,
    })
    .from(activityLogs)
    .leftJoin(users, eq(activityLogs.userId, users.id))
    .where(eq(activityLogs.userId, user.id))
    .orderBy(desc(activityLogs.timestamp))
    .limit(10);
}

export async function getTeamForUser(userId: number) {
  const result = await db.query.users.findFirst({
    where: eq(users.id, userId),
    with: {
      teamMembers: {
        with: {
          team: {
            with: {
              teamMembers: {
                with: {
                  user: {
                    columns: {
                      id: true,
                      name: true,
                      email: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  return result?.teamMembers[0]?.team || null;
}

export async function getTeamById(teamId: number) {
  const result = await db
    .select()
    .from(teams)
    .where(eq(teams.id, teamId))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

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

// Image storage related queries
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

export async function getAllTeamsForUser(userId: number) {
  const result = await db.query.users.findFirst({
    where: eq(users.id, userId),
    with: {
      teamMembers: {
        with: {
          team: true,
        },
      },
    },
  });

  return result?.teamMembers.map((member) => member.team) || [];
}
