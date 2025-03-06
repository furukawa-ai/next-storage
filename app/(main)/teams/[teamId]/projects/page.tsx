import { getProjectsForTeam } from "@/lib/db/queries/projects";
import { getTeamById } from "@/lib/db/queries/teams";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FolderOpen, Settings } from "lucide-react";
import { CreateProject } from "./create-project";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/page-shell";

export default async function TeamPage({
  params,
}: {
  params: Promise<{ teamId: string }>;
}) {
  const { teamId } = await params;
  const team = await getTeamById(parseInt(teamId));

  if (!team) {
    notFound();
  }

  const projects = await getProjectsForTeam(parseInt(teamId));

  return (
    <PageShell>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Projects</h1>
        <CreateProject teamId={teamId} />
      </div>

      <div className="p-4 flex-1 space-y-4">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-900">
            {team.name} Projects
          </h1>
          <div className="mx-auto" />
          <Link href={`/teams/${teamId}/settings`}>
            <Button variant="outline" className="w-full">
              <Settings className="h-4 w-4" />
              Settings
            </Button>
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-xl font-medium text-gray-900 mb-2">
              No projects yet
            </h2>
            <p className="text-gray-500 mb-6">
              Create your first project to get started
            </p>
            <CreateProject teamId={teamId} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card key={project.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <CardTitle className="text-xl">{project.name}</CardTitle>
                  <CardDescription>
                    {project.description || "No description"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-gray-500">
                    Status:{" "}
                    <span className="font-medium">{project.status}</span>
                  </div>
                  <div className="text-sm text-gray-500">
                    Created: {new Date(project.createdAt).toLocaleDateString()}
                  </div>
                </CardContent>
                <CardFooter className="bg-gray-50 px-6 py-3 flex gap-2">
                  <Link
                    href={`/teams/${teamId}/projects/${project.id}`}
                    className="w-full"
                  >
                    <Button variant="outline" className="w-full">
                      <FolderOpen className="mr-2 h-4 w-4" />
                      View Project
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
