"use client";

import { isDefinedError } from "@orpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { PencilIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import type { Task } from "@/config/types";
import { orpc } from "@/lib/orpc";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";

interface TaskDescriptionProps {
  task: Task;
}

export const TaskDescription = ({ task }: TaskDescriptionProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(task.description);

  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation(
    orpc.tasks.update.mutationOptions({
      onSuccess: () => {
        toast.success("Task updated successfully!");
        queryClient.invalidateQueries(
          orpc.tasks.list.queryOptions({
            input: { workspaceId: task.workspaceId },
          })
        );
        queryClient.invalidateQueries(
          orpc.tasks.get.queryOptions({ input: { taskId: task.$id } })
        );
        setIsEditing(false);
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

  const handleSave = () => {
    mutate({
      taskId: task.$id,
      description: value,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="lg:text-lg">Description</CardTitle>
        <CardDescription>A brief description of your task.</CardDescription>
        <CardAction>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsEditing((prev) => !prev)}
          >
            {isEditing ? (
              <>
                <XIcon />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <PencilIcon />
                <span>Edit</span>
              </>
            )}
          </Button>
        </CardAction>
      </CardHeader>

      <div className="px-6">
        <Separator />
      </div>

      <CardContent>
        {isEditing ? (
          <div className="flex flex-col gap-y-4">
            <Textarea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              disabled={isPending}
              rows={4}
              className="min-h-[100px]"
              placeholder="Add task description..."
            />
            <Button
              size="sm"
              className="w-fit ml-auto"
              onClick={handleSave}
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Spinner className="size-4" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        ) : (
          <div>
            {task.description ? (
              <p className="wrap-break-word text-sm">{task.description}</p>
            ) : (
              <span className="text-center text-sm text-muted-foreground">
                No description
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
