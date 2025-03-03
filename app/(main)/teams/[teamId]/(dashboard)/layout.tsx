import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AppSidebar from "./sidebar";
import { getUser } from "@/lib/db/queries/users";
import { getAllTeams } from "@/lib/db/queries/teams";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  if (!user) redirect("/sign-in");

  const teams = await getAllTeams(user.id);

  return (
    <SidebarProvider>
      <AppSidebar teams={teams} />
      <main className="flex-1">
        <SidebarTrigger />
        {children}
      </main>
    </SidebarProvider>
  );
}
