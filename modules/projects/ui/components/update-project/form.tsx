"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeftIcon, ImageIcon, UploadIcon, XIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useRef } from "react";
import { useForm } from "react-hook-form";

import { orpc } from "@/lib/orpc";

import { ErrorState } from "@/components/global/error-state";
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
import { useConfirm } from "@/hooks/use-confirm";
import {
  updateProjectSchema,
  type UpdateProjectSchema,
} from "@/modules/projects/schema";
import { isDefinedError } from "@orpc/client";
import { toast } from "sonner";

interface UpdateProjectFormProps {
  onCancel?: () => void;
  projectId: string;
}

export const UpdateProjectForm = ({
  onCancel,
  projectId,
}: UpdateProjectFormProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { workspaceId } = useParams<{ workspaceId: string }>();

  const { data, isLoading } = useQuery(
    orpc.projects.get.queryOptions({ input: { projectId } })
  );

  const inputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<UpdateProjectSchema>({
    resolver: zodResolver(updateProjectSchema),
    defaultValues: {
      projectId: projectId ?? data?.$id,
      name: data?.name ?? "",
      image: data?.imageUrl ?? "",
    },
  });

  const { mutate, isPending } = useMutation(
    orpc.projects.update.mutationOptions({
      onSuccess: (data) => {
        toast.success(`Project "${data.name}" updated successfully!`);
        queryClient.invalidateQueries(
          orpc.projects.list.queryOptions({ input: { workspaceId } })
        );
        queryClient.invalidateQueries(
          orpc.projects.get.queryOptions({ input: { projectId } })
        );
        form.reset();
        onCancel?.();
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Failed to update project. Please try again.");
        }
      },
    })
  );

  const { mutate: remove, isPending: removing } = useMutation(
    orpc.projects.remove.mutationOptions({
      onSuccess: () => {
        toast.success("Project removed successfully!");
        queryClient.invalidateQueries(
          orpc.projects.list.queryOptions({ input: { workspaceId } })
        );
        router.push(`/workspaces/${data?.workspaceId}`);
      },
      onError: () => {
        toast.error("Failed to remove project. Please try again.");
      },
    })
  );

  const onSubmit = (values: UpdateProjectSchema) => {
    mutate(values);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      form.setValue("image", file);
    }
  };

  const [RemoveDialog, confirmRemove] = useConfirm(
    "Delete Project",
    "This action cannot be undone. This will remove this project and all its associated data from our servers.",
    "destructive"
  );

  const handleRemove = async () => {
    const ok = await confirmRemove();
    if (!ok) return;

    remove({ projectId });
  };

  if (isLoading) {
    return <LoadingState />;
  }

  if (!data) {
    return <ErrorState />;
  }

  return (
    <>
      <RemoveDialog />
      <div className="flex flex-col gap-6">
        <Button
          variant="outline"
          type="button"
          className="w-fit"
          onClick={() =>
            router.push(`/workspaces/${data.workspaceId}/projects/${data.$id}`)
          }
        >
          <ArrowLeftIcon />
          Back
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">
              Edit Project:{" "}
              <Link
                href={`/workspaces/${data.workspaceId}/projects/${data.$id}`}
                className="font-bold text-accent dark:text-secondary hover:underline hover:underline-offset-4"
              >
                {data.name}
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
                      <FormLabel>Project Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter project name" {...field} />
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
                      <FormLabel>Project Icon</FormLabel>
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
                    Deleting project...
                  </>
                ) : (
                  "Delete Project"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};
