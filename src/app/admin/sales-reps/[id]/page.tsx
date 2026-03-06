import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pipeline } from "@/components/pipeline";
import { pipelineStages, loanOfficerPipelineStages } from "@/lib/constants";
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  Building2,
  Users,
  DollarSign,
  Briefcase,
} from "lucide-react";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatPhone(digits: string) {
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return digits;
}

export default async function SalesRepDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: rep } = await supabase
    .from("profiles")
    .select()
    .eq("id", id)
    .eq("role", "sales_rep")
    .single();

  if (!rep) notFound();

  const { data: clients } = await supabase
    .from("clients")
    .select()
    .eq("sales_rep_id", id)
    .order("created_at", { ascending: false });

  const allClients = clients || [];
  const revenue = allClients
    .filter((c) => c.payment_completed_at)
    .reduce((sum, c) => sum + (c.amount_charged || 0), 0);
  const activeClients = allClients.filter(
    (c) => c.status !== "completed" && c.status !== "cancelled"
  ).length;

  const repTypeLabel =
    rep.rep_type === "loan_officer" ? "Loan Officer" : "High Ticket Sales";
  const stages =
    rep.rep_type === "loan_officer"
      ? loanOfficerPipelineStages
      : pipelineStages;

  return (
    <>
      <PageHeader
        title={`${rep.first_name} ${rep.last_name}`}
        subtitle={repTypeLabel}
        action={
          <Link href="/admin/sales-reps">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>
        }
      />

      {/* Rep info card */}
      <Card padding="lg" className="mb-6">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
          Contact Information
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10">
              <Mail className="h-4 w-4 text-accent" />
            </div>
            <div>
              <p className="text-xs text-muted">Email</p>
              <p className="text-sm text-foreground">{rep.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10">
              <Phone className="h-4 w-4 text-accent" />
            </div>
            <div>
              <p className="text-xs text-muted">Phone</p>
              <p className="text-sm text-foreground">
                {rep.phone ? formatPhone(rep.phone) : "—"}
              </p>
            </div>
          </div>
          {rep.company_name && (
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10">
                <Building2 className="h-4 w-4 text-accent" />
              </div>
              <div>
                <p className="text-xs text-muted">Company</p>
                <p className="text-sm text-foreground">{rep.company_name}</p>
              </div>
            </div>
          )}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10">
              <Calendar className="h-4 w-4 text-accent" />
            </div>
            <div>
              <p className="text-xs text-muted">Joined</p>
              <p className="text-sm text-foreground">
                {formatDate(rep.created_at)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10">
              <Briefcase className="h-4 w-4 text-accent" />
            </div>
            <div>
              <p className="text-xs text-muted">Type</p>
              <p className="text-sm text-foreground">{repTypeLabel}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card padding="lg">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
              <Users className="h-5 w-5 text-accent" />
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
              <p className="text-xs text-muted">Revenue</p>
              <p className="text-2xl font-bold text-foreground">
                {formatCurrency(revenue)}
              </p>
            </div>
          </div>
        </Card>
        <Card padding="lg">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
              <Briefcase className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-xs text-muted">Active Clients</p>
              <p className="text-2xl font-bold text-foreground">
                {activeClients}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Rep's pipeline */}
      <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
        Client Pipeline
      </h2>
      {allClients.length === 0 ? (
        <div className="flex items-center justify-center rounded-xl border border-dashed border-border py-16">
          <p className="text-sm text-muted">No clients yet</p>
        </div>
      ) : (
        <Pipeline clients={allClients} basePath="/admin/clients" stages={stages} />
      )}
    </>
  );
}
