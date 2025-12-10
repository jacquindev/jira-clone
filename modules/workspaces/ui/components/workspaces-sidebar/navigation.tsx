import { HomeIcon, ListTodoIcon, SettingsIcon, Users2Icon } from "lucide-react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

const navigationRoutes = [
  { label: "Home", href: "", icon: HomeIcon },
  { label: "My Tasks", href: "/tasks", icon: ListTodoIcon },
  { label: "Settings", href: "/settings", icon: SettingsIcon },
  { label: "Members", href: "/members", icon: Users2Icon },
];

export const Navigation = () => {
  const pathname = usePathname();

  const { workspaceId } = useParams<{ workspaceId: string }>();

  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {navigationRoutes.map((item) => {
            const fullHref = `/workspaces/${workspaceId}${item.href}`;
            const isActive = pathname === fullHref;

            return (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  className={cn(
                    "hover:scale-102 transition-all duration-300",
                    isActive && "scale-102 shadow-sm"
                  )}
                >
                  <Link href={fullHref}>
                    <item.icon />
                    <span>{item.label}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
};
