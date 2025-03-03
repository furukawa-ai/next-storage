"use server";

import { redirect } from "next/navigation";
import { getTeamById } from "../db/queries/teams";
import { createCheckoutSession, createCustomerPortalSession } from "./stripe";

export const checkoutAction = async (formData: FormData) => {
  const priceId = formData.get("priceId") as string;
  const teamId = formData.get("teamId") as string;
  const team = await getTeamById(parseInt(teamId));
  await createCheckoutSession({ team: team, priceId });
};

export const customerPortalAction = async (formData: FormData) => {
  const teamId = formData.get("teamId") as string;
  const team = await getTeamById(parseInt(teamId));
  const portalSession = await createCustomerPortalSession(team);
  redirect(portalSession.url);
};
