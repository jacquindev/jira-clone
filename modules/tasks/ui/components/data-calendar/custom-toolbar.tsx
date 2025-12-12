"use client";

import { type DateNavigationAction } from "@/config/types";

import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

interface CustomToolbarProps {
  date: Date;
  onNavigate: (action: DateNavigationAction) => void;
}

export const CustomToolbar = ({ date, onNavigate }: CustomToolbarProps) => {
  return (
    <div className="flex mb-6 gap-x-2 items-center w-full justify-center">
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={() => onNavigate("PREV")}
      >
        <ChevronLeftIcon className="size-4" />
      </Button>

      <div className="shadow-xs flex items-center border border-border dark:bg-input/30 dark:border-input rounded-md px-3 py-2 h-8 justify-center w-full gap-2">
        <CalendarIcon className="size-4" />
        <p className="text-sm font-medium">{format(date, "MMMM yyyy")}</p>
      </div>

      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        onClick={() => onNavigate("NEXT")}
      >
        <ChevronRightIcon className="size-4" />
      </Button>
    </div>
  );
};
