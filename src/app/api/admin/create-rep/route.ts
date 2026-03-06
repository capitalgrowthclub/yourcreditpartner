import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  try {
    // Verify the caller is an admin
    const supabase = await createClient();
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

    if (!profile || profile.role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    // Parse request body
    const { firstName, lastName, email, phone, password, repType } =
      await request.json();

    const validRepType =
      repType === "loan_officer" ? "loan_officer" : "high_ticket_sales";

    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json(
        { message: "First name, last name, email, and password are required" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { message: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    // Create user with admin client (bypasses RLS)
    const adminClient = await createAdminClient();

    const { data: newUser, error: createError } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          first_name: firstName,
          last_name: lastName,
          phone: phone || null,
          role: "sales_rep",
          rep_type: validRepType,
        },
      });

    if (createError) {
      // Handle duplicate email
      if (createError.message?.includes("already been registered")) {
        return NextResponse.json(
          { message: "A user with this email already exists" },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { message: createError.message },
        { status: 400 }
      );
    }

    // The database trigger should auto-create the profile,
    // but update it with phone and rep_type if provided
    if (newUser.user) {
      const updates: Record<string, string> = {};
      if (phone) updates.phone = phone;
      if (validRepType) updates.rep_type = validRepType;
      if (Object.keys(updates).length > 0) {
        await adminClient
          .from("profiles")
          .update(updates)
          .eq("id", newUser.user.id);
      }
    }

    return NextResponse.json(
      { message: "Sales rep created", userId: newUser.user?.id },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}
