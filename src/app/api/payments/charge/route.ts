import { NextResponse } from "next/server";

export async function POST() {
  // Phase 2: Process direct payment via Stripe Payment Intent
  return NextResponse.json(
    { message: "Direct charge — not yet implemented" },
    { status: 501 }
  );
}
