import { AlertTriangleIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export const ErrorState = () => {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-12 bg-destructive/20">
          <AlertTriangleIcon className="size-6 text-destructive" />
        </EmptyMedia>
        <EmptyTitle>Oops! Something went wrong</EmptyTitle>
        <EmptyDescription>There is an unknown error occurred.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild>
          <Link href={`/workspaces`}>Back to Workspaces</Link>
        </Button>
      </EmptyContent>
    </Empty>
  );
};
