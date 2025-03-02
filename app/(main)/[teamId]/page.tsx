import { getTeamById } from "@/lib/db/queries";

export default async function TeamPage({
  params,
}: {
  params: Promise<{ teamId: string }>;
}) {
  const { teamId } = await params;
  const team = await getTeamById(Number(teamId));
  return <div>{team?.name}</div>;
}
