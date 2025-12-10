import { cookies } from "next/headers";
import React from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { orpc } from "@/lib/orpc";
import { getQueryClient, HydrateClient } from "@/lib/query/hydration";

import { WorkspacesNavbar } from "@/modules/workspaces/ui/components/workspaces-navbar";
import { WorkspacesSidebar } from "@/modules/workspaces/ui/components/workspaces-sidebar";

type Props = { children: React.ReactNode };

const Layout = async ({ children }: Props) => {
  const defaultOpen = (await cookies()).get("sidebar_state")?.value === "true";

  const queryClient = getQueryClient();

  await queryClient.prefetchQuery(orpc.workspaces.list.queryOptions());

  return (
    <HydrateClient client={queryClient}>
      <SidebarProvider defaultOpen={defaultOpen}>
        <WorkspacesSidebar />
        <SidebarInset>
          <WorkspacesNavbar />
          <main className="flex flex-1 flex-col p-6 md:p-8">{children}</main>
        </SidebarInset>
      </SidebarProvider>
    </HydrateClient>
  );
};

export default Layout;
