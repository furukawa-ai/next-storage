import { getProjectsForTeam, getTeamById } from "@/lib/db/queries";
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
import { PlusCircle, FolderOpen } from "lucide-react";

export default async function TeamPage({
  params,
}: {
  params: Promise<{ teamId: string }>;
}) {
  const { teamId } = await params;
  const team = await getTeamById(Number(teamId));
  const projects = await getProjectsForTeam(Number(teamId));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {team?.name} Projects
        </h1>
        <Button className="bg-orange-500 hover:bg-orange-600">
          <PlusCircle className="mr-2 h-4 w-4" />
          Create Project
        </Button>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-12">
          <h2 className="text-xl font-medium text-gray-900 mb-2">
            No projects yet
          </h2>
          <p className="text-gray-500 mb-6">
            Create your first project to get started
          </p>
          <Button className="bg-orange-500 hover:bg-orange-600">
            <PlusCircle className="mr-2 h-4 w-4" />
            Create Project
          </Button>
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
                  Status: <span className="font-medium">{project.status}</span>
                </div>
                <div className="text-sm text-gray-500">
                  Created: {new Date(project.createdAt).toLocaleDateString()}
                </div>
              </CardContent>
              <CardFooter className="bg-gray-50 px-6 py-3">
                <Link
                  href={`/${teamId}/projects/${project.id}`}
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
  );
}
