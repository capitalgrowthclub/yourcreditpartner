import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { statusConfig } from "@/lib/constants";
import type { ClientStatus } from "@/lib/supabase/types";
import Link from "next/link";
import { Users, ClipboardList, DollarSign, Clock } from "lucide-react";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  // Fetch all stats in parallel
  const [repsResult, clientsResult, recentClientsResult] = await Promise.all([
    supabase.from("profiles").select("id").eq("role", "sales_rep"),
    supabase.from("clients").select("id, status, amount_charged, payment_completed_at"),
    supabase
      .from("clients")
      .select("id, first_name, last_name, status, amount_charged, created_at, sales_rep_id")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  const reps = repsResult.data || [];
  const allClients = clientsResult.data || [];
  const recentClients = recentClientsResult.data || [];

  const totalRevenue = allClients
    .filter((c) => c.payment_completed_at)
    .reduce((sum, c) => sum + (c.amount_charged || 0), 0);

  const pendingPayments = allClients.filter(
    (c) => c.status === "new_client" || c.status === "payment_pending"
  ).length;

  // Status breakdown
  const statusCounts = allClients.reduce(
    (acc, c) => {
      acc[c.status] = (acc[c.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return (
    <>
      <PageHeader
        title="Overview"
        subtitle="Platform-wide metrics and activity."
      />

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card padding="lg">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
              <Users className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-xs text-muted">Active Sales Reps</p>
              <p className="text-2xl font-bold text-foreground">
                {reps.length}
              </p>
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
              <ClipboardList className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-xs text-muted">Total Clients</p>
              <p className="text-2xl font-bold text-foreground">
                {allClients.length}
              </p>
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald/10">
              <DollarSign className="h-5 w-5 text-emerald" />
            </div>
            <div>
              <p className="text-xs text-muted">Revenue Collected</p>
              <p className="text-2xl font-bold text-foreground">
                {formatCurrency(totalRevenue)}
              </p>
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-status-payment-pending-bg">
              <Clock className="h-5 w-5 text-status-payment-pending" />
            </div>
            <div>
              <p className="text-xs text-muted">Pending Payments</p>
              <p className="text-2xl font-bold text-foreground">
                {pendingPayments}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Clients by status */}
        <Card padding="lg">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Clients by Status
          </h2>
          {allClients.length === 0 ? (
            <p className="text-sm text-muted">No clients yet</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(statusConfig).map(([status, config]) => {
                const count = statusCounts[status] || 0;
                if (count === 0) return null;
                const pct = Math.round((count / allClients.length) * 100);
                return (
                  <div key={status}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-foreground">
                        {config.label}
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {count}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-card-hover overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: config.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* Recent activity */}
        <Card padding="lg">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
            Recent Clients
          </h2>
          {recentClients.length === 0 ? (
            <p className="text-sm text-muted">No recent activity</p>
          ) : (
            <div className="space-y-3">
              {recentClients.map((client) => (
                <Link
                  key={client.id}
                  href={`/admin/clients/${client.id}`}
                  className="flex items-center justify-between py-2 px-1 rounded-lg hover:bg-card-hover transition-colors -mx-1"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {client.first_name} {client.last_name}
                    </p>
                    <p className="text-xs text-muted">
                      {formatDateTime(client.created_at)}
                    </p>
                  </div>
                  <Badge status={client.status as ClientStatus} />
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
