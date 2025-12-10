"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { isDefinedError } from "@orpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { orpc } from "@/lib/orpc";

import { registerSchema, type RegisterSchema } from "../../schema";
import { AuthForm } from "../components/auth-form";

export const SignUpView = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", confirmPassword: "" },
  });

  const { mutate, isPending } = useMutation(
    orpc.auth.register.mutationOptions({
      onSuccess: () => {
        toast.success("You have successfully registered.");
        router.refresh();
        queryClient.invalidateQueries(orpc.auth.get.queryOptions());
      },
      onError: (error) => {
        if (isDefinedError(error)) {
          toast.error(error.message);
        } else {
          toast.error("Failed to register. Please try again.");
        }
      },
    })
  );

  const onSubmit = (values: RegisterSchema) => {
    mutate(values);
  };

  return (
    <AuthForm
      type="sign-up"
      form={form}
      onSubmit={onSubmit}
      isLoading={isPending}
      fields={[
        {
          name: "name",
          type: "text",
          placeholder: "Your name",
          label: "Name",
        },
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
        {
          name: "confirmPassword",
          type: "password",
          placeholder: "Confirm your password",
          label: "Confirm Password",
        },
      ]}
    />
  );
};
