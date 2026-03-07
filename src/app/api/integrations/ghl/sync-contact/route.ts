import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { upsertContact } from "@/lib/integrations/ghl/client";

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();

    // Verify admin role
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const { clientId } = await req.json();
    if (!clientId) {
      return NextResponse.json(
        { message: "clientId is required" },
        { status: 400 }
      );
    }

    const { data: client } = await supabase
      .from("clients")
      .select("id, first_name, last_name, email, phone")
      .eq("id", clientId)
      .single();

    if (!client) {
      return NextResponse.json(
        { message: "Client not found" },
        { status: 404 }
      );
    }

    // Log the sync attempt
    const { data: syncLog } = await supabase
      .from("integration_sync_log")
      .insert({
        client_id: clientId,
        integration: "ghl",
        action: "contact_upsert",
        status: "pending",
        request_payload: {
          firstName: client.first_name,
          lastName: client.last_name,
          email: client.email,
          phone: client.phone,
        },
      })
      .select("id")
      .single();

    try {
      const ghlResponse = await upsertContact({
        firstName: client.first_name,
        lastName: client.last_name,
        email: client.email,
        phone: client.phone,
      });

      const ghlContactId = ghlResponse.contact?.id;

      // Update client with GHL contact ID
      await supabase
        .from("clients")
        .update({
          ghl_contact_id: ghlContactId,
          ghl_synced_at: new Date().toISOString(),
        })
        .eq("id", clientId);

      // Update sync log
      if (syncLog?.id) {
        await supabase
          .from("integration_sync_log")
          .update({
            status: "success",
            response_payload: ghlResponse as unknown as Record<string, unknown>,
          })
          .eq("id", syncLog.id);
      }

      return NextResponse.json({
        success: true,
        ghlContactId,
      });
    } catch (ghlError) {
      // Update sync log with failure
      if (syncLog?.id) {
        await supabase
          .from("integration_sync_log")
          .update({
            status: "failed",
            error_message:
              ghlError instanceof Error
                ? ghlError.message
                : "Unknown GHL error",
          })
          .eq("id", syncLog.id);
      }

      return NextResponse.json(
        {
          message:
            ghlError instanceof Error
              ? ghlError.message
              : "Failed to sync to GHL",
        },
        { status: 502 }
      );
    }
  } catch (err) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : "Internal error" },
      { status: 500 }
    );
  }
}
