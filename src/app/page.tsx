import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-4 text-center">
      {/* Gradient glow */}
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(59,130,246,0.06)_0%,_transparent_60%)]" />

      <div className="relative">
        {/* Logo */}
        <div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 border border-accent/20">
          <span className="text-2xl font-bold text-accent">YC</span>
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          YourCreditPartner
        </h1>

        <p className="mx-auto mt-4 max-w-md text-lg text-muted">
          Credit repair lead management for sales reps. Onboard clients, collect
          payment, and track progress — all from your phone.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/login"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-accent px-8 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Sign In
          </Link>
        </div>

        <p className="mt-12 text-xs text-muted">
          Powered by YourCreditPartner &middot; Built for the field
        </p>
      </div>
    </div>
  );
}
