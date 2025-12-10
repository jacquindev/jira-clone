import { ThemeToggle } from "@/components/theme/theme-toggle";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { UserButton } from "@/modules/auth/ui/components/user-button";

export const WorkspacesNavbar = () => {
  return (
    <nav className="rounded-t-2xl px-4 flex items-center justify-between h-16 border-b-3 border-sidebar bg-background sticky top-0 z-50">
      <div className="flex items-center gap-x-2">
        <SidebarTrigger />
        <ThemeToggle />
      </div>
      <UserButton />
    </nav>
  );
};
