import { SidebarProvider } from "@/components/ui/sidebar";
import AppSidebar from "./app-sidebar";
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
    <SidebarProvider className="min-h-[calc(100vh-3rem)]">
      <AppSidebar teams={teams} />
      {children}
    </SidebarProvider>
  );
}
