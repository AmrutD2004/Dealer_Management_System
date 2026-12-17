import { Bell, Moon, Search, Sun } from "lucide-react";
import { useContext } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useTheme } from "@/components/theme-provider";
import { AuthContext } from "@/Contexts/AuthContext";
import { cn, getUserInitials } from "@/lib/utils";

const iconButtonClass =
  "h-10 w-10 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground";
const iconClass = "size-[18px]";

function NavbarDivider() {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      className="h-6 w-px shrink-0 self-center bg-border"
    />
  );
}

export default function Navbar() {
  const { setTheme, theme } = useTheme();
  const { userInfo } = useContext(AuthContext);

  const first = userInfo?.firstName?.trim() ?? "";
  const last = userInfo?.lastName?.trim() ?? "";
  const fullName = [first, last].filter(Boolean).join(" ");
  const displayName = fullName || userInfo?.email || "User";
  const initials = getUserInitials(userInfo);

  return (
    <header className="fixed flex h-20 w-full items-center border-b border-border bg-background z-50 ms-4">
      <div className="flex w-full items-center justify-between px-6 lg:px-9">
        {/* Left: sidebar toggle */}

        <div className="flex items-center gap-2">
          <SidebarTrigger className="h-10 w-10 rounded-full text-muted-foreground hover:bg-muted hover:text-foreground" />

          <NavbarDivider />
        </div>

        {/* Right: actions */}

        <div className="fixed right-6 top-0 flex h-20 items-center gap-2 lg:right-9">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            className={iconButtonClass}
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            {theme === "light" ? (
              <Moon className={iconClass} />
            ) : (
              <Sun className={iconClass} />
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Search"
            className={iconButtonClass}
          >
            <Search className={iconClass} />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Notifications"
            className={cn(iconButtonClass, "relative")}
          >
            <Bell className={iconClass} />

            <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#F8B52C]" />
          </Button>

          <NavbarDivider />

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  className="h-10 w-10 rounded-full p-0 hover:bg-transparent"
                  aria-label="Account menu"
                />
              }
            >
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-primary text-xs font-bold text-primary-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-64">
              <div className="px-3 py-2">
                <p className="truncate text-sm font-semibold text-foreground">
                  {displayName}
                </p>

                {userInfo?.email && (
                  <p className="truncate text-xs text-muted-foreground">
                    {userInfo.email}
                  </p>
                )}
              </div>

              <DropdownMenuSeparator />

              <DropdownMenuItem>Profile</DropdownMenuItem>

              <DropdownMenuItem>Settings</DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem className="text-red-600">
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
