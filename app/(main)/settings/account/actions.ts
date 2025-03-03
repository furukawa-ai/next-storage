"use server";

import { validatedActionWithUser } from "@/lib/auth/middleware";
import { comparePasswords, hashPassword } from "@/lib/auth/session";
import { db } from "@/lib/db/drizzle";
import { logActivity } from "@/lib/db/queries/activity-logs";
import { getAllTeams } from "@/lib/db/queries/teams";
import { ActivityType, teamMembers, users } from "@/lib/db/schema";
import { and, eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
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

const updatePasswordSchema = z
  .object({
    currentPassword: z.string().min(8).max(100),
    newPassword: z.string().min(8).max(100),
    confirmPassword: z.string().min(8).max(100),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const updatePassword = validatedActionWithUser(
  updatePasswordSchema,
  async ({ currentPassword, newPassword }, _, user) => {
    const isPasswordValid = await comparePasswords(
      currentPassword,
      user.passwordHash
    );

    if (!isPasswordValid) {
      return { error: "Current password is incorrect." };
    }

    if (currentPassword === newPassword) {
      return {
        error: "New password must be different from the current password.",
      };
    }

    const newPasswordHash = await hashPassword(newPassword);
    const teams = await getAllTeams(user.id);

    await db
      .update(users)
      .set({ passwordHash: newPasswordHash })
      .where(eq(users.id, user.id));
    await Promise.all(
      teams.map((team) =>
        logActivity(team.id, user.id, ActivityType.UPDATE_PASSWORD)
      )
    );

    return { success: "Password updated successfully." };
  }
);

const deleteAccountSchema = z.object({
  password: z.string().min(8).max(100),
});

export const deleteAccount = validatedActionWithUser(
  deleteAccountSchema,
  async (data, _, user) => {
    const { password } = data;

    const isPasswordValid = await comparePasswords(password, user.passwordHash);
    if (!isPasswordValid) {
      return { error: "Incorrect password. Account deletion failed." };
    }

    const teams = await getAllTeams(user.id);

    await Promise.all(
      teams.map((team) =>
        logActivity(team.id, user.id, ActivityType.DELETE_ACCOUNT)
      )
    );

    // Soft delete
    await db
      .update(users)
      .set({
        deletedAt: sql`CURRENT_TIMESTAMP`,
        email: sql`CONCAT(email, '-', id, '-deleted')`, // Ensure email uniqueness
      })
      .where(eq(users.id, user.id));

    await Promise.all(
      teams.map((team) =>
        db
          .delete(teamMembers)
          .where(
            and(
              eq(teamMembers.userId, user.id),
              eq(teamMembers.teamId, team.id)
            )
          )
      )
    );

    (await cookies()).delete("session");
    redirect("/sign-in");
  }
);
