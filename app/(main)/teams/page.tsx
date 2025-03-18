import { getSession } from "@/lib/auth/session";
import { getAllTeams } from "@/lib/db/queries/teams";
import { redirect } from "next/navigation";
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
import { Users } from "lucide-react";
import { CreateTeamDialog } from "./create-team-dialog";
import { PageShell } from "@/components/page-shell";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default async function TeamsPage() {
  // Get the current user session
  const session = await getSession();

  // If no session, redirect to login
  if (!session) {
    redirect("/sign-in");
  }

  // get all teams for the user
  const teams = await getAllTeams(session.user.id);

  return (
    <PageShell>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Teams</h1>
        <CreateTeamDialog />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teams.length > 0 ? (
          teams.map((team) => (
            <Card key={team.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <CardTitle className="text-xl">{team.name}</CardTitle>
                <CardDescription>
                  {team.teamMembers?.length || 0} member
                  {(team.teamMembers?.length || 0) !== 1 ? "s" : ""}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex -space-x-2 overflow-hidden">
                  {team.teamMembers?.slice(0, 5).map((member) => (
                    <Avatar>
                      <AvatarImage src={""} />
                      <AvatarFallback>
                        {member.user.name?.charAt(0) || member.user.email?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                  {(team.teamMembers?.length || 0) > 5 && (
                    <Avatar>
                      <AvatarImage src={""} />
                      <AvatarFallback>
                        +{(team.teamMembers?.length || 0) - 5}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
              </CardContent>
              <CardFooter className="bg-background px-6 py-3">
                <Link href={`/teams/${team.id}`} className="w-full">
                  <Button variant="outline" className="w-full">
                    <Users className="mr-2 h-4 w-4" />
                    View Team
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))
        ) : (
          <Card className="flex flex-col items-center justify-center p-6 border-dashed border-2 border-muted bg-background">
            <Users className="h-12 w-12  mb-4" />
            <h3 className="text-lg font-medium  mb-1">
              No Teams Yet
            </h3>
            <p className="text-sm  text-center mb-4">
              You haven't joined any teams yet. Create your first team to get
              started.
            </p>
            <CreateTeamDialog />
          </Card>
        )}
      </div>
    </PageShell>
  );
}
