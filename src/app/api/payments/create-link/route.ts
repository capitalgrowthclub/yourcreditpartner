import { NextResponse } from "next/server";

export async function POST() {
  // Phase 2: Generate Stripe Checkout payment link
  return NextResponse.json(
    { message: "Payment link creation — not yet implemented" },
    { status: 501 }
  );
}
