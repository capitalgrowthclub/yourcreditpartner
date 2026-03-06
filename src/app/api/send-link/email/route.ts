import { NextResponse } from "next/server";

export async function POST() {
  // Phase 2: Send payment link via email (Resend)
  return NextResponse.json(
    { message: "Email sending — not yet implemented" },
    { status: 501 }
  );
}
