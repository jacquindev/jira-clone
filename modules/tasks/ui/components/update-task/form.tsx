"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isDefinedError } from "@orpc/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { TaskStatus } from "@/config/types";
import { orpc } from "@/lib/orpc";

import { DatePicker } from "@/components/global/date-picker";
import { GeneratedAvatar } from "@/components/global/generated-avatar";
import { LoadingState } from "@/components/global/loading-state";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";

import {
  updateTaskSchema,
  type UpdateTaskSchema,
} from "@/modules/tasks/schema";
import { FolderIcon, ListChecksIcon, User2Icon } from "lucide-react";

interface UpdateTaskFormProps {
  onCancel?: () => void;
  taskId: string;
}

export const UpdateTaskForm = ({ onCancel, taskId }: UpdateTaskFormProps) => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { workspaceId } = useParams<{ workspaceId: string }>();

  const { data: projects, isLoading: isLoadingProjects } = useQuery(
    orpc.projects.list.queryOptions({ input: { workspaceId } })
  );

  const { data: members, isLoading: isLoadingMembers } = useQuery(
    orpc.members.list.queryOptions({ input: { workspaceId } })
  );

  const { data: task, isLoading: isLoadingTask } = useQuery(
    orpc.tasks.get.queryOptions({ input: { taskId } })
  );

  const projectOptions = projects?.rows.map((project) => ({
    id: project.$id,
    name: project.name,
    imageUrl: project.imageUrl,
  }));

  const memberOptions = members?.rows.map((member) => ({
    id: member.$id,
    name: member.name,
  }));

  const form = useForm<UpdateTaskSchema>({
    resolver: zodResolver(updateTaskSchema),
    defaultValues: {
      ...task,
      workspaceId,
      taskId,
    },
  });

  const { mutate, isPending } = useMutation(
    orpc.tasks.update.mutationOptions({
      onSuccess: (data) => {
        toast.success(`Task "${data.name}" updated successfully!`);
        queryClient.invalidateQueries(
          orpc.tasks.list.queryOptions({ input: { workspaceId } })
        );
        queryClient.invalidateQueries(
          orpc.tasks.get.queryOptions({ input: { taskId } })
        );
        form.reset();
        onCancel?.();
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Failed to update task. Please try again.");
        }
      },
    })
  );

  const onSubmit = (values: UpdateTaskSchema) => {
    mutate(values);
  };

  const isLoading = isLoadingProjects || isLoadingMembers || isLoadingTask;

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Edit Task</CardTitle>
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
                  <FormLabel>Task Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter task name..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="assigneeId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assignee</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue
                            placeholder={
                              <div className="flex items-center gap-x-2">
                                <User2Icon className="text-muted-foreground size-4" />
                                <span>Select assignee</span>
                              </div>
                            }
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent align="start">
                        {memberOptions?.map((member) => (
                          <SelectItem key={member.id} value={member.id}>
                            <div className="flex items-center gap-x-2">
                              <GeneratedAvatar
                                seed={member.name}
                                variant="initials"
                                className="size-6"
                              />
                              <span>{member.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="projectId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue
                            placeholder={
                              <div className="flex items-center gap-x-2">
                                <FolderIcon className="text-muted-foreground size-4" />
                                <span>Select project</span>
                              </div>
                            }
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent align="start">
                        {projectOptions?.map((project) => (
                          <SelectItem key={project.id} value={project.id}>
                            <div className="flex items-center gap-x-2">
                              <GeneratedAvatar
                                seed={project.name}
                                imageUrl={project.imageUrl}
                                variant="glass"
                                className="size-6 rounded-md"
                              />
                              <span>{project.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Due Date</FormLabel>
                    <FormControl>
                      <DatePicker {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <div className="flex items-center gap-x-2">
                            <ListChecksIcon className="text-muted-foreground size-4" />
                            <SelectValue placeholder="Select status" />
                          </div>
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent align="start">
                        <SelectItem value={TaskStatus.BACKLOG}>
                          Backlog
                        </SelectItem>
                        <SelectItem value={TaskStatus.IN_PROGRESS}>
                          In Progress
                        </SelectItem>
                        <SelectItem value={TaskStatus.IN_REVIEW}>
                          In Review
                        </SelectItem>
                        <SelectItem value={TaskStatus.TODO}>Todo</SelectItem>
                        <SelectItem value={TaskStatus.DONE}>Done</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
  );
};
