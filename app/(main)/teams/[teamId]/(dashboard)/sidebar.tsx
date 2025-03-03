"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Users,
  Settings,
  Shield,
  Activity,
  Menu,
  FolderOpen,
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const params = useParams();
  const teamId = params.teamId as string;
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const navItems = [
    { href: `/teams/${teamId}/projects`, icon: FolderOpen, label: "Projects" },
    { href: `/teams/${teamId}/general`, icon: Settings, label: "General" },
    { href: `/teams/${teamId}/activity`, icon: Activity, label: "Activity" },
    { href: `/teams/${teamId}/security`, icon: Shield, label: "Security" },
  ];

  return (
    <>
      {/* Mobile header */}
      <div className="lg:hidden flex items-center justify-between bg-white border-b border-gray-200 p-4">
        <div className="flex items-center">
          <span className="font-medium">Settings</span>
        </div>
        <Button
          className="-mr-3"
          variant="ghost"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        >
          <Menu className="h-6 w-6" />
          <span className="sr-only">Toggle sidebar</span>
        </Button>
      </div>

      {/* Sidebar */}
      <aside
        className={`w-64 bg-white lg:bg-gray-50 border-r border-gray-200 lg:block ${
          isSidebarOpen ? "block" : "hidden"
        } lg:relative absolute inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <nav className="h-full overflow-y-auto p-4">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} passHref>
              <Button
                variant={pathname === item.href ? "secondary" : "ghost"}
                className={`shadow-none my-1 w-full justify-start ${
                  pathname === item.href ? "bg-gray-100" : ""
                }`}
                onClick={() => setIsSidebarOpen(false)}
              >
                <item.icon className="mr-2 h-4 w-4" />
                {item.label}
              </Button>
            </Link>
          ))}
        </nav>
      </aside>
    </>
  );
}
