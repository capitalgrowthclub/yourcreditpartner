import { NextResponse } from "next/server";

export async function POST() {
  // Phase 4: External status update webhook
  return NextResponse.json(
    { message: "Status webhook endpoint — not yet implemented" },
    { status: 501 }
  );
}
