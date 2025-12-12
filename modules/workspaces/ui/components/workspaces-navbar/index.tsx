"use client";

import { usePathname } from "next/navigation";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

import { UserButton } from "@/modules/auth/ui/components/user-button";

const pathnameMap = {
  tasks: {
    title: "My Tasks",
    description: "View all of your tasks here.",
  },
  projects: {
    title: "My Project",
    description: "View tasks of your project here.",
  },
};

const defaultMap = {
  title: "Home",
  description: "Monitor all of your projects and tasks here.",
};

export const WorkspacesNavbar = () => {
  const pathname = usePathname();
  const pathnameParts = pathname.split("/");
  const pathnameKey = pathnameParts[3] as keyof typeof pathnameMap;

  const { title, description } = pathnameMap[pathnameKey] || defaultMap;

  return (
    <nav className="rounded-t-2xl px-4 flex items-center justify-between h-16 border-b-3 border-sidebar bg-background sticky top-0 z-50">
      <div className="flex items-center gap-x-2">
        <SidebarTrigger className="-ml-1" />
        <ThemeToggle />
        <Separator
          orientation="vertical"
          className="data-[orientation=vertical]:h-5 mr-2"
        />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbPage>{title}</BreadcrumbPage>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden lg:block" />
            <p className="text-sm text-muted-foreground hidden lg:block truncate">
              {description}
            </p>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="flex items-center gap-x-2">
        <UserButton />
      </div>
    </nav>
  );
};
