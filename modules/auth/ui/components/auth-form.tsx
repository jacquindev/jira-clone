/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Image from "next/image";
import Link from "next/link";
import { FieldValues, UseFormReturn } from "react-hook-form";

import { signUpWithGitHub, signUpWithGoogle } from "@/lib/oauth";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

interface AuthFormProps {
  type: "sign-in" | "sign-up";
  form: UseFormReturn<any, any, FieldValues>;
  onSubmit: (values?: any) => void;
  fields: Array<{
    name: string;
    label?: string;
    placeholder?: string;
    type?: "text" | "email" | "password";
  }>;
  isLoading?: boolean;
}

export const AuthForm = ({
  type,
  form,
  onSubmit,
  fields,
  isLoading,
}: AuthFormProps) => {
  const isSignIn = type === "sign-in";

  const handleSignInWithGithub = async () => {
    await signUpWithGitHub();
  };

  const handleSignInWithGoogle = async () => {
    await signUpWithGoogle();
  };

  return (
    <div className="flex flex-col gap-6 w-full items-center max-w-7xl mx-auto">
      <Card className="overflow-hidden rounded-2xl p-0 shadow-2xl drop-shadow-lg w-full">
        <CardContent className="grid lg:grid-cols-2 p-0">
          <Form {...form}>
            <form className="p-6 md:p-8" onSubmit={form.handleSubmit(onSubmit)}>
              <div className="flex flex-col gap-6">
                <div className="flex flex-col items-center text-center space-y-1">
                  <CardTitle className="text-2xl font-bold">
                    {isSignIn ? "Welcome back!" : "Let's get started!"}
                  </CardTitle>
                  <CardDescription className="text-lg text-muted-foreground">
                    {isSignIn
                      ? "Please login to continue."
                      : "Get started by creating your account."}
                  </CardDescription>
                </div>

                <div className="grid gap-6">
                  <div className="grid grid-cols-2 gap-6">
                    <Button
                      size="lg"
                      type="button"
                      variant="outline"
                      disabled={isLoading}
                      onClick={handleSignInWithGithub}
                    >
                      <Image
                        src="/github.svg"
                        alt=""
                        width={20}
                        height={20}
                        className="dark:invert"
                      />
                      GitHub
                    </Button>
                    <Button
                      size="lg"
                      type="button"
                      variant="outline"
                      disabled={isLoading}
                      onClick={handleSignInWithGoogle}
                    >
                      <Image
                        src="/google.svg"
                        alt=""
                        width={20}
                        height={20}
                        className="dark:invert"
                      />
                      Google
                    </Button>
                  </div>

                  <div
                    className={cn(
                      "relative text-center text-base",
                      "after:inset-0 after:absolute after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-primary/50"
                    )}
                  >
                    <span className="relative z-10 bg-card px-2 text-muted-foreground">
                      Or continue with
                    </span>
                  </div>

                  {fields.map((f) => {
                    const { type, name, label, placeholder } = f;

                    return (
                      <FormField
                        control={form.control}
                        key={name}
                        name={name}
                        render={({ field }) => (
                          <FormItem className="flex flex-col space-y-0.5">
                            <FormLabel>{label}</FormLabel>
                            <FormControl>
                              <Input
                                type={type}
                                placeholder={placeholder}
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    );
                  })}

                  <Button type="submit" size="lg" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Spinner className="size-4" />
                        {isSignIn ? "Signing in..." : "Signing up..."}
                      </>
                    ) : isSignIn ? (
                      "Sign In"
                    ) : (
                      "Sign Up"
                    )}
                  </Button>

                  <div className="text-center text-sm">
                    {isSignIn
                      ? "Don't have an account?"
                      : "Already have an account?"}{" "}
                    <Link
                      href={isSignIn ? "/sign-up" : "/sign-in"}
                      className="font-medium text-secondary hover:underline hover:underline-offset-4"
                    >
                      {isSignIn ? "Create one" : "Login"}
                    </Link>
                    .
                  </div>
                </div>
              </div>
            </form>
          </Form>

          <div className="relative hidden lg:flex flex-col items-center justify-center gap-y-8 bg-radial from-primary/10 via-primary/30 via-40% from-15% to-80% to-card">
            <Image
              src="/logo.svg"
              alt="logo"
              width={48}
              height={48}
              className="size-[92px] object-cover drop-shadow-primary/50 drop-shadow-md saturate-150"
            />
            <p className="text-4xl font-extrabold tracking-wide text-white drop-shadow-primary drop-shadow-md">
              Jira Clone
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="max-w-xs mx-auto text-center text-muted-foreground [&_a]:text-primary [&_a]:font-medium [&_a]:hover:underline [&_a]:hover:underline-offset-4">
        By clicking continue, you agree to our <br />
        <Link href="#">Terms of Service</Link> and{" "}
        <Link href="#">Privacy Policy</Link>.
      </div>
    </div>
  );
};
