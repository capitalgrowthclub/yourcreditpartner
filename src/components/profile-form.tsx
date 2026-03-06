"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/supabase/types";

interface ProfileFormProps {
  profile: Profile;
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [firstName, setFirstName] = useState(profile.first_name);
  const [lastName, setLastName] = useState(profile.last_name);
  const [phone, setPhone] = useState(profile.phone || "");
  const [companyName, setCompanyName] = useState(profile.company_name || "");
  const [saving, setSaving] = useState(false);

  function formatPhone(value: string) {
    const digits = value.replace(/\D/g, "");
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
  }

  async function handleSave() {
    if (!firstName.trim() || !lastName.trim()) {
      toast("First and last name are required", "error");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          phone: phone.replace(/\D/g, "") || null,
          company_name: companyName.trim() || null,
        })
        .eq("id", profile.id);

      if (error) throw error;
      toast("Profile updated");
      router.refresh();
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Failed to update profile",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card padding="lg">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
          Profile
        </h2>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <Input
              label="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </div>
          <Input label="Email" value={profile.email} disabled />
          <Input
            label="Phone Number"
            type="tel"
            placeholder="(555) 123-4567"
            value={formatPhone(phone)}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
          />
          <Input
            label="Company Name"
            placeholder="Optional"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />
          <Button onClick={handleSave} loading={saving}>
            Save Changes
          </Button>
        </div>
      </Card>

      <Card padding="lg">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          Account
        </h2>
        <p className="text-xs text-muted mb-3">
          Role: {profile.role === "admin" ? "Admin" : "Sales Rep"}
        </p>
        <p className="text-xs text-muted">
          Member since {new Date(profile.created_at).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      </Card>
    </div>
  );
}
