import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Pipeline } from "@/components/pipeline";
import { pipelineStages, loanOfficerPipelineStages } from "@/lib/constants";

export default async function ClientsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [clientsResult, profileResult] = await Promise.all([
    supabase
      .from("clients")
      .select()
      .eq("sales_rep_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("rep_type")
      .eq("id", user.id)
      .single(),
  ]);

  const clients = clientsResult.data;
  const stages = profileResult.data?.rep_type === "loan_officer"
    ? loanOfficerPipelineStages
    : pipelineStages;

  return (
    <>
      <PageHeader
        title="Pipeline"
        subtitle="Track your clients through the credit repair process."
        action={
          <Link href="/dashboard/clients/new">
            <Button size="sm">New Client</Button>
          </Link>
        }
      />

      {(!clients || clients.length === 0) ? (
        <div className="flex items-center justify-center rounded-xl border border-dashed border-border py-24">
          <div className="text-center">
            <p className="text-sm text-muted mb-1">No clients yet</p>
            <p className="text-xs text-muted mb-4">
              Create your first client to get started.
            </p>
            <Link href="/dashboard/clients/new">
              <Button variant="secondary" size="sm">
                Add your first client
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <Pipeline clients={clients} basePath="/dashboard/clients" stages={stages} />
      )}
    </>
  );
}
