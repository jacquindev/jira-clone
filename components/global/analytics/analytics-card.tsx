"use client";

import { cn } from "@/lib/utils";
import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface AnalyticsCardProps {
  title: string;
  value: number;
  variant: "up" | "down";
  increaseValue: number;
}

export const AnalyticsCard = ({
  title,
  value,
  variant,
  increaseValue,
}: AnalyticsCardProps) => {
  const iconColor = variant === "up" ? "text-emerald-500" : "text-red-500";
  const increaseColor = variant === "up" ? "text-emerald-500" : "text-red-500";
  const Icon = variant === "up" ? TrendingUpIcon : TrendingDownIcon;

  return (
    <Card className="@container/card min-w-[200px] w-full rounded-lg p-0 flex flex-col justify-between">
      <CardHeader className="p-4">
        <CardDescription className="text-sm text-muted-foreground">
          {title}
        </CardDescription>

        <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
          {value}
        </CardTitle>

        <CardAction>
          <Badge
            variant="outline"
            className="flex items-center gap-1 shadow-xs border border-input dark:bg-input/30 bg-muted/50"
          >
            <Icon className={cn(iconColor, "size-4")} />
            <span
              className={cn(increaseColor, "font-medium font-mono text-xs")}
            >
              {increaseValue > 0 ? `+${increaseValue}` : increaseValue}
            </span>
          </Badge>
        </CardAction>
      </CardHeader>
    </Card>
  );
};
