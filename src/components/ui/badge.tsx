import { statusConfig } from "@/lib/constants";
import type { ClientStatus } from "@/lib/supabase/types";

interface BadgeProps {
  status: ClientStatus;
  className?: string;
}

export function Badge({ status, className = "" }: BadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${className}`}
      style={{
        color: config.color,
        backgroundColor: config.bgColor,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: config.color }}
      />
      {config.label}
    </span>
  );
}
