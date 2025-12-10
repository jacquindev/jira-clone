import Image from "next/image";
import Link from "next/link";
import React from "react";

import { ThemeToggle } from "@/components/theme/theme-toggle";

import { UserButton } from "@/modules/auth/ui/components/user-button";

type Props = { children: React.ReactNode };

const Layout = ({ children }: Props) => {
  return (
    <main className="relative min-h-svh flex flex-col flex-1 overflow-hidden">
      {/* Header */}
      <header className="h-16 px-6 flex items-center justify-between border-b bg-background/80 backdrop-blur-xl fixed top-0 left-0 right-0 z-50 shadow-sm">
        <Link href="/workspaces" className="flex items-center gap-2">
          <Image src="/logo.svg" alt="logo" width={28} height={28} />
          <p className="text-2xl font-bold">Jira Clone</p>
        </Link>

        <div className="flex items-center gap-3">
          <UserButton />
          <ThemeToggle />
        </div>
      </header>

      {/* Background Glow */}
      <div
        className="absolute inset-0 -z-10 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at center, var(--primary) 0%, transparent 70%)",
          backgroundSize: "300% 300%",
          opacity: 0.6,
        }}
      />

      {/* Content */}
      <div className="flex flex-1 flex-col items-center justify-center mt-16">
        <div className="container p-6 md:p-8 mx-auto">{children}</div>
      </div>
    </main>
  );
};

export default Layout;
