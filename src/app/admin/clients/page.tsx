import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { AdminClientSearch } from "@/components/admin-client-search";

export default async function AdminClientsPage() {
  const supabase = await createClient();

  const { data: clients } = await supabase
    .from("clients")
    .select()
    .order("created_at", { ascending: false });

  // Get rep names for display
  const { data: reps } = await supabase
    .from("profiles")
    .select("id, first_name, last_name")
    .eq("role", "sales_rep");

  const repMap = (reps || []).reduce(
    (acc, r) => {
      acc[r.id] = `${r.first_name} ${r.last_name}`;
      return acc;
    },
    {} as Record<string, string>
  );

  const clientsWithRep = (clients || []).map((c) => ({
    ...c,
    repName: repMap[c.sales_rep_id] || "Unknown",
  }));

  return (
    <>
      <PageHeader
        title="All Clients"
        subtitle="View and search all clients across the platform."
      />

      {clientsWithRep.length === 0 ? (
        <div className="flex items-center justify-center rounded-xl border border-dashed border-border py-24">
          <div className="text-center">
            <p className="text-sm text-muted mb-1">No clients yet</p>
            <p className="text-xs text-muted">
              Clients will appear here once sales reps add them.
            </p>
          </div>
        </div>
      ) : (
        <AdminClientSearch
          clients={clientsWithRep.map((c) => ({
            id: c.id,
            firstName: c.first_name,
            lastName: c.last_name,
            email: c.email,
            phone: c.phone,
            status: c.status,
            amountCharged: c.amount_charged,
            createdAt: c.created_at,
            repId: c.sales_rep_id,
            repName: c.repName,
            paymentCompletedAt: c.payment_completed_at,
          }))}
        />
      )}
    </>
  );
}
