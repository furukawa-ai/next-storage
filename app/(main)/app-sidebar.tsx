"use client";

import { usePathname, useParams, useRouter } from "next/navigation";
import {
  Shield,
  Activity,
  FolderOpen,
  SidebarClose,
  Image,
  User2,
  CreditCard,
  Settings,
  Users,
  ChartScatter,
  Tag,
  AlertTriangle,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarHeader,
  useSidebar,
  SidebarRail,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { Team } from "@/lib/db/schema";
import { signOut } from "@/app/(login)/actions";
import { useUser } from "@/lib/auth";
import { use } from "react";

export default function AppSidebar({ teams }: { teams: Team[] }) {
  const pathname = usePathname();
  const params = useParams();
  const teamId = params.teamId as string;
  const projectId = params.projectId as string;
  const router = useRouter();
  const { userPromise } = useUser();
  const user = use(userPromise);
  const { toggleSidebar } = useSidebar();
  const isTeamsPage = pathname === "/teams";
  const isTeamPage = /\/teams\/\d+$/.test(pathname);
  const isSettingsPage = pathname.startsWith("/settings");
  const isProjectPage = /\/teams\/\d+\/projects\/\d+/.test(pathname);

  const userMenuItems = [
    { url: "/teams", icon: Users, title: "Teams" },
    { url: "/settings/account", icon: User2, title: "Account" },
    { url: "/settings/billing", icon: CreditCard, title: "Billing" },
  ];

  const teamMenuItems = [
    { url: `/teams/${teamId}/projects`, icon: FolderOpen, title: "Projects" },
    { url: `/teams/${teamId}/settings`, icon: Settings, title: "Settings" },
    { url: `/teams/${teamId}/activity`, icon: Activity, title: "Activity" },
    { url: `/teams/${teamId}/security`, icon: Shield, title: "Security" },
    { url: `/teams/${teamId}/pricing`, icon: CreditCard, title: "Pricing" },
  ];
  const isTeamMenuItemPage = teamMenuItems.some((item) => pathname === item.url);

  const projectMenuItems = [
    {
      url: `/teams/${teamId}/projects/${projectId}/images`,
      icon: Image,
      title: "Images",
    },
    {
      url: `/teams/${teamId}/projects/${projectId}/labels`,
      icon: Tag,
      title: "Labels",
    },
    {
      url: `/teams/${teamId}/projects/${projectId}/t-sne`,
      icon: ChartScatter,
      title: "t-SNE",
    },
    {
      url: `/teams/${teamId}/projects/${projectId}/anomaly-detection-lof`,
      icon: AlertTriangle,
      title: "Anomaly Det",
    },
    // {
    //   url: `/teams/${teamId}/projects/${projectId}/anomaly-detection-iso`,
    //   icon: AlertTriangle,
    //   title: "AnoDet ISO",
    // },
  ];

  async function handleSignOut() {
    await signOut();
    router.refresh();
    router.push("/");
  }

  return (
    <Sidebar collapsible="icon" className="relative h-[calc(100vh-3rem)]">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={toggleSidebar}>
              <SidebarClose className="h-4 w-4" />
              <span>Dashboard</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        {(isSettingsPage || isTeamsPage) && (
          <SidebarGroup>
            <SidebarGroupLabel>User Menu</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {userMenuItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        {isTeamPage || isTeamMenuItemPage && (
          <SidebarGroup>
            <SidebarGroupLabel>Team Menu</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {teamMenuItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        {isProjectPage && (
          <SidebarGroup>
            <SidebarGroupLabel>Project Menu</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {projectMenuItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
