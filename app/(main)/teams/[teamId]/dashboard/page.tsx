import { redirect } from "next/navigation";
import { Settings } from "./settings";
import { getAllTeams } from "@/lib/db/queries/teams";
import { getUser } from "@/lib/db/queries/users";

export default async function SettingsPage() {
  const user = await getUser();

  if (!user) {
    redirect("/sign-in");
  }

  const teamData = await getAllTeams(user.id);

  if (!teamData) {
    throw new Error("Team not found");
  }

  return <Settings teamData={teamData} />;
}
