"use server";

import { validatedActionWithUser } from "@/lib/auth/middleware";
import { db } from "@/lib/db/drizzle";
import { logActivity } from "@/lib/db/queries/activity-logs";
import { getAllTeams } from "@/lib/db/queries/teams";
import { ActivityType, users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Invalid email address"),
});

export const updateAccount = validatedActionWithUser(
  schema,
  async ({ name, email }, _, user) => {
    const teams = await getAllTeams(user.id);

    await Promise.all([
      db.update(users).set({ name, email }).where(eq(users.id, user.id)),
      Promise.all(
        teams.map((team) =>
          logActivity(team.id, user.id, ActivityType.UPDATE_ACCOUNT)
        )
      ),
    ]);

    return { success: "Account updated successfully." };
  }
);
