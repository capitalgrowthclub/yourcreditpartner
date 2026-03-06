"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { createClient } from "@/lib/supabase/client";

interface ClientNotesProps {
  clientId: string;
  initialNotes: string | null;
}

export function ClientNotes({ clientId, initialNotes }: ClientNotesProps) {
  const [notes, setNotes] = useState(initialNotes || "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(true);

  async function handleSave() {
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("clients")
        .update({ notes })
        .eq("id", clientId);

      if (error) throw error;
      setSaved(true);
      toast("Notes saved");
    } catch (err) {
      toast(
        err instanceof Error ? err.message : "Failed to save notes",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card padding="lg">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Notes
        </h2>
        {!saved && (
          <Button size="sm" loading={saving} onClick={handleSave}>
            Save
          </Button>
        )}
      </div>
      <textarea
        value={notes}
        onChange={(e) => {
          setNotes(e.target.value);
          setSaved(false);
        }}
        placeholder="Add notes about this client..."
        rows={4}
        className="w-full rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:ring-offset-2 focus:ring-offset-background hover:border-border-hover resize-y"
      />
    </Card>
  );
}
