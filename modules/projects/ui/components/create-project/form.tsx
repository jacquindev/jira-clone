"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isDefinedError } from "@orpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ImageIcon, UploadIcon, XIcon } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  createProjectSchema,
  CreateProjectSchema,
} from "@/modules/projects/schema";

interface CreateProjectFormProps {
  onCancel?: () => void;
}

export const CreateProjectForm = ({ onCancel }: CreateProjectFormProps) => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { workspaceId } = useParams<{ workspaceId: string }>();

  const inputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<CreateProjectSchema>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { workspaceId, name: "" },
  });

  const { mutate, isPending } = useMutation(
    orpc.projects.create.mutationOptions({
      onSuccess: (data) => {
        toast.success(`Project "${data.name}" created successfully.`);
        queryClient.invalidateQueries(
          orpc.projects.list.queryOptions({ input: { workspaceId } })
        );
        form.reset();
        onCancel?.();
        router.push(`/workspaces/${workspaceId}/projects/${data.$id}`);
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Failed to create project. Please try again.");
        }
      },
    })
  );

  const onSubmit = (values: CreateProjectSchema) => {
    mutate({
      ...values,
      image: values.image instanceof File ? values.image : "",
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      form.setValue("image", file);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Create Project</CardTitle>
        <Separator />
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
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
                    <div className="flex items-center gap-x-5">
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
                    Creating project...
                  </>
                ) : (
                  "Create Project"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
