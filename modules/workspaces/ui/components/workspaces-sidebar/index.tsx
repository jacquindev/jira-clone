"use client";

import Image from "next/image";
import Link from "next/link";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar";

import { ProjectsSidebar } from "@/modules/projects/ui/components/projects-sidebar";

import { Navigation } from "./navigation";
import { WorkspaceSwitcher } from "./workspace-switcher";

export const WorkspacesSidebar = () => {
  return (
    <Sidebar variant="inset" collapsible="offcanvas">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg">
              <Link href="/">
                <Image src="/logo.svg" alt="logo" width={32} height={32} />
                <p className="text-2xl font-semibold">Jira Clone</p>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarSeparator className="mx-auto" />
      </SidebarHeader>

      <SidebarContent>
        <WorkspaceSwitcher />
        <Navigation />
        <ProjectsSidebar />
      </SidebarContent>
    </Sidebar>
  );
};
