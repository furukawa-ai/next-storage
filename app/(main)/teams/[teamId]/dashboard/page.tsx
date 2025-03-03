import { redirect } from "next/navigation";
import { Settings } from "./settings";
import { getTeamById } from "@/lib/db/queries/teams";
import { getUser } from "@/lib/db/queries/users";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ teamId: string }>;
}) {
  const user = await getUser();

  if (!user) {
    redirect("/sign-in");
  }

  const teamId = (await params).teamId;

  const teamData = await getTeamById(parseInt(teamId));

  return <Settings teamData={teamData} />;
}
