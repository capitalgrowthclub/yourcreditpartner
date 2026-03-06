import { NextResponse } from "next/server";

export async function POST() {
  // Phase 2: Send payment link via SMS (Twilio)
  return NextResponse.json(
    { message: "SMS sending — not yet implemented" },
    { status: 501 }
  );
}
