import { getLabelsForProject } from "@/lib/db/queries/labels";

export default async function LabelsPage({
  params,
  searchParams,
}: {
  params: Promise<{ teamId: string; projectId: string }>;
  searchParams: Promise<{ query?: string }>;
}) {
  const { teamId, projectId } = await params;
  const { query } = await searchParams;

  const labels = await getLabelsForProject(parseInt(projectId));

  return <div>{/* TODO: Create labels table */}</div>;
}
