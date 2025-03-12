import { Header } from "./header";
import { getUser } from "@/lib/db/queries/users";
import { redirect } from "next/navigation";
import { getAllTeams } from "@/lib/db/queries/teams";
import { getAllProjects } from "@/lib/db/queries/projects";
import AppSidebar from "./app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ImgCardProvider } from "@/hooks/image-card-context";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();
  if (!user) redirect("/sign-in");

  const teams = await getAllTeams(user.id);
  const projects = await getAllProjects(user.id);

  return (
    <section className="flex flex-col min-h-screen">
      <Header teams={teams} projects={projects} />
      <ImgCardProvider>
        <SidebarProvider className="min-h-[calc(100vh-3rem)]">
          <AppSidebar teams={teams} />
          {children}
        </SidebarProvider>
      </ImgCardProvider>
    </section>
  );
}
