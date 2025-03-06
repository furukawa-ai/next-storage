import { getLabelsForProject } from "@/lib/db/queries/labels";
import { DataTable } from "@/components/data-table";
import { columns } from "./columns";
import { PageShell } from "@/components/page-shell";
import { UpsertLabelDialog } from "./upsert-label-dialog";

export default async function LabelsPage({
  params,
}: {
  params: Promise<{ teamId: string; projectId: string }>;
}) {
  const { projectId } = await params;
  const labels = await getLabelsForProject(parseInt(projectId));

  return (
    <PageShell>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Labels</h1>
        <UpsertLabelDialog mode="create" />
      </div>
      <DataTable columns={columns} data={labels} />
    </PageShell>
  );
}
