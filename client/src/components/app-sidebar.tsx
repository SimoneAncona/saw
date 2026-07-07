import { NavLink, useNavigate } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  SquaresFourIcon,
  FolderOpenIcon,
  FilesIcon,
  UserIcon,
  SignOutIcon,
} from "@phosphor-icons/react";
import { useAuth } from "@/hooks/use-auth";
import { UsersIcon } from "@phosphor-icons/react/dist/ssr";

const NAV = [
  { to: "/", icon: SquaresFourIcon, label: "Dashboard" },
  { to: "/projects", icon: FolderOpenIcon, label: "Projects" },
  { to: "/documents", icon: FilesIcon, label: "Documents" },
  { to: "/users", icon: UsersIcon, label: "Users" },
];

export function AppSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-3 py-3">
        <img width={"60px"} src="/favicon.svg" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarMenu>
            {NAV.map(({ to, icon: Icon, label }) => (
              <SidebarMenuItem key={to}>
                <SidebarMenuButton asChild tooltip={label}>
                  <NavLink
                    to={to}
                    end={to === "/"}
                    className={({ isActive }) =>
                      isActive
                        ? "text-foreground font-medium"
                        : "text-muted-foreground"
                    }
                  >
                    <Icon size={18} />
                    <span>{label}</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Profile">
              <UserIcon size={18} />
              <span>{user?.name ?? "Guest"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Sign out"
              className="text-destructive hover:text-destructive"
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              <SignOutIcon size={18} />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
