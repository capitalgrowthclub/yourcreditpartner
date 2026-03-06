"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PanelLeftClose, PanelLeft, LogOut, Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { NavItem } from "./nav-item";
import type { NavItem as NavItemType } from "@/lib/constants";

interface SidebarProps {
  navItems: NavItemType[];
  userName: string;
  userEmail: string;
}

export function Sidebar({ navItems, userName, userEmail }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside
      className={`
        hidden lg:flex flex-col border-r border-border bg-card
        transition-all duration-200 ease-in-out h-svh sticky top-0
        ${collapsed ? "w-[72px]" : "w-[260px]"}
      `}
    >
      {/* Header */}
      <div
        className={`flex items-center border-b border-border h-14 px-4 ${collapsed ? "justify-center" : "justify-between"}`}
      >
        {!collapsed && (
          <span className="text-sm font-bold tracking-tight text-foreground">
            YourCreditPartner
          </span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-muted hover:text-foreground transition-colors cursor-pointer p-1 rounded-md hover:bg-card-hover"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeft className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map((item) => (
          <NavItem
            key={item.href}
            href={item.href}
            label={item.label}
            icon={item.icon}
            collapsed={collapsed}
          />
        ))}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-border p-3 space-y-1">
        {/* Notifications */}
        <button
          className={`
            flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium w-full
            text-muted-foreground hover:text-foreground hover:bg-card-hover
            transition-colors duration-150 cursor-pointer
            ${collapsed ? "justify-center px-2" : ""}
          `}
          title="Notifications"
        >
          <Bell className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Notifications</span>}
        </button>

        {/* User info + sign out */}
        <div
          className={`flex items-center gap-3 rounded-lg px-3 py-2.5 ${collapsed ? "justify-center px-2" : ""}`}
        >
          {/* Avatar */}
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent text-xs font-bold">
            {userName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {userName}
              </p>
              <p className="text-xs text-muted truncate">{userEmail}</p>
            </div>
          )}
          <button
            onClick={handleSignOut}
            className="text-muted hover:text-danger transition-colors cursor-pointer p-1 rounded-md hover:bg-card-hover"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
