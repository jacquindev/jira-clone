"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isDefinedError } from "@orpc/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeftIcon,
  CopyIcon,
  ImageIcon,
  UploadIcon,
  XIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { LoadingState } from "@/components/global/loading-state";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";

import { orpc } from "@/lib/orpc";

import { useConfirm } from "@/hooks/use-confirm";
import { copyToClipboard } from "@/lib/utils";

import {
  updateWorkspaceSchema,
  type UpdateWorkspaceSchema,
} from "@/modules/workspaces/schema";

interface UpdateWorkspaceFormProps {
  onCancel?: () => void;
}

export const UpdateWorkspaceForm = ({ onCancel }: UpdateWorkspaceFormProps) => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { workspaceId } = useParams<{ workspaceId: string }>();

  const { data: workspace, isLoading } = useQuery(
    orpc.workspaces.get.queryOptions({ input: { workspaceId } })
  );

  const inputRef = useRef<HTMLInputElement | null>(null);
  const [inviteLink, setInviteLink] = useState("");

  const form = useForm<UpdateWorkspaceSchema>({
    resolver: zodResolver(updateWorkspaceSchema),
    defaultValues: {
      workspaceId,
      name: workspace?.name ?? "",
      image: workspace?.imageUrl ?? "",
    },
  });

  const { mutate, isPending } = useMutation(
    orpc.workspaces.update.mutationOptions({
      onSuccess: (data) => {
        toast.success(`Workspace "${data.name}" updated successfully!`);
        queryClient.invalidateQueries(orpc.workspaces.list.queryOptions());
        queryClient.invalidateQueries(
          orpc.workspaces.get.queryOptions({ input: { workspaceId } })
        );
        form.reset();
        onCancel?.();
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Failed to update workspace. Please try again.");
        }
      },
    })
  );

  const { mutate: resetLink, isPending: resettingLink } = useMutation(
    orpc.workspaces.reset.mutationOptions({
      onSuccess: (data) => {
        toast.success(
          `Invitation link of workspace "${data.name}" reset successfully!`
        );
        queryClient.invalidateQueries(orpc.workspaces.list.queryOptions());
        queryClient.invalidateQueries(
          orpc.workspaces.get.queryOptions({ input: { workspaceId } })
        );
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Failed to reset invite link.");
        }
      },
    })
  );

  const { mutate: remove, isPending: removing } = useMutation(
    orpc.workspaces.remove.mutationOptions({
      onSuccess: () => {
        toast.success("Workspace removed successfully!");
        queryClient.invalidateQueries(orpc.workspaces.list.queryOptions());
        router.push(`/workspaces`);
      },
      onError: () => {
        toast.error("Failed to remove workspace. Please try again.");
      },
    })
  );

  const onSubmit = (values: UpdateWorkspaceSchema) => {
    mutate(values);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      form.setValue("image", file);
    }
  };

  const [ResetLinkDialog, confirmReset] = useConfirm(
    "Reset Invite Link",
    "This action cannot be undone. This will invalidate the current invite link.",
    "destructive"
  );

  const [RemoveDialog, confirmRemove] = useConfirm(
    "Delete Workspace",
    "This action cannot be undone. This will remove this workspace and all its associated data from our servers.",
    "destructive"
  );

  const handleReset = async () => {
    const ok = await confirmReset();
    if (!ok) return;

    resetLink({ workspaceId });
  };

  const handleRemove = async () => {
    const ok = await confirmRemove();
    if (!ok) return;

    remove({ workspaceId });
  };

  useEffect(() => {
    const setLink = () => {
      setInviteLink(
        `${window.location.origin}/workspaces/${workspace?.$id}/join/${workspace?.inviteCode}`
      );
    };
    setLink();
  }, [workspace?.$id, workspace?.inviteCode]);

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <>
      <ResetLinkDialog />
      <RemoveDialog />
      <div className="flex flex-col gap-6">
        <Button
          variant="outline"
          type="button"
          className="w-fit"
          onClick={() => router.push(`/workspaces/${workspace?.$id}`)}
        >
          <ArrowLeftIcon />
          Back
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">
              Edit Workspace:{" "}
              <Link
                href={`/workspaces/${workspace?.$id}`}
                className="text-accent dark:text-secondary hover:underline hover:underline-offset-4"
              >
                {workspace?.name}
              </Link>
            </CardTitle>
            <Separator />
          </CardHeader>

          <CardContent>
            <Form {...form}>
              <form
                className="space-y-6"
                onSubmit={form.handleSubmit(onSubmit)}
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Workspace Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter workspace name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="image"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Workspace Icon</FormLabel>
                      <FormControl>
                        <div className="flex items-center gap-x-5 mt-0.5">
                          {field.value ? (
                            <div className="relative size-20 rounded-md">
                              <Image
                                src={
                                  field.value instanceof File
                                    ? URL.createObjectURL(field.value)
                                    : field.value
                                }
                                alt="image"
                                fill
                                className="object-cover aspect-square size-full rounded-md"
                              />
                            </div>
                          ) : (
                            <Avatar className="size-20">
                              <AvatarFallback className="bg-gray-300 dark:bg-gray-700">
                                <ImageIcon className="size-10 text-muted-foreground" />
                              </AvatarFallback>
                            </Avatar>
                          )}

                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2">
                              <div className="text-sm text-muted-foreground">
                                <p>Allow:</p>
                                <p>Max:</p>
                              </div>
                              <div className="text-sm text-muted-foreground">
                                <p>JPG, JPEG, PNG, or SVG.</p>
                                <p>1 MB.</p>
                              </div>
                            </div>

                            <Input
                              type="file"
                              ref={inputRef}
                              className="hidden"
                              accept=".jpg,.jpeg,.png,.svg"
                              onChange={handleImageChange}
                            />

                            {field.value ? (
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                disabled={isPending}
                                onClick={() => {}}
                              >
                                <XIcon /> Remove Image
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                variant="tertiary"
                                size="sm"
                                disabled={isPending}
                                onClick={() => inputRef?.current?.click()}
                              >
                                <UploadIcon /> Upload Image
                              </Button>
                            )}
                          </div>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex flex-col-reverse lg:flex-row lg:justify-between gap-2 mt-10">
                  {onCancel && (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={onCancel}
                      disabled={isPending}
                    >
                      Cancel
                    </Button>
                  )}

                  <Button type="submit" disabled={isPending}>
                    {isPending ? (
                      <>
                        <Spinner className="size-4" />
                        Saving changes...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Invite Members</CardTitle>
            <CardDescription>
              Use the invitation link below to add members to your workspace.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-10">
            <Field orientation="horizontal">
              <Input disabled value={inviteLink} />
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => copyToClipboard(inviteLink)}
              >
                <CopyIcon />
              </Button>
            </Field>

            <div>
              <Button
                type="button"
                onClick={handleReset}
                className="w-full lg:w-auto"
                variant="destructive"
                disabled={isPending || resettingLink}
              >
                {resettingLink ? (
                  <>
                    <Spinner className="size-4" />
                    Resetting link...
                  </>
                ) : (
                  "Reset Invite Link"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-destructive bg-destructive/10">
          <CardHeader>
            <CardTitle className="text-destructive">Danger Zone</CardTitle>
            <CardDescription>
              The action below is permanent and cannot be undone. Make sure you
              understand what you are doing.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-10">
            <div>
              <Button
                type="button"
                variant="destructive"
                className="w-full lg:w-auto"
                disabled={isPending || removing}
                onClick={handleRemove}
              >
                {removing ? (
                  <>
                    <Spinner className="size-4" />
                    Deleting workspace...
                  </>
                ) : (
                  "Delete Workspace"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};
