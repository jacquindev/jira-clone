"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isDefinedError } from "@orpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { orpc } from "@/lib/orpc";

import { loginSchema, type LoginSchema } from "../../schema";
import { AuthForm } from "../components/auth-form";

export const SignInView = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const { mutate, isPending } = useMutation(
    orpc.auth.login.mutationOptions({
      onSuccess: () => {
        toast.success("You have successfully login!");
        router.refresh();
        queryClient.invalidateQueries(orpc.auth.get.queryOptions());
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Failed to login. Please try again.");
        }
      },
    })
  );

  const onSubmit = (values: LoginSchema) => {
    mutate(values);
  };

  return (
    <AuthForm
      type="sign-in"
      form={form}
      onSubmit={onSubmit}
      isLoading={isPending}
      fields={[
        {
          name: "email",
          type: "email",
          placeholder: "Your email address",
          label: "Email",
        },
        {
          name: "password",
          type: "password",
          placeholder: "Your password",
          label: "Password",
        },
      ]}
    />
  );
};
