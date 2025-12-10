import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Spinner } from "@/components/ui/spinner";

export const LoadingState = () => {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon" className="size-12 bg-primary/20">
          <Spinner className="size-6 text-primary" />
        </EmptyMedia>
        <EmptyTitle>Loading...</EmptyTitle>
        <EmptyDescription>
          Be patient. This may only take a few seconds.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
};
