"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import Link from "next/link";
import { ArrowLeft, UserPlus } from "lucide-react";

export default function NewSalesRepPage() {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [repType, setRepType] = useState<"high_ticket_sales" | "loan_officer">("high_ticket_sales");
  const [creating, setCreating] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function formatPhone(value: string) {
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (!firstName.trim()) errs.firstName = "First name is required";
    if (!lastName.trim()) errs.lastName = "Last name is required";
    if (!email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errs.email = "Enter a valid email";
    if (!password.trim()) errs.password = "Password is required";
    else if (password.length < 6)
      errs.password = "Password must be at least 6 characters";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleCreate(e: { preventDefault: () => void }) {
    e.preventDefault();
    if (!validate()) return;

    setCreating(true);
    try {
      const res = await fetch("/api/admin/create-rep", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.replace(/\D/g, "") || null,
          password,
          repType,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create rep");

      toast("Sales rep created successfully");
      router.push("/admin/sales-reps");
      router.refresh();
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Failed to create sales rep",
        "error"
      );
    } finally {
      setCreating(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Add Sales Rep"
        subtitle="Create a new sales rep account."
        action={
          <Link href="/admin/sales-reps">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
          </Link>
        }
      />

      <Card padding="lg" className="max-w-lg">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="First Name"
              placeholder="Jane"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              error={errors.firstName}
            />
            <Input
              label="Last Name"
              placeholder="Smith"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              error={errors.lastName}
            />
          </div>
          <Input
            label="Email"
            type="email"
            placeholder="jane@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-foreground">
              Rep Type
            </label>
            <select
              value={repType}
              onChange={(e) => setRepType(e.target.value as "high_ticket_sales" | "loan_officer")}
              className="h-11 w-full rounded-lg border border-border bg-card px-3.5 text-sm text-foreground transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:ring-offset-2 focus:ring-offset-background hover:border-border-hover cursor-pointer"
            >
              <option value="high_ticket_sales">High Ticket Sales</option>
              <option value="loan_officer">Loan Officer</option>
            </select>
          </div>
          <Input
            label="Phone Number"
            type="tel"
            placeholder="(555) 123-4567"
            value={formatPhone(phone)}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
          />
          <Input
            label="Temporary Password"
            type="password"
            placeholder="Min 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            hint="The rep can change this after their first login."
          />
          <Button type="submit" loading={creating} className="w-full sm:w-auto">
            <UserPlus className="h-4 w-4" />
            Create Sales Rep
          </Button>
        </form>
      </Card>
    </>
  );
}
