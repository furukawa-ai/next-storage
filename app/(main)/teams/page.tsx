import { getSession } from "@/lib/auth/session";
import { getTeamForUser } from "@/lib/db/queries";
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
import { PlusCircle, Users } from "lucide-react";

export default async function TeamsPage() {
  // Get the current user session
  const session = await getSession();

  // If no session, redirect to login
  if (!session) {
    redirect("/sign-in");
  }

  // Get the user's team
  const team = await getTeamForUser(session.user.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Your Teams</h1>
        <Button className="bg-orange-500 hover:bg-orange-600">
          <PlusCircle className="mr-2 h-4 w-4" />
          Create Team
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {team ? (
          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-xl">{team.name}</CardTitle>
              <CardDescription>
                {team.teamMembers.length} member
                {team.teamMembers.length !== 1 ? "s" : ""}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex -space-x-2 overflow-hidden">
                {team.teamMembers.slice(0, 5).map((member) => (
                  <div
                    key={member.user.id}
                    className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-gray-200 flex items-center justify-center text-xs font-medium"
                    title={member.user.name || member.user.email}
                  >
                    {(member.user.name || member.user.email)
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                ))}
                {team.teamMembers.length > 5 && (
                  <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-gray-200 flex items-center justify-center text-xs font-medium">
                    +{team.teamMembers.length - 5}
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter className="bg-gray-50 px-6 py-3">
              <Link href={`/teams/${team.id}`} className="w-full">
                <Button variant="outline" className="w-full">
                  <Users className="mr-2 h-4 w-4" />
                  View Team
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ) : (
          <Card className="flex flex-col items-center justify-center p-6 border-dashed border-2 border-gray-300 bg-gray-50">
            <Users className="h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              No Teams Yet
            </h3>
            <p className="text-sm text-gray-500 text-center mb-4">
              You haven't joined any teams yet. Create your first team to get
              started.
            </p>
            <Button className="bg-orange-500 hover:bg-orange-600">
              <PlusCircle className="mr-2 h-4 w-4" />
              Create Team
            </Button>
          </Card>
        )}
      </div>
    </div>
  );
}
