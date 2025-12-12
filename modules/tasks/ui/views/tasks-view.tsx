"use client";

import { TaskViewSwitcher } from "../components/task-view-switcher";

export const TasksView = () => {
  return (
    <div className="flex flex-col gap-6">
      <TaskViewSwitcher />
    </div>
  );
};
