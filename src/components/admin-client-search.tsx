"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { statusConfig } from "@/lib/constants";
import type { ClientStatus } from "@/lib/supabase/types";
import { Search, X } from "lucide-react";

interface ClientRow {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: ClientStatus;
  amountCharged: number;
  createdAt: string;
  repId: string;
  repName: string;
  paymentCompletedAt: string | null;
}

interface AdminClientSearchProps {
  clients: ClientRow[];
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatPhone(digits: string) {
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return digits;
}

const allStatuses: ClientStatus[] = [
  "new_client",
  "payment_pending",
  "payment_received",
  "onboarding",
  "credit_repair_in_progress",
  "credit_improved",
  "completed",
  "cancelled",
];

export function AdminClientSearch({ clients }: AdminClientSearchProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ClientStatus | "all">("all");

  const filtered = useMemo(() => {
    let result = clients;

    if (statusFilter !== "all") {
      result = result.filter((c) => c.status === statusFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.firstName.toLowerCase().includes(q) ||
          c.lastName.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.phone.includes(q) ||
          c.repName.toLowerCase().includes(q)
      );
    }

    return result;
  }, [clients, search, statusFilter]);

  return (
    <div className="space-y-4">
      {/* Search and filter bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <input
            type="text"
            placeholder="Search by name, email, phone, or rep..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 w-full rounded-lg border border-border bg-card pl-10 pr-10 text-sm text-foreground placeholder:text-muted transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:ring-offset-2 focus:ring-offset-background hover:border-border-hover"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as ClientStatus | "all")
          }
          className="h-11 rounded-lg border border-border bg-card px-3 text-sm text-foreground transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:ring-offset-2 focus:ring-offset-background hover:border-border-hover cursor-pointer"
        >
          <option value="all">All Statuses</option>
          {allStatuses.map((s) => (
            <option key={s} value={s}>
              {statusConfig[s].label}
            </option>
          ))}
        </select>
      </div>

      {/* Results count */}
      <p className="text-xs text-muted">
        {filtered.length} {filtered.length === 1 ? "client" : "clients"}
        {statusFilter !== "all" && ` · ${statusConfig[statusFilter].label}`}
      </p>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="flex items-center justify-center rounded-xl border border-dashed border-border py-16">
          <p className="text-sm text-muted">No clients match your search</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-card">
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Client
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">
                  Rep
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">
                  Phone
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">
                  Amount
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">
                  Added
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((client) => (
                <tr
                  key={client.id}
                  className="border-b border-border last:border-0 transition-colors hover:bg-card-hover"
                >
                  <td className="px-4 py-3">
                    <Link href={`/admin/clients/${client.id}`} className="hover:text-accent transition-colors">
                      <p className="font-medium text-foreground">
                        {client.firstName} {client.lastName}
                      </p>
                      <p className="text-xs text-muted">{client.email}</p>
                    </Link>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <Link href={`/admin/sales-reps/${client.repId}`} className="text-muted hover:text-accent transition-colors">
                      {client.repName}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted hidden md:table-cell">
                    {formatPhone(client.phone)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge status={client.status} />
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span
                      className={
                        client.paymentCompletedAt
                          ? "text-emerald font-medium"
                          : "text-muted"
                      }
                    >
                      {formatCurrency(client.amountCharged)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted hidden lg:table-cell">
                    {formatDate(client.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
