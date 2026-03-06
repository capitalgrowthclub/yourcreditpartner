import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Pipeline } from "@/components/pipeline";

export default async function AdminPipelinePage() {
  const supabase = await createClient();

  const { data: clients } = await supabase
    .from("clients")
    .select()
    .order("created_at", { ascending: false });

  return (
    <>
      <PageHeader
        title="Pipeline"
        subtitle="Global pipeline view across all sales reps."
      />

      {(clients || []).length === 0 ? (
        <div className="flex items-center justify-center rounded-xl border border-dashed border-border py-24">
          <div className="text-center">
            <p className="text-sm text-muted mb-1">No clients in the pipeline</p>
            <p className="text-xs text-muted">
              Clients will appear here once sales reps add them.
            </p>
          </div>
        </div>
      ) : (
        <Pipeline clients={clients || []} basePath="/admin/clients" draggable />
      )}
    </>
  );
}
