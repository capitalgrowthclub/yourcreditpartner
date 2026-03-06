"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { iconMap } from "./icon-map";

interface NavItemProps {
  href: string;
  label: string;
  icon: string;
  collapsed?: boolean;
}

export function NavItem({ href, label, icon, collapsed }: NavItemProps) {
  const pathname = usePathname();
  // Exact match only — prevents /dashboard/clients from matching /dashboard/clients/new
  const isActive = pathname === href;
  const Icon = iconMap[icon];

  return (
    <Link
      href={href}
      className={`
        group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium
        transition-colors duration-150
        ${
          isActive
            ? "bg-accent/10 text-accent"
            : "text-muted-foreground hover:text-foreground hover:bg-card-hover"
        }
        ${collapsed ? "justify-center px-2" : ""}
      `}
      title={collapsed ? label : undefined}
    >
      {Icon && (
        <Icon
          className={`h-5 w-5 shrink-0 ${isActive ? "text-accent" : "text-muted group-hover:text-foreground"}`}
        />
      )}
      {!collapsed && <span>{label}</span>}
    </Link>
  );
}
