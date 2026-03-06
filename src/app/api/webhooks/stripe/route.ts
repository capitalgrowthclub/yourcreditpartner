import { NextResponse } from "next/server";

export async function POST() {
  // Phase 4: Stripe webhook for payment confirmations
  return NextResponse.json(
    { message: "Stripe webhook endpoint — not yet implemented" },
    { status: 501 }
  );
}
