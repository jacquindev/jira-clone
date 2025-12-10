import { VariantProps } from "class-variance-authority";
import { JSX, useState } from "react";

import { ResponsiveDialog } from "@/components/global/responsive-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const useConfirm = (
  title: string,
  description: string,
  variant: VariantProps<typeof buttonVariants>["variant"] = "default"
): [() => JSX.Element, () => Promise<boolean>] => {
  const [promise, setPromise] = useState<{
    resolve: (value: boolean) => void;
  } | null>(null);

  const confirm = () => {
    if (promise !== null) {
      console.warn("Confirmation dialog already open");
      return Promise.resolve(false);
    }

    return new Promise<boolean>((resolve) => {
      setPromise({ resolve });
    });
  };

  const handleClose = () => {
    promise?.resolve(false);
    setPromise(null);
  };

  const handleConfirm = () => {
    promise?.resolve(true);
    handleClose();
  };

  const handleCancel = () => {
    promise?.resolve(false);
    handleClose();
  };

  const ConfirmationDialog = () => (
    <ResponsiveDialog open={promise !== null} onOpenChange={handleClose}>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="w-full flex flex-col-reverse lg:flex-row gap-2 items-center justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="w-full lg:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleConfirm}
              className="w-full lg:w-auto"
              variant={variant}
            >
              Confirm
            </Button>
          </div>
        </CardContent>
      </Card>
    </ResponsiveDialog>
  );

  return [ConfirmationDialog, confirm];
};
