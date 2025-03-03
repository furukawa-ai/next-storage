"use server";

import { getTeamById } from "@/lib/db/queries/teams";
import { createCheckoutSession } from "@/lib/payments/stripe";

export const checkoutAction = async (formData: FormData) => {
  const priceId = formData.get("priceId") as string;
  const teamId = formData.get("teamId") as string;
  const team = await getTeamById(parseInt(teamId));
  await createCheckoutSession({ team: team, priceId });
};
