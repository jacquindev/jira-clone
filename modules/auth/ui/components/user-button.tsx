"use client";

import { isDefinedError } from "@orpc/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOutIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { orpc } from "@/lib/orpc";

import { GeneratedAvatar } from "@/components/global/generated-avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const UserButton = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data } = useQuery(orpc.auth.get.queryOptions());

  const { mutate, isPending } = useMutation(
    orpc.auth.logout.mutationOptions({
      onSuccess: () => {
        toast.success("You have successfully logged out.");
        router.refresh();
        queryClient.invalidateQueries(orpc.auth.get.queryOptions());
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Failed to logout. Please try again.");
        }
      },
    })
  );

  if (!data) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="rounded-full">
        <GeneratedAvatar variant="initials" seed={data.name} />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-62"
        align="end"
        side="bottom"
        sideOffset={4}
      >
        <DropdownMenuLabel className="flex flex-col items-center justify-center p-4 gap-2">
          <GeneratedAvatar
            variant="initials"
            seed={data.name}
            className="size-12"
          />
          <div className="flex flex-col items-center justify-center space-y-0.5">
            <p className="text-base font-medium truncate">{data.name}</p>
            <p className="text-sm text-muted-foreground truncate">
              {data.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onClick={() => mutate()}
          disabled={isPending}
        >
          <LogOutIcon />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
