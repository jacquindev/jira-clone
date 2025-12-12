"use client";

import { isDefinedError } from "@orpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { orpc } from "@/lib/orpc";

import { GeneratedAvatar } from "@/components/global/generated-avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";

interface JoinWorkspaceViewProps {
  workspaceImage: string | undefined;
  workspaceName: string;
  workspaceId: string;
  inviteCode: string;
}

export const JoinWorkspaceView = ({
  workspaceId,
  inviteCode,
  workspaceName,
  workspaceImage,
}: JoinWorkspaceViewProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation(
    orpc.workspaces.join.mutationOptions({
      onSuccess: (data) => {
        toast.success(
          `You’ve successfully joined the “${data.workspace.name}” workspace!`
        );
        queryClient.invalidateQueries(orpc.workspaces.list.queryOptions());
        queryClient.invalidateQueries(
          orpc.workspaces.get.queryOptions({ input: { workspaceId } })
        );
        router.push(`/workspaces/${data.workspace.$id}`);
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Failed to join workspace. Please try again.");
        }
      },
    })
  );

  const handleJoin = () => {
    mutate({ workspaceId, inviteCode });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-semibold">Join Workspace</CardTitle>
        <CardDescription>
          You&apos;ve been invited to collaborate in the workspace below.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="rounded-xl border bg-background p-6 flex items-center gap-4">
          <GeneratedAvatar
            seed={workspaceName}
            imageUrl={workspaceImage}
            variant="glass"
            className="rounded-md size-12"
          />
          <div>
            <p className="font-medium text-foreground text-base">
              {workspaceName}
            </p>
            <p className="text-xs text-muted-foreground">
              Once you join, you&apos;ll get access to all workspace resources.
            </p>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex flex-col-reverse lg:flex-row lg:justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() => router.push(`/workspaces`)}
          className="w-full lg:w-auto"
        >
          Cancel
        </Button>

        <Button
          type="button"
          className="w-full lg:w-auto"
          disabled={isPending}
          onClick={handleJoin}
        >
          {isPending ? (
            <>
              <Spinner className="size-4" />
              Joining workspace...
            </>
          ) : (
            "Join Workspace"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};
