"use client";

import { isDefinedError } from "@orpc/client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarIcon,
  PlusIcon,
  SquareKanbanIcon,
  Table2Icon,
} from "lucide-react";
import { useParams } from "next/navigation";
import { useQueryState } from "nuqs";
import { useCallback } from "react";
import { toast } from "sonner";

import { TaskStatus } from "@/config/types";
import { orpc } from "@/lib/orpc";
import { cn } from "@/lib/utils";

import { LoadingState } from "@/components/global/loading-state";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { useCreateTaskModal } from "@/modules/tasks/hooks/use-create-task-modal";
import { useTaskFilters } from "@/modules/tasks/hooks/use-task-filters";

import { CreateTaskModal } from "./create-task/modal";
import { DataCalendar } from "./data-calendar";
import { DataFilters } from "./data-filters";
import { DataKanban } from "./data-kanban";
import { DataTable } from "./data-table";
import { columns } from "./data-table/columns";

interface TaskViewSwitcherProps {
  hideProjectFilter?: boolean;
}

export const TaskViewSwitcher = ({
  hideProjectFilter,
}: TaskViewSwitcherProps) => {
  const queryClient = useQueryClient();

  const { open } = useCreateTaskModal();

  const { workspaceId, projectId: paramProjectId } = useParams<{
    workspaceId: string;
    projectId: string;
  }>();

  const [view, setView] = useQueryState("task-view", {
    defaultValue: "table",
  });

  const [{ status, assigneeId, projectId, dueDate }] = useTaskFilters();

  const { data: tasks, isLoading: isLoadingTasks } = useQuery(
    orpc.tasks.list.queryOptions({
      input: {
        workspaceId,
        status,
        assigneeId,
        projectId: paramProjectId || projectId,
        dueDate,
      },
    })
  );

  const { mutate: bulkUpdate, isPending: isBulkUpdating } = useMutation(
    orpc.tasks.bulkUpdate.mutationOptions({
      onSuccess: () => {
        toast.success("Tasks updated successfully!");
        queryClient.invalidateQueries(
          orpc.tasks.list.queryOptions({ input: { workspaceId } })
        );
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Failed to update tasks. Please try again.");
        }
      },
    })
  );

  const onKanbanChange = useCallback(
    (tasks: { $id: string; status: TaskStatus; position: number }[]) => {
      bulkUpdate({ tasks });
    },
    [bulkUpdate]
  );

  const tabsList = [
    {
      value: "table",
      label: "Table",
      icon: Table2Icon,
      content: <DataTable columns={columns} data={tasks?.rows ?? []} />,
    },
    {
      value: "kanban",
      label: "Kanban",
      icon: SquareKanbanIcon,
      content: (
        <DataKanban
          data={tasks?.rows ?? []}
          onChange={onKanbanChange}
          className={cn(isBulkUpdating && "cursor-progress opacity-50")}
        />
      ),
    },
    {
      value: "calendar",
      label: "Calendar",
      icon: CalendarIcon,
      content: <DataCalendar data={tasks?.rows ?? []} />,
    },
  ];

  return (
    <>
      <CreateTaskModal />
      <Tabs
        defaultValue={view}
        onValueChange={setView}
        className="flex-1 w-full border rounded-lg shadow-xs"
      >
        <div className="h-full flex flex-col overflow-auto p-4">
          <div className="flex flex-col gap-y-2 lg:flex-row justify-between items-center">
            <TabsList className="w-full lg:w-auto">
              {tabsList.map((item) => (
                <TabsTrigger
                  key={item.value}
                  value={item.value}
                  className="h-8 w-full lg:w-auto"
                >
                  <item.icon />
                  <span>{item.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
            <Button size="sm" className="w-full lg:w-auto" onClick={open}>
              <PlusIcon className="size-4" />
              <span>New</span>
            </Button>
          </div>

          <Separator className="my-4" />
          <DataFilters hideProjectFilter={hideProjectFilter} />

          <Separator className="my-4" />
          {isLoadingTasks ? (
            <LoadingState />
          ) : (
            tabsList.map((item) => (
              <TabsContent key={item.value} value={item.value}>
                {item.content}
              </TabsContent>
            ))
          )}
        </div>
      </Tabs>
    </>
  );
};
