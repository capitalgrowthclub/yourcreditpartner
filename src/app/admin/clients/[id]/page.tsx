import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { statusConfig } from "@/lib/constants";
import {
  ArrowLeft,
  Mail,
  Phone,
  DollarSign,
  Calendar,
  Clock,
  CreditCard,
  TrendingUp,
  User,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { ClientNotes } from "@/components/client-notes";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatPhone(digits: string) {
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return digits;
}

export default async function AdminClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: client } = await supabase
    .from("clients")
    .select()
    .eq("id", id)
    .single();

  if (!client) notFound();

  const [historyResult, repResult] = await Promise.all([
    supabase
      .from("status_history")
      .select()
      .eq("client_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("id, first_name, last_name")
      .eq("id", client.sales_rep_id)
      .single(),
  ]);

  const history = historyResult.data;
  const rep = repResult.data;

  return (
    <>
      <PageHeader
        title={`${client.first_name} ${client.last_name}`}
        subtitle={statusConfig[client.status].label}
        action={
          <Link href="/admin/clients">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main info column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact info */}
          <Card padding="lg">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              Contact Information
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10">
                  <Mail className="h-4 w-4 text-accent" />
                </div>
                <div>
                  <p className="text-xs text-muted">Email</p>
                  <p className="text-sm text-foreground">{client.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10">
                  <Phone className="h-4 w-4 text-accent" />
                </div>
                <div>
                  <p className="text-xs text-muted">Phone</p>
                  <p className="text-sm text-foreground">
                    {formatPhone(client.phone)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10">
                  <Calendar className="h-4 w-4 text-accent" />
                </div>
                <div>
                  <p className="text-xs text-muted">Created</p>
                  <p className="text-sm text-foreground">
                    {formatDate(client.created_at)}
                  </p>
                </div>
              </div>
              {rep && (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10">
                    <User className="h-4 w-4 text-accent" />
                  </div>
                  <div>
                    <p className="text-xs text-muted">Assigned Rep</p>
                    <Link
                      href={`/admin/sales-reps/${rep.id}`}
                      className="text-sm text-accent hover:underline"
                    >
                      {rep.first_name} {rep.last_name}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Payment info */}
          <Card padding="lg">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              Payment Details
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald/10">
                  <DollarSign className="h-4 w-4 text-emerald" />
                </div>
                <div>
                  <p className="text-xs text-muted">Amount</p>
                  <p className="text-sm font-semibold text-foreground">
                    {formatCurrency(client.amount_charged)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald/10">
                  <CreditCard className="h-4 w-4 text-emerald" />
                </div>
                <div>
                  <p className="text-xs text-muted">Payment</p>
                  <p className="text-sm text-foreground">
                    {client.payment_completed_at
                      ? `Paid ${formatDate(client.payment_completed_at)}`
                      : "Pending"}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Credit scores */}
          {(client.credit_score_initial || client.credit_score_current) && (
            <Card padding="lg">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                Credit Score
              </h2>
              <div className="grid grid-cols-2 gap-4">
                {client.credit_score_initial && (
                  <div>
                    <p className="text-xs text-muted">Initial</p>
                    <p className="text-2xl font-bold text-foreground">
                      {client.credit_score_initial}
                    </p>
                  </div>
                )}
                {client.credit_score_current && (
                  <div>
                    <p className="text-xs text-muted flex items-center gap-1">
                      Current
                      {client.credit_score_initial &&
                        client.credit_score_current >
                          client.credit_score_initial && (
                          <TrendingUp className="h-3 w-3 text-emerald" />
                        )}
                    </p>
                    <p className="text-2xl font-bold text-emerald">
                      {client.credit_score_current}
                    </p>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Notes */}
          <ClientNotes clientId={client.id} initialNotes={client.notes} />
        </div>

        {/* Sidebar — Status + History */}
        <div className="space-y-6">
          {/* Current status */}
          <Card padding="lg">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Current Status
            </h2>
            <Badge status={client.status} />
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border">
              <Clock className="h-4 w-4 text-muted" />
              <div>
                <p className="text-xs text-muted">Days in Repair</p>
                <p className="text-sm font-semibold text-foreground">
                  {(() => {
                    const start = new Date(client.created_at);
                    const end = client.completed_at ? new Date(client.completed_at) : new Date();
                    const days = Math.max(0, Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
                    return client.status === "completed" ? `${days} days (completed)` : `${days} days`;
                  })()}
                </p>
              </div>
            </div>
          </Card>

          {/* Integration Status */}
          <Card padding="lg">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Integration Status
            </h2>
            <div className="space-y-2">
              {[
                { label: "Payment", done: !!client.payment_completed_at, date: client.payment_completed_at },
                { label: "GHL Sync", done: !!client.ghl_synced_at, date: client.ghl_synced_at },
                { label: "CredOnIt Invite", done: !!client.credonit_invite_sent_at, date: client.credonit_invite_sent_at },
                { label: "CredOnIt Signup", done: !!client.credonit_signup_completed_at, date: client.credonit_signup_completed_at },
                { label: "Array Enrolled", done: !!client.array_customer_id, date: client.array_first_pull_at },
                { label: "First Pull", done: !!client.array_first_pull_at, date: client.array_first_pull_at },
                { label: "DisputeFox", done: !!client.disputefox_synced_at, date: client.disputefox_synced_at },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2 text-sm">
                  {item.done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted shrink-0" />
                  )}
                  <span className={item.done ? "text-foreground" : "text-muted"}>
                    {item.label}
                  </span>
                  {item.done && item.date && (
                    <span className="text-xs text-muted ml-auto">
                      {formatDate(item.date)}
                    </span>
                  )}
                </div>
              ))}
              {client.array_last_pull_at && (
                <div className="pt-2 mt-2 border-t border-border text-xs text-muted">
                  Last refresh: {formatDate(client.array_last_pull_at)}
                </div>
              )}
            </div>
          </Card>

          {/* Subscription */}
          {client.subscription_status !== "none" && (
            <Card padding="lg">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Subscription
              </h2>
              <p className="text-sm text-foreground capitalize">{client.subscription_status}</p>
              {client.trial_end_date && client.subscription_status === "trial" && (
                <p className="text-xs text-muted mt-1">
                  Trial ends {formatDate(client.trial_end_date)}
                </p>
              )}
            </Card>
          )}

          {/* Status history timeline */}
          <Card padding="lg">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              Status History
            </h2>
            {history && history.length > 0 ? (
              <div className="space-y-0">
                {history.map((entry, i) => {
                  const config = statusConfig[entry.new_status as keyof typeof statusConfig];
                  return (
                    <div key={entry.id} className="relative flex gap-3 pb-4 last:pb-0">
                      {i < history.length - 1 && (
                        <div className="absolute left-[7px] top-4 bottom-0 w-px bg-border" />
                      )}
                      <span
                        className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-background"
                        style={{
                          backgroundColor: config?.color || "var(--muted)",
                        }}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground">
                          {config?.label || entry.new_status}
                        </p>
                        {entry.notes && (
                          <p className="text-xs text-muted mt-0.5">
                            {entry.notes}
                          </p>
                        )}
                        <p className="text-xs text-muted mt-0.5">
                          {formatDateTime(entry.created_at)}
                          {entry.source !== "manual" && (
                            <span className="ml-1 text-muted">
                              ({entry.source})
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-muted">No status changes recorded</p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
