import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { salesRepNav } from "@/lib/constants";
import { Sidebar } from "@/components/sidebar";
import { MobileNav } from "@/components/mobile-nav";
import { ToastProvider } from "@/components/ui/toast";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select()
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/login");
  }

  // Admins are allowed to view dashboard routes too
  const userName = `${profile.first_name} ${profile.last_name}`;

  return (
    <div className="flex min-h-svh">
      <Sidebar
        navItems={salesRepNav}
        userName={userName}
        userEmail={profile.email}
      />

      <main className="flex-1 min-w-0 pb-20 lg:pb-0">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>

      <MobileNav navItems={salesRepNav} />
      <ToastProvider />
    </div>
  );
}
