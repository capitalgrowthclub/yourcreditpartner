import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import Link from "next/link";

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

export default async function SalesRepsPage() {
  const supabase = await createClient();

  const { data: reps } = await supabase
    .from("profiles")
    .select()
    .eq("role", "sales_rep")
    .order("created_at", { ascending: false });

  // Fetch client counts and revenue per rep
  const { data: allClients } = await supabase
    .from("clients")
    .select("sales_rep_id, amount_charged, payment_completed_at");

  const repStats = (reps || []).map((rep) => {
    const repClients = (allClients || []).filter(
      (c) => c.sales_rep_id === rep.id
    );
    const revenue = repClients
      .filter((c) => c.payment_completed_at)
      .reduce((sum, c) => sum + (c.amount_charged || 0), 0);
    return {
      ...rep,
      clientCount: repClients.length,
      revenue,
    };
  });

  return (
    <>
      <PageHeader
        title="Sales Reps"
        subtitle="Manage all sales representatives."
        action={
          <Link href="/admin/sales-reps/new">
            <Button size="sm">Add Sales Rep</Button>
          </Link>
        }
      />

      {repStats.length === 0 ? (
        <div className="flex items-center justify-center rounded-xl border border-dashed border-border py-24">
          <div className="text-center">
            <p className="text-sm text-muted mb-1">No sales reps yet</p>
            <p className="text-xs text-muted mb-4">
              Add your first sales rep to get started.
            </p>
            <Link href="/admin/sales-reps/new">
              <Button variant="secondary" size="sm">
                Add Sales Rep
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-card">
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden md:table-cell">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden lg:table-cell">
                  Phone
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Clients
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden sm:table-cell">
                  Revenue
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hidden xl:table-cell">
                  Joined
                </th>
              </tr>
            </thead>
            <tbody>
              {repStats.map((rep) => (
                <tr
                  key={rep.id}
                  className="border-b border-border last:border-0 transition-colors hover:bg-card-hover"
                >
                  <td className="px-4 py-3">
                    <Link href={`/admin/sales-reps/${rep.id}`} className="font-medium text-foreground hover:text-accent transition-colors">
                      {rep.first_name} {rep.last_name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted hidden sm:table-cell">
                    <span className="inline-flex items-center rounded-md bg-card-hover px-2 py-0.5 text-xs font-medium">
                      {rep.rep_type === "loan_officer" ? "Loan Officer" : "High Ticket"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted hidden md:table-cell">
                    {rep.email}
                  </td>
                  <td className="px-4 py-3 text-muted hidden lg:table-cell">
                    {rep.phone || "—"}
                  </td>
                  <td className="px-4 py-3 text-foreground font-medium">
                    {rep.clientCount}
                  </td>
                  <td className="px-4 py-3 text-foreground hidden sm:table-cell">
                    {formatCurrency(rep.revenue)}
                  </td>
                  <td className="px-4 py-3 text-muted hidden xl:table-cell">
                    {formatDate(rep.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
