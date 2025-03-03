"use server";

import { getSession } from "@/lib/auth/session";
import { db } from "@/lib/db/drizzle";
import {
  ActivityType,
  activityLogs,
  teamMembers,
  teams,
} from "@/lib/db/schema";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const teamSchema = z.object({
  name: z
    .string()
    .min(1, "Team name is required")
    .max(100, "Team name is too long"),
});

type ActionState = {
  error?: string;
  success?: string;
};

async function logActivity(
  teamId: number | null | undefined,
  userId: number,
  type: ActivityType,
  ipAddress?: string
) {
  if (teamId === null || teamId === undefined) {
    return;
  }
  await db.insert(activityLogs).values({
    teamId,
    userId,
    action: type,
    ipAddress: ipAddress || "",
  });
}

export async function createTeam(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    // Get the current user session
    const session = await getSession();
    if (!session) {
      return {
        error: "You must be logged in to create a team",
      };
    }

    // Validate form data
    const validatedFields = teamSchema.safeParse({
      name: formData.get("name"),
    });

    if (!validatedFields.success) {
      return {
        error: validatedFields.error.errors[0].message,
      };
    }

    // Create the team
    const [createdTeam] = await db
      .insert(teams)
      .values({
        name: validatedFields.data.name,
      })
      .returning();

    if (!createdTeam) {
      return {
        error: "Failed to create team. Please try again.",
      };
    }

    // Add the current user as a team owner
    await db.insert(teamMembers).values({
      userId: session.user.id,
      teamId: createdTeam.id,
      role: "owner",
    });

    // Log the activity
    await logActivity(
      createdTeam.id,
      session.user.id,
      ActivityType.CREATE_TEAM
    );

    // Revalidate the teams page
    revalidatePath("/teams");

    return {
      success: "Team created successfully",
    };
  } catch (error) {
    console.error("Error creating team:", error);
    return {
      error: "Failed to create team. Please try again.",
    };
  }
}
