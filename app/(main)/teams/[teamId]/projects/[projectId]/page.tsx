import { PageShell } from "@/components/page-shell";
import { getProjectById } from "@/lib/db/queries/projects";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Form from "next/form";
import { renameProjectForm } from "./actions";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ teamId: string; projectId: string }>;
}) {
  const { projectId } = await params;
  const project = await getProjectById(parseInt(projectId));

  return (
    <PageShell>
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">
          Project Overview : {project?.name}
        </h1>
      </div>
      <div className="space-y-4">
        <h1 className="text-xl font-bold">Rename Project</h1>
        <Form
          action={renameProjectForm}
          className="flex items-center max-w-md gap-2"
        >
          <Label>Title</Label>
          <Input name="name" defaultValue={project?.name} />
          <input type="hidden" name="projectId" value={projectId} />
          <Button type="submit">Save</Button>
        </Form>
      </div>
    </PageShell>
  );
}
