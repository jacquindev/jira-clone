"use client";

import { isDefinedError } from "@orpc/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeftIcon,
  MoreVerticalIcon,
  User2Icon,
  UserRoundCogIcon,
  UserX2Icon,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";
import { toast } from "sonner";

import { MemberRole } from "@/config/types";
import { useConfirm } from "@/hooks/use-confirm";
import { orpc } from "@/lib/orpc";

import { ErrorState } from "@/components/global/error-state";
import { GeneratedAvatar } from "@/components/global/generated-avatar";
import { LoadingState } from "@/components/global/loading-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";

interface MembersViewProps {
  workspaceId: string;
}

export const MembersView = ({ workspaceId }: MembersViewProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery(
    orpc.members.list.queryOptions({ input: { workspaceId } })
  );

  const { mutate: remove, isPending: isRemoving } = useMutation(
    orpc.members.remove.mutationOptions({
      onSuccess: () => {
        toast.success("Member successfully removed from this workspace.");
        queryClient.invalidateQueries(
          orpc.members.list.queryOptions({ input: { workspaceId } })
        );
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error(
            "Failed to remove member from workspace. Please try again."
          );
        }
      },
    })
  );

  const { mutate: update, isPending: isUpdating } = useMutation(
    orpc.members.update.mutationOptions({
      onSuccess: () => {
        toast.success("Member updated successfully!");
        queryClient.invalidateQueries(
          orpc.members.list.queryOptions({ input: { workspaceId } })
        );
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Failed to update member. Please try again.");
        }
      },
    })
  );

  const [ConfirmDialog, confirm] = useConfirm(
    "Delete Member",
    "This action cannot be undone. This will remove this member completely from this workspace.",
    "destructive"
  );

  const handleRemove = async (memberId: string) => {
    const ok = await confirm();
    if (!ok) return;

    remove({ memberId });
  };

  const handleUpdate = (memberId: string, role: MemberRole) => {
    update({ memberId, role });
  };

  if (isLoading) {
    return <LoadingState />;
  }

  if (!data) {
    return <ErrorState />;
  }

  return (
    <>
      <ConfirmDialog />
      <div className="flex flex-col gap-6">
        <Button
          className="w-fit"
          variant="outline"
          onClick={() => router.push(`/workspaces/${workspaceId}`)}
        >
          <ArrowLeftIcon />
          <span>Back</span>
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Members List</CardTitle>
            <Separator />
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <ItemGroup>
              {data.rows.map((member, index) => (
                <React.Fragment key={member.$id}>
                  <Item>
                    <ItemMedia variant="image" className="rounded-full">
                      <GeneratedAvatar seed={member.name} variant="initials" />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle className="truncate">{member.name}</ItemTitle>
                      <ItemDescription className="truncate">
                        {member.email}
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="icon-xs" variant="secondary">
                            <MoreVerticalIcon />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          side="bottom"
                          sideOffset={4}
                        >
                          <DropdownMenuItem
                            onClick={() =>
                              handleUpdate(member.$id, MemberRole.ADMIN)
                            }
                            disabled={isUpdating}
                          >
                            <UserRoundCogIcon />
                            <span>Set as Administrator</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              handleUpdate(member.$id, MemberRole.MEMBER)
                            }
                            disabled={isUpdating}
                          >
                            <User2Icon />
                            <span>Set as Member</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => handleRemove(member.$id)}
                            disabled={isRemoving}
                          >
                            <UserX2Icon />
                            <span>Remove {member.name}</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </ItemActions>
                  </Item>

                  {index !== data.rows.length - 1 && <ItemSeparator />}
                </React.Fragment>
              ))}
            </ItemGroup>
          </CardContent>
        </Card>
      </div>
    </>
  );
};
