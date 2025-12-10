"use client";

import { useQuery } from "@tanstack/react-query";
import { PlusCircleIcon } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

import { orpc } from "@/lib/orpc";

import { GeneratedAvatar } from "@/components/global/generated-avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { useCreateWorkspaceModal } from "@/modules/workspaces/hooks/use-create-workspace-modal";
import { CreateWorkspaceModal } from "@/modules/workspaces/ui/components/create-workspace/modal";

export const WorkspaceSwitcher = () => {
  const router = useRouter();

  const { open } = useCreateWorkspaceModal();
  const { workspaceId } = useParams<{ workspaceId: string }>();

  const onSelect = (id: string) => {
    router.push(`/workspaces/${id}`);
  };

  const { data } = useQuery(orpc.workspaces.list.queryOptions());

  return (
    <>
      <CreateWorkspaceModal />
      <SidebarGroup>
        <SidebarGroupLabel className="text-sm">Workspaces</SidebarGroupLabel>
        <SidebarGroupAction className="rounded-full" onClick={open}>
          <PlusCircleIcon className="fill-muted-foreground text-muted size-5! shrink-0!" />
        </SidebarGroupAction>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <Select value={workspaceId} onValueChange={onSelect}>
                <SelectTrigger className="w-full font-medium shadow-sm bg-input/10 h-12!">
                  <SelectValue placeholder="No workspace selected" />
                </SelectTrigger>
                <SelectContent
                  align="start"
                  side="right"
                  sideOffset={8}
                  className="min-w-56 bg-popover/50 backdrop-blur-xl"
                >
                  {data?.rows.map((ws) => (
                    <SelectItem
                      key={ws.$id}
                      value={ws.$id}
                      className="cursor-pointer hover:bg-accent/10! hover:text-foreground!"
                    >
                      <div className="flex items-center gap-2">
                        <GeneratedAvatar
                          seed={ws.name}
                          imageUrl={ws.imageUrl}
                          variant="glass"
                          className="size-8 rounded-md"
                        />
                        <span className="truncate text-sm">{ws.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </>
  );
};
