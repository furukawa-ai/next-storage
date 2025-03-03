"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  ChevronDown,
  CircleIcon,
  CreditCard,
  Home,
  LogOut,
  User2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser } from "@/lib/auth";
import { signOut } from "@/app/(login)/actions";
import { useRouter, usePathname } from "next/navigation";
import { useParams } from "next/navigation";
import { Team, Project } from "@/lib/db/schema";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

export function Header({
  teams,
  projects,
}: {
  teams: Team[];
  projects: Project[];
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { userPromise } = useUser();
  const user = use(userPromise);
  const router = useRouter();
  const params = useParams();
  const pathname = usePathname();
  const isDeeperThanTeams = pathname.startsWith("/teams");
  const isDeeperThanTeam = pathname.startsWith("/teams/");
  const isDeeperThanProjects = pathname.includes("/projects");
  const isDeeperThanProject = pathname.includes("/projects/");
  const thirdLevelPath = pathname.split("/")[3];

  async function handleSignOut() {
    await signOut();
    router.refresh();
    router.push("/");
  }

  const userMenus = [
    {
      id: "account",
      label: "Account",
      icon: User2,
      href: "/settings/account",
    },
    {
      id: "billing",
      label: "Billing",
      icon: CreditCard,
      href: "/settings/billing",
    },
  ];

  return (
    <header className="border-b border-gray-200">
      <div className="h-[3rem] px-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <Link href="/" className="flex items-center gap-2">
                  <CircleIcon className="h-4 w-4 text-orange-500" />
                  <span className="font-semibold">NextStorage</span>
                </Link>
              </BreadcrumbItem>
              {isDeeperThanTeams && <BreadcrumbSeparator />}
              {isDeeperThanTeams && (
                <BreadcrumbItem>
                  <Link href="/teams" className="flex items-center gap-2">
                    <span>Teams</span>
                  </Link>
                </BreadcrumbItem>
              )}
              {isDeeperThanTeam && <BreadcrumbSeparator />}
              {isDeeperThanTeam && (
                <BreadcrumbItem>
                  <DropdownMenu>
                    <DropdownMenuTrigger className="flex items-center gap-1">
                      <span className="truncate w-24">
                        {teams.find(
                          (t) => t.id === parseInt(params.teamId as string)
                        )?.name || "Select Team"}
                      </span>
                      <ChevronDown className="ml-auto" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[--radix-popper-anchor-width]">
                      {teams.map((team) => (
                        <Link href={`/teams/${team.id}`} key={team.id}>
                          <DropdownMenuItem>
                            <span>{team.name}</span>
                          </DropdownMenuItem>
                        </Link>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </BreadcrumbItem>
              )}
              {thirdLevelPath && <BreadcrumbSeparator />}
              {thirdLevelPath && (
                <BreadcrumbItem>
                  <Link
                    href={`/teams/${params.teamId}/${thirdLevelPath}`}
                    className="flex items-center gap-2"
                  >
                    <span>{thirdLevelPath}</span>
                  </Link>
                </BreadcrumbItem>
              )}
              {isDeeperThanProject && <BreadcrumbSeparator />}
              {isDeeperThanProject && (
                <BreadcrumbItem>
                  <DropdownMenu>
                    <DropdownMenuTrigger className="flex items-center gap-1">
                      <span className="truncate w-24">
                        {projects.find(
                          (p) => p.id === parseInt(params.projectId as string)
                        )?.name || "Select Project"}
                      </span>
                      <ChevronDown className="ml-auto" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[--radix-popper-anchor-width]">
                      {projects.map((project) => (
                        <Link
                          href={`/teams/${project.teamId}/projects/${project.id}`}
                          key={project.id}
                        >
                          <DropdownMenuItem>
                            <span>{project.name}</span>
                          </DropdownMenuItem>
                        </Link>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </BreadcrumbItem>
              )}
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <div className="flex items-center space-x-4">
          {user ? (
            <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <DropdownMenuTrigger>
                <Avatar className="cursor-pointer size-9">
                  <AvatarImage alt={user.name || ""} />
                  <AvatarFallback>
                    {user.email
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="flex flex-col gap-1">
                {userMenus.map((menu) => (
                  <Link href={menu.href} key={menu.id}>
                    <DropdownMenuItem className="w-full flex-1 cursor-pointer gap-1">
                      <menu.icon className="h-4 w-4" />
                      <span>{menu.label}</span>
                    </DropdownMenuItem>
                  </Link>
                ))}
                <form action={handleSignOut} className="w-full">
                  <Button
                    variant="ghost"
                    size="icon"
                    type="submit"
                    className="flex w-full"
                  >
                    <DropdownMenuItem className="w-full flex-1 cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Sign out</span>
                    </DropdownMenuItem>
                  </Button>
                </form>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              asChild
              className="bg-black hover:bg-gray-800 text-white text-sm px-4 py-2 rounded-full"
            >
              <Link href="/sign-up">Sign Up</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
