"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusCircleIcon } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";

import { orpc } from "@/lib/orpc";
import { cn } from "@/lib/utils";

import { GeneratedAvatar } from "@/components/global/generated-avatar";
import {
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";

import { useCreateProjectModal } from "@/modules/projects/hooks/use-create-project-modal";
import { CreateProjectModal } from "../create-project/modal";

export const ProjectsSidebar = () => {
  const pathname = usePathname();

  const { workspaceId } = useParams<{ workspaceId: string }>();
  const { open } = useCreateProjectModal();

  const { data, isLoading } = useQuery(
    orpc.projects.list.queryOptions({ input: { workspaceId } })
  );

  if (isLoading) {
    return (
      <div className="p-4 flex items-center justify-center">
        <Spinner className="size-6 text-primary" />
      </div>
    );
  }

  return (
    <>
      <CreateProjectModal />
      <SidebarGroup>
        <SidebarGroupLabel className="text-sm">Projects</SidebarGroupLabel>
        <SidebarGroupAction className="rounded-full" onClick={open}>
          <PlusCircleIcon className="fill-muted-foreground text-muted size-5! shrink-0!" />
        </SidebarGroupAction>
        <SidebarGroupContent>
          <SidebarMenu>
            {data?.rows?.map((project) => {
              const url = `/workspaces/${workspaceId}/projects/${project.$id}`;
              const isActive = pathname === url;

              return (
                <SidebarMenuItem key={project.$id}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive}
                    className={cn(
                      "hover:scale-102 transition-all duration-300",
                      isActive && "scale-102 shadow-sm"
                    )}
                  >
                    <Link href={url}>
                      <GeneratedAvatar
                        seed={project.name}
                        imageUrl={project.imageUrl}
                        variant="glass"
                        className="size-5 rounded-md"
                      />
                      <span className="truncate">{project.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </>
  );
};
