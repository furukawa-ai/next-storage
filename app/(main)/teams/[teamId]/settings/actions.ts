"use server";

import { validatedActionWithUser } from "@/lib/auth/middleware";
import { db } from "@/lib/db/drizzle";
import { logActivity } from "@/lib/db/queries/activity-logs";
import { getTeamById } from "@/lib/db/queries/teams";
import { ActivityType, invitations, teamMembers, users } from "@/lib/db/schema";
import { createCustomerPortalSession } from "@/lib/payments/stripe";
import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { z } from "zod";

export const customerPortalAction = async (formData: FormData) => {
  const teamId = formData.get("teamId") as string;
  const team = await getTeamById(parseInt(teamId));
  const portalSession = await createCustomerPortalSession(team);
  redirect(portalSession.url);
};

const inviteTeamMemberSchema = z.object({
  email: z.string().email("Invalid email address"),
  role: z.enum(["member", "owner"]),
  teamId: z.number(),
});

export const inviteTeamMember = validatedActionWithUser(
  inviteTeamMemberSchema,
  async ({ email, role, teamId }, _, user) => {
    const team = await getTeamById(teamId);
    if (!team?.id) {
      return { error: "User is not part of a team" };
    }

    const existingMember = await db
      .select()
      .from(users)
      .leftJoin(teamMembers, eq(users.id, teamMembers.userId))
      .where(and(eq(users.email, email), eq(teamMembers.teamId, team.id)))
      .limit(1);
    if (existingMember.length > 0) {
      return { error: "User is already a member of this team" };
    }

    // Check if there's an existing invitation
    const existingInvitation = await db
      .select()
      .from(invitations)
      .where(
        and(
          eq(invitations.email, email),
          eq(invitations.teamId, team.id),
          eq(invitations.status, "pending")
        )
      )
      .limit(1);
    if (existingInvitation.length > 0) {
      return { error: "An invitation has already been sent to this email" };
    }

    // Create a new invitation
    await db.insert(invitations).values({
      teamId: team.id,
      email,
      role,
      invitedBy: user.id,
      status: "pending",
    });
    await logActivity(team.id, user.id, ActivityType.INVITE_TEAM_MEMBER);

    // TODO: Send invitation email and include ?inviteId={id} to sign-up URL
    // await sendInvitationEmail(email, team.name, role)

    return { success: "Invitation sent successfully" };
  }
);

const removeTeamMemberSchema = z.object({
  memberId: z.number(),
  teamId: z.number(),
});

export const removeTeamMember = validatedActionWithUser(
  removeTeamMemberSchema,
  async ({ memberId, teamId }, _, user) => {
    const team = await getTeamById(teamId);
    if (!team?.id) {
      return { error: "User is not part of a team" };
    }

    await db
      .delete(teamMembers)
      .where(
        and(eq(teamMembers.id, memberId), eq(teamMembers.teamId, team.id))
      );
    await logActivity(team.id, user.id, ActivityType.REMOVE_TEAM_MEMBER);

    return { success: "Team member removed successfully" };
  }
);
