import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
// Badge available for future use
import Link from "next/link";

function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

const statusColors: Record<string, string> = {
  success: "text-emerald bg-emerald/10",
  failed: "text-red-400 bg-red-400/10",
  pending: "text-yellow-400 bg-yellow-400/10",
  retrying: "text-orange-400 bg-orange-400/10",
};

export default async function AdminIntegrationsPage() {
  const supabase = await createClient();

  // Fetch clients and sync logs in parallel
  const [clientsResult, syncLogsResult] = await Promise.all([
    supabase
      .from("clients")
      .select(
        "id, first_name, last_name, payment_completed_at, ghl_synced_at, array_first_pull_at, disputefox_synced_at, credonit_signup_completed_at"
      ),
    supabase
      .from("integration_sync_log")
      .select("id, client_id, integration, action, status, created_at, clients(id, first_name, last_name)")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const clients = clientsResult.data || [];
  const syncLogs = syncLogsResult.data || [];

  // GHL: synced vs total with payment_completed_at
  const ghlEligible = clients.filter((c) => c.payment_completed_at);
  const ghlSynced = ghlEligible.filter((c) => c.ghl_synced_at).length;
  const ghlPending = ghlEligible.length - ghlSynced;

  // Array: synced vs total with credonit_signup_completed_at
  const arrayEligible = clients.filter((c) => c.credonit_signup_completed_at);
  const arraySynced = arrayEligible.filter((c) => c.array_first_pull_at).length;
  const arrayPending = arrayEligible.length - arraySynced;

  // DisputeFox: synced vs total with array_first_pull_at
  const dfEligible = clients.filter((c) => c.array_first_pull_at);
  const dfSynced = dfEligible.filter((c) => c.disputefox_synced_at).length;
  const dfPending = dfEligible.length - dfSynced;

  // Payment: paid vs total
  const paymentSynced = clients.filter((c) => c.payment_completed_at).length;
  const paymentPending = clients.length - paymentSynced;

  // Count failed from sync logs for each integration
  const failedCounts: Record<string, number> = {};
  for (const log of syncLogs) {
    if (log.status === "failed") {
      failedCounts[log.integration] = (failedCounts[log.integration] || 0) + 1;
    }
  }

  const integrations = [
    {
      name: "GHL",
      synced: ghlSynced,
      pending: ghlPending,
      failed: failedCounts["ghl"] || 0,
      total: ghlEligible.length,
    },
    {
      name: "Array",
      synced: arraySynced,
      pending: arrayPending,
      failed: failedCounts["array"] || 0,
      total: arrayEligible.length,
    },
    {
      name: "DisputeFox",
      synced: dfSynced,
      pending: dfPending,
      failed: failedCounts["disputefox"] || 0,
      total: dfEligible.length,
    },
    {
      name: "Payment",
      synced: paymentSynced,
      pending: paymentPending,
      failed: failedCounts["payment"] || 0,
      total: clients.length,
    },
  ];

  return (
    <>
      <PageHeader
        title="Integrations"
        subtitle="Sync status and health across all integrations."
      />

      {/* Integration summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {integrations.map((integration) => (
          <Card key={integration.name} padding="lg">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              {integration.name}
            </h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted">Synced</span>
                <span className="text-sm font-medium text-emerald">
                  {integration.synced}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted">Pending</span>
                <span className="text-sm font-medium text-yellow-400">
                  {integration.pending}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted">Failed</span>
                <span className="text-sm font-medium text-red-400">
                  {integration.failed}
                </span>
              </div>
              <div className="mt-2 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted">Total Eligible</span>
                  <span className="text-sm font-medium text-foreground">
                    {integration.total}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent Sync Activity */}
      <Card padding="lg">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
          Recent Sync Activity
        </h2>
        {syncLogs.length === 0 ? (
          <p className="text-sm text-muted">No sync activity yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 pr-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Time
                  </th>
                  <th className="text-left py-2 pr-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Client
                  </th>
                  <th className="text-left py-2 pr-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Integration
                  </th>
                  <th className="text-left py-2 pr-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Action
                  </th>
                  <th className="text-left py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {syncLogs.map((log) => {
                  const logData = log as unknown as {
                    id: string;
                    created_at: string;
                    integration: string;
                    action: string;
                    status: string;
                    clients: { id: string; first_name: string; last_name: string } | null;
                  };
                  return (
                    <tr
                      key={logData.id}
                      className="border-b border-border/50 hover:bg-card-hover transition-colors"
                    >
                      <td className="py-2.5 pr-4 text-muted whitespace-nowrap">
                        {formatDateTime(logData.created_at)}
                      </td>
                      <td className="py-2.5 pr-4">
                        {logData.clients ? (
                          <Link
                            href={`/admin/clients/${logData.clients.id}`}
                            className="text-accent hover:underline"
                          >
                            {logData.clients.first_name} {logData.clients.last_name}
                          </Link>
                        ) : (
                          <span className="text-muted">Unknown</span>
                        )}
                      </td>
                      <td className="py-2.5 pr-4 text-foreground capitalize">
                        {logData.integration}
                      </td>
                      <td className="py-2.5 pr-4 text-foreground">
                        {logData.action}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[logData.status] || "text-muted bg-card-hover"}`}
                        >
                          {logData.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
